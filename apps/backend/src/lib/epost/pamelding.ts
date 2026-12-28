import type { MedusaContainer } from "@medusajs/framework/types"
import { tekst } from "../tekster"
import { butikkLenke, locale, sendEpost } from "../varsel"
import { beskjed, ikkeSvar, type Beskjed, type Faktum, type Lenke } from "./oppsett"
import { fraBonden, KOLLEKTIVET, lesBondetema } from "./tema"

// E-POSTENE OM PÅMELDING: bekreftelsen og påminnelsen til den som melder seg på (på språket hun meldte seg på
// fra), og beskjed til bonden når noen melder seg på eller av (på bondens språk). I oppsettet alle e-postene har
// (src/lib/epost/oppsett.ts): det kunden får, i bondens tema og fra bonden, det bonden får, i vårt. En e-post som
// ikke kommer fram, stopper ikke påmeldingen: den står uansett på siden hun kommer til etter påmeldingen, og bonden
// ser den i admin.

export type Pameldingsdata = {
  navn: string
  epost: string
  telefon: string | null
  antall: number
  melding: string | null
  dato: string
  nokkel: string
  sprak: string
}
export type Hendelsesdata = {
  id: string
  tittel: string
  fra: string | null
  til: string | null
  sted: string
  sted_tekst: string | null
  pris: string | null
  plasser: number | null
}
export type Bondedata = {
  handle: string
  merke: string
  navn: string
  sted: string | null
  epost: string | null
  sprak: string
  // Gateadressen står bare i e-postene til dem som har meldt seg på, ikke på siden.
  adresse: string | null
  postnummer: string | null
  poststed: string | null
}
type Data = { pamelding: Pameldingsdata; hendelse: Hendelsesdata; bonde: Bondedata }

// «lørdag 13. mars kl. 11–14». Datoen er uten klokkeslett, så den leses som UTC.
function nar(sprak: string, dato: string, h: Hendelsesdata) {
  const dag = new Intl.DateTimeFormat(locale(sprak), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${dato}T12:00:00Z`))
  // Klokkeslett som i butikken (apps/storefront/src/modules/bk/bondeside/tid.ts): «11» og «11.30», på engelsk «11:00».
  const klokke = (t: string) => {
    const [timer, min] = t.split(":")
    if (sprak === "en") {
      return `${Number(timer)}:${min}`
    }
    return min === "00" ? String(Number(timer)) : `${Number(timer)}.${min}`
  }
  const tid = [h.fra, h.til]
    .filter((t): t is string => !!t)
    .map(klokke)
    .join("–")
  return tid ? `${dag} ${tekst(sprak, "epost.pamelding.klokken", { tid })}` : dag
}

// Det som står i bekreftelsen og påminnelsen: når, hvor, hvor mange og pris. hvor er null når stedet bare er
// området, så det ikke kan bli en veibeskrivelse.
function detaljer(sprak: string, { pamelding, hendelse, bonde }: Data) {
  const nartekst = nar(sprak, pamelding.dato, hendelse)
  const adresse =
    hendelse.sted === "annet" && hendelse.sted_tekst
      ? hendelse.sted_tekst
      : bonde.adresse
        ? [bonde.adresse, [bonde.postnummer, bonde.poststed].filter(Boolean).join(" ")].filter(Boolean).join(", ")
        : null
  const hvor = hendelse.sted === "annet" && hendelse.sted_tekst
    ? hendelse.sted_tekst
    : [bonde.merke, adresse ?? bonde.sted].filter(Boolean).join(", ")
  const fakta: Faktum[] = [
    { navn: tekst(sprak, "epost.folg.fakta.nar"), verdi: nartekst.charAt(0).toUpperCase() + nartekst.slice(1) },
    { navn: tekst(sprak, "epost.folg.fakta.hvor"), verdi: hvor },
    {
      navn: tekst(sprak, "epost.pamelding.pameldt"),
      verdi: tekst(sprak, "epost.pamelding.plasser", { antall: pamelding.antall, navn: pamelding.navn }),
    },
    ...(hendelse.pris ? [{ navn: tekst(sprak, "epost.folg.fakta.pris"), verdi: hendelse.pris }] : []),
  ]
  return { fakta, adresse }
}

const pameldingslenke = (container: MedusaContainer, sprak: string, nokkel: string) => ({
  href: butikkLenke(container, `/pamelding/${nokkel}`),
  tekst: tekst(sprak, "epost.pamelding.seLenke"),
})

// Det kunden får om påmeldingen: bondens tema og «{merke} via Blomsterkollektivet». Svar kommer ikke fram, og «Skriv
// til {merke}» er lenken til påmeldingen, der samtalen havner sammen med påmeldingen.
async function sendTilKunden(
  container: MedusaContainer,
  hendelse: string,
  data: Data,
  innhold: (t: { sporsmal: string[]; skriv: Lenke }) => Omit<Beskjed, "sprak" | "fordi">,
  // Hun er ikke påmeldt lenger (avlyst eller meldt av).
  tidligere = false
) {
  const { pamelding, hendelse: h, bonde } = data
  const sprak = pamelding.sprak
  const lest = await lesBondetema(container, { handle: bonde.handle })
  const skriv = {
    href: butikkLenke(container, `/pamelding/${pamelding.nokkel}`),
    tekst: tekst(sprak, "epost.samtale.skrivTil", { merke: bonde.merke }),
  }
  const b = innhold({ sporsmal: [tekst(sprak, "epost.pamelding.skriv", { merke: bonde.merke })], skriv })
  const fordi = tekst(sprak, tidligere ? "epost.pamelding.fordiVar" : "epost.pamelding.fordi", {
    tittel: h.tittel,
    merke: bonde.merke,
  })
  const epost = beskjed(lest?.tema ?? KOLLEKTIVET, {
    ...b,
    sprak,
    fordi: [fordi],
    ikkeSvar: ikkeSvar(sprak, bonde.merke, skriv.href),
  })
  await sendEpost(container, hendelse, { til: [pamelding.epost], emne: b.emne, ...epost, ...fraBonden(sprak, bonde) })
}

// Veibeskrivelsen i kartet, når stedet har en adresse.
const kart = (sprak: string, adresse: string | null): Lenke[] =>
  adresse
    ? [
        {
          href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`,
          tekst: tekst(sprak, "epost.pamelding.kart"),
        },
      ]
    : []

export async function sendBekreftelse(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  const sprak = pamelding.sprak
  const { fakta, adresse } = detaljer(sprak, data)
  await sendTilKunden(container, "påmelding", data, ({ sporsmal, skriv }) => ({
    emne: tekst(sprak, "epost.pamelding.bekreftelse.emne", { tittel: hendelse.tittel }),
    tittel: hendelse.tittel,
    overlinje: bonde.merke,
    tekster: [
      tekst(sprak, "epost.pamelding.bekreftelse.tekst", { tittel: hendelse.tittel, merke: bonde.merke }),
      tekst(sprak, "epost.pamelding.kanIkke"),
    ],
    fakta,
    knapp: pameldingslenke(container, sprak, pamelding.nokkel),
    lenker: [skriv, ...kart(sprak, adresse)],
    etter: sporsmal,
  }))
}

export async function sendPaminnelse(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  const sprak = pamelding.sprak
  const { fakta, adresse } = detaljer(sprak, data)
  await sendTilKunden(container, "påminnelse om påmelding", data, ({ sporsmal, skriv }) => ({
    emne: tekst(sprak, "epost.pamelding.paminnelse.emne", { tittel: hendelse.tittel }),
    tittel: hendelse.tittel,
    overlinje: bonde.merke,
    tekster: [
      tekst(sprak, "epost.pamelding.paminnelse.tekst", { tittel: hendelse.tittel, merke: bonde.merke }),
      tekst(sprak, "epost.pamelding.kanIkke"),
    ],
    fakta,
    knapp: pameldingslenke(container, sprak, pamelding.nokkel),
    lenker: [...kart(sprak, adresse), skriv],
    etter: sporsmal,
  }))
}

// Bonden har avlyst: slettet hendelsen, eller endret datoene så gangen hun var påmeldt, er borte. data er hendelsen
// slik den var, så tiden i e-posten er den hun meldte seg på.
export async function sendAvlyst(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  const sprak = pamelding.sprak
  await sendTilKunden(
    container,
    "avlyst hendelse",
    data,
    ({ sporsmal }) => ({
      emne: tekst(sprak, "epost.pamelding.avlyst.emne", { tittel: hendelse.tittel }),
      tekster: [
        tekst(sprak, "epost.pamelding.avlyst.tekst", {
          merke: bonde.merke,
          tittel: hendelse.tittel,
          nar: nar(sprak, pamelding.dato, hendelse),
        }),
      ],
      knapp: {
        href: butikkLenke(container, `/bonde/${bonde.handle}#skjer`),
        tekst: tekst(sprak, "epost.pamelding.avlyst.lenke", { merke: bonde.merke }),
      },
      etter: bonde.epost ? sporsmal : [],
    }),
    true
  )
}

// Bonden har flyttet dagen eller endret klokkeslettet. Hun er fortsatt påmeldt, og e-posten har den nye tiden og
// lenken til å melde seg av, om den nye tiden ikke passer.
export async function sendNyTid(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  const sprak = pamelding.sprak
  const { fakta, adresse } = detaljer(sprak, data)
  await sendTilKunden(container, "ny tid for hendelse", data, ({ sporsmal, skriv }) => ({
    emne: tekst(sprak, "epost.pamelding.nyTid.emne", { tittel: hendelse.tittel }),
    tekster: [
      tekst(sprak, "epost.pamelding.nyTid.tekst", { merke: bonde.merke, tittel: hendelse.tittel }),
      tekst(sprak, "epost.pamelding.nyTid.passer"),
    ],
    fakta,
    knapp: pameldingslenke(container, sprak, pamelding.nokkel),
    lenker: [skriv, ...kart(sprak, adresse)],
    etter: sporsmal,
  }))
}

// Bonden har meldt henne av.
export async function sendAvmeldtAvBonden(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  const sprak = pamelding.sprak
  await sendTilKunden(
    container,
    "avmelding fra bonden",
    data,
    () => ({
      emne: tekst(sprak, "epost.pamelding.avmeldt.emne", { tittel: hendelse.tittel }),
      tekster: [
        tekst(sprak, "epost.pamelding.avmeldt.tekst", {
          merke: bonde.merke,
          tittel: hendelse.tittel,
          nar: nar(sprak, pamelding.dato, hendelse),
        }),
      ],
      knapp: {
        href: butikkLenke(container, `/bonde/${bonde.handle}#kontakt`),
        tekst: tekst(sprak, "epost.pamelding.avmeldt.lenke", { merke: bonde.merke }),
      },
    }),
    true
  )
}

// Til bonden, i Blomsterkollektivets utseende og på hennes språk: kontaktopplysningene og meldingen.
function tilBonden(sprak: string, pamelding: Pameldingsdata): { fakta: Faktum[]; boks: Beskjed["boks"] } {
  return {
    fakta: [
      { navn: tekst(sprak, "foresporsel.felt.epost"), verdi: { href: `mailto:${pamelding.epost}`, tekst: pamelding.epost } },
      ...(pamelding.telefon ? [{ navn: tekst(sprak, "foresporsel.felt.telefon"), verdi: pamelding.telefon }] : []),
    ],
    boks: pamelding.melding
      ? { tittel: tekst(sprak, "epost.pamelding.bonde.meldingFra", { navn: pamelding.navn }), tekster: [pamelding.melding] }
      : null,
  }
}

// Til bonden: noen har meldt seg på. tatt er plassene som er tatt denne gangen, med denne.
export async function sendNyPameldingTilBonden(container: MedusaContainer, data: Data & { tatt: number }) {
  const { pamelding, hendelse, bonde, tatt } = data
  if (!bonde.epost) {
    return
  }
  const sprak = bonde.sprak
  const emne = tekst(sprak, "epost.pamelding.bonde.emne", { navn: pamelding.navn, tittel: hendelse.tittel })
  const epost = beskjed(KOLLEKTIVET, {
    sprak,
    emne,
    tekster: [
      tekst(sprak, "epost.pamelding.bonde.tekst", {
        navn: pamelding.navn,
        antall: pamelding.antall,
        tittel: hendelse.tittel,
        nar: nar(sprak, pamelding.dato, hendelse),
      }),
      hendelse.plasser
        ? tekst(sprak, "epost.pamelding.bonde.tatt", { tatt, plasser: hendelse.plasser })
        : tekst(sprak, "epost.pamelding.bonde.tattUtenGrense", { tatt }),
    ],
    ...tilBonden(sprak, pamelding),
    knapp: {
      href: butikkLenke(container, `/admin/pameldinger#${hendelse.id}`),
      tekst: tekst(sprak, "epost.pamelding.bonde.lenke"),
    },
    fordi: [tekst(sprak, "epost.bunn.bonde")],
  })
  await sendEpost(container, "ny påmelding til bonden", { til: [bonde.epost], emne, ...epost })
}

// Til bonden: noen har meldt seg av selv.
export async function sendAvmeldingTilBonden(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  if (!bonde.epost) {
    return
  }
  const sprak = bonde.sprak
  const emne = tekst(sprak, "epost.pamelding.bonde.avmeldt.emne", { navn: pamelding.navn, tittel: hendelse.tittel })
  const epost = beskjed(KOLLEKTIVET, {
    sprak,
    emne,
    tekster: [
      tekst(sprak, "epost.pamelding.bonde.avmeldt.tekst", {
        navn: pamelding.navn,
        antall: pamelding.antall,
        tittel: hendelse.tittel,
        nar: nar(sprak, pamelding.dato, hendelse),
      }),
    ],
    knapp: { href: butikkLenke(container, "/admin/pameldinger"), tekst: tekst(sprak, "epost.pamelding.bonde.lenke") },
    fordi: [tekst(sprak, "epost.bunn.bonde")],
  })
  await sendEpost(container, "avmelding til bonden", { til: [bonde.epost], emne, ...epost })
}
