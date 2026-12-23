import { BondesideOffentlig } from "@lib/bk/api"
import { Hendelse } from "@lib/bk/bondeside-typer"
import { absolutt, bondeadresse, droppadresse } from "@lib/bk/nettsted"
import { nesteGang } from "@modules/bk/bondeside/agenda"
import { trygg } from "@modules/bk/bondeside/lenker"
import { iOslo, leggTilDager, leggTilManeder } from "@modules/bk/bondeside/tid"
import { hendelseside } from "@modules/bk/hendelse/adresser"
import { getFormatter, getTranslations } from "next-intl/server"
import { pameldingsadresse } from "./adresser"

// KALENDEREN: /bonde/<bonde>/kalender.ics, etter RFC 5545. Hendelsene bonden har lagt inn, og fristene og
// åpningsdagene i droppene hennes. En kalender som abonnerer (Google, Apple, Outlook), henter den selv igjen.
// Datoene og klokkeslettene bonden legger inn, er norsk tid, så de skrives med TZID=Europe/Oslo og en VTIMEZONE.

const TZ = "Europe/Oslo"

// Reglene for sommertid i Norge (EU), slik kalenderne forventer dem.
const VTIMEZONE = [
  "BEGIN:VTIMEZONE",
  `TZID:${TZ}`,
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:+0100",
  "TZOFFSETTO:+0200",
  "TZNAME:CEST",
  "DTSTART:19700329T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:+0200",
  "TZOFFSETTO:+0100",
  "TZNAME:CET",
  "DTSTART:19701025T030000",
  "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
]

// Tekst i et TEXT-felt: omvendt skråstrek, semikolon og komma får en skråstrek foran, linjeskift blir \n.
// Andre kontrolltegn er ikke lov i en linje og fjernes.
export const icsTekst = (tekst: string) =>
  tekst
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")

const koder = new TextEncoder()

// Linjene brettes etter 75 byte (ikke tegn), og en fortsettelse begynner med ett mellomrom. Et tegn deles aldri.
export const brett = (linje: string) => {
  const deler: string[] = []
  let del = ""
  let byte = 0
  for (const tegn of linje) {
    const lengde = koder.encode(tegn).length
    if (byte + lengde > 75) {
      deler.push(del)
      del = " "
      byte = 1
    }
    del += tegn
    byte += lengde
  }
  deler.push(del)
  return deler.join("\r\n")
}

const dag = (dato: string) => dato.replace(/-/g, "")
const lokal = (dato: string, klokke: string) => `${dag(dato)}T${klokke.replace(":", "").padEnd(4, "0")}00`
const utc = (tid: Date) => tid.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")

// Tidspunktet i UTC for en dag og et klokkeslett i norsk tid. Avviket fra UTC leses av Intl for akkurat det
// tidspunktet, så sommertiden blir riktig.
const fraOslo = (dato: string, klokke: string) => {
  const [t, m] = klokke.split(":").map(Number)
  const somUtc = Date.parse(`${dato}T00:00:00Z`) + (t * 60 + (m || 0)) * 60_000
  const avvik = (tid: number) => {
    const oslo = iOslo(new Date(tid))
    return Date.parse(`${oslo.dato}T00:00:00Z`) + oslo.minutter * 60_000 - tid
  }
  const forste = somUtc - avvik(somUtc)
  return new Date(somUtc - avvik(forste))
}

export type Kalendertekster = {
  navn: string
  beskrivelse: string
  pris: string
  plasser: (antall: number) => string
  meldPa: (url: string) => string
  merOm: (url: string) => string
  frist: (navn: string) => string
  bestillingsfrist: (navn: string) => string
  sluttsalg: (navn: string) => string
  apner: (navn: string) => string
  fristTid: (frist: string) => string
  seDroppet: (url: string) => string
}

type Felt = [navn: string, verdi: string]

const hendelse = (felt: Felt[]) => ["BEGIN:VEVENT", ...felt.map(([navn, verdi]) => `${navn}:${verdi}`), "END:VEVENT"]

// Tekstene i kalenderen, på språket siden vises på.
export async function kalendertekster(merke: string): Promise<Kalendertekster> {
  const [t, ts, format] = await Promise.all([
    getTranslations("innebygd.kalender"),
    getTranslations("bonde.skjer"),
    getFormatter(),
  ])
  return {
    navn: t("navn", { merke }),
    beskrivelse: t("beskrivelse", { merke }),
    pris: ts("pris"),
    plasser: (antall) => ts("antallPlasser", { antall }),
    meldPa: (url) => t("meldPa", { url }),
    merOm: (url) => t("merOm", { url }),
    frist: (navn) => ts("frist", { navn }),
    bestillingsfrist: (navn) => ts("bestillingsfrist", { navn }),
    sluttsalg: (navn) => ts("sluttsalg", { navn }),
    apner: (navn) => ts("apner", { navn }),
    // Fristen er som regel ut dagen (23.59), som i det som skjer på siden.
    fristTid: (frist) =>
      iOslo(new Date(frist)).minutter >= 23 * 60 + 59
        ? ts("tilMidnatt")
        : ts("tilKl", { tid: format.dateTime(new Date(frist), { hour: "2-digit", minute: "2-digit" }) }),
    seDroppet: (url) => t("seDroppet", { url }),
  }
}

// kun: bare denne hendelsen, uten droppene. Det er filen «Legg i kalenderen» på kurssiden.
export function lagKalender(
  bonde: BondesideOffentlig,
  t: Kalendertekster,
  { na = new Date(), kun }: { na?: Date; kun?: Hendelse } = {}
) {
  const vert = new URL(absolutt("/")).hostname
  const stempel = utc(na)
  const stedsnavn = bonde.side.topp.sted || bonde.sted
  const side = absolutt(`${bondeadresse(bonde.handle)}#skjer`)
  const idag = iOslo(na).dato
  // Det bonden ser på siden: fra i dag og ett år frem. Utvidede gjentakelser stopper der.
  const omEttAar = leggTilManeder(idag, 12)

  const fraHendelse = (h: Hendelse) => {
    const hvor = h.sted === "annet" && h.sted_tekst ? h.sted_tekst : `${bonde.merke}, ${stedsnavn}`
    // Påmelding hos oss gjelder én gang. For det som gjentas, lenkes det til den neste.
    // Kurset og selvplukken har egne sider. Det er dem URL-feltet og «Mer om» peker til.
    const egen = hendelseside(bonde.handle, h)
    const om = egen ? absolutt(egen) : side
    const lenke =
      h.pamelding === "lenke"
        ? trygg(h.lenke)
        : h.pamelding === "her"
        ? absolutt(pameldingsadresse(bonde.handle, h.id, nesteGang(h, idag) ?? h.dato))
        : null
    const url = egen ? om : (lenke ?? side)
    const beskrivelse = [
      h.tekst,
      h.pris ? `${t.pris}: ${h.pris}` : null,
      h.plasser ? t.plasser(h.plasser) : null,
      lenke ? t.meldPa(lenke) : t.merOm(om),
    ]
      .filter(Boolean)
      .join("\n")

    const medTid = !!h.fra
    const start: Felt = medTid ? [`DTSTART;TZID=${TZ}`, lokal(h.dato, h.fra!)] : ["DTSTART;VALUE=DATE", dag(h.dato)]
    // Uten sluttid står bare starten: da er hendelsen et tidspunkt (RFC 5545 3.6.1). En hel dag varer til neste dag.
    const slutt: Felt[] = medTid
      ? h.til && h.til > h.fra!
        ? [[`DTEND;TZID=${TZ}`, lokal(h.dato, h.til)]]
        : []
      : [["DTEND;VALUE=DATE", dag(leggTilDager(h.dato, 1))]]

    // Gjentakelsen. Hver uke er en RRULE. Hver måned er en RRULE så lenge dagen finnes i alle måneder (1–28). Den
    // 29.–31. flytter butikken til siste dag i en kortere måned, og det kan ikke en RRULE si: da står datoene
    // hver for seg (RDATE), til siste gang eller ett år frem.
    const gjentas: Felt[] = []
    if (h.gjentas === "uke" || (h.gjentas === "maned" && Number(h.dato.slice(8, 10)) <= 28)) {
      const til = h.gjentas_til
        ? `;UNTIL=${medTid ? utc(fraOslo(h.gjentas_til, h.fra!)) : dag(h.gjentas_til)}`
        : ""
      gjentas.push(["RRULE", `FREQ=${h.gjentas === "uke" ? "WEEKLY" : "MONTHLY"}${til}`])
    } else if (h.gjentas === "maned") {
      const grense = h.gjentas_til && h.gjentas_til < omEttAar ? h.gjentas_til : omEttAar
      const datoer: string[] = []
      for (let n = 1; ; n++) {
        const dato = leggTilManeder(h.dato, n)
        if (dato > grense) {
          break
        }
        datoer.push(dato)
      }
      if (datoer.length) {
        gjentas.push(
          medTid
            ? [`RDATE;TZID=${TZ}`, datoer.map((d) => lokal(d, h.fra!)).join(",")]
            : ["RDATE;VALUE=DATE", datoer.map(dag).join(",")]
        )
      }
    }

    return hendelse([
      ["UID", `hendelse-${h.id}@${vert}`],
      ["DTSTAMP", stempel],
      start,
      ...slutt,
      ...gjentas,
      ["SUMMARY", icsTekst(h.tittel)],
      ["DESCRIPTION", icsTekst(beskrivelse)],
      ["LOCATION", icsTekst(hvor)],
      ["URL", url],
    ])
  }

  // Droppene: siste dag å bestille i et åpent dropp, og dagen et dropp som kommer, åpner. Som hele dager. Har droppet
  // sluttsalg etter bestillingsfristen, får både fristen og dagen droppet lukker for pakking en hendelse, som i det
  // som skjer på siden. I sluttsalget står bare den siste.
  const fraDropp = bonde.dropp.flatMap((d) => {
    const url = absolutt(droppadresse(d.bonde?.handle ?? bonde.handle, d.handle))
    const heldag = (id: string, tid: string, tittel: string, linjer: string[]) => {
      const dato = iOslo(new Date(tid)).dato
      return dato < idag
        ? []
        : hendelse([
            ["UID", `dropp-${d.handle}-${id}@${vert}`],
            ["DTSTAMP", stempel],
            ["DTSTART;VALUE=DATE", dag(dato)],
            ["DTEND;VALUE=DATE", dag(leggTilDager(dato, 1))],
            ["SUMMARY", icsTekst(tittel)],
            ["DESCRIPTION", icsTekst([...linjer, t.seDroppet(url)].join("\n"))],
            ["URL", url],
          ])
    }
    if (d.status === "apent" && d.frist_at) {
      const sluttsalg = d.stenger_at && new Date(d.stenger_at) > new Date(d.frist_at) ? d.stenger_at : null
      if (!sluttsalg) {
        return heldag("frist", d.frist_at, t.frist(d.navn), [t.fristTid(d.frist_at)])
      }
      return [
        ...(d.fase === "sluttsalg" ? [] : heldag("frist", d.frist_at, t.bestillingsfrist(d.navn), [t.fristTid(d.frist_at)])),
        ...heldag("stenger", sluttsalg, t.sluttsalg(d.navn), [t.fristTid(sluttsalg)]),
      ]
    }
    if ((d.status === "kommer" || d.status === "planlagt") && d.apner_at) {
      return heldag("apner", d.apner_at, t.apner(d.navn), d.ingress ? [d.ingress] : [])
    }
    return []
  })

  const linjer = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Blomsterkollektivet//Bondens kalender//NO",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `NAME:${icsTekst(t.navn)}`,
    `X-WR-CALNAME:${icsTekst(t.navn)}`,
    `DESCRIPTION:${icsTekst(t.beskrivelse)}`,
    `X-WR-CALDESC:${icsTekst(t.beskrivelse)}`,
    `X-WR-TIMEZONE:${TZ}`,
    `URL:${absolutt(bondeadresse(bonde.handle))}`,
    // Hvor ofte en kalender som abonnerer, bør hente på nytt.
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
    ...VTIMEZONE,
    ...(kun ? fraHendelse(kun) : [...bonde.hendelser.flatMap(fraHendelse), ...fraDropp]),
    "END:VCALENDAR",
  ]
  return linjer.map(brett).join("\r\n") + "\r\n"
}
