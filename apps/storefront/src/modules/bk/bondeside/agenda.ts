import { Hendelse } from "@lib/bk/bondeside-typer"
import { Droppkort } from "@lib/bk/typer"
import { droppadresse } from "@lib/bk/nettsted"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"
import { dagerMellom, iOslo, klokke, leggTilDager, leggTilManeder, middag, Na, ukedag } from "./tid"
import { trygg } from "./lenker"
import { kommendeGanger, Pameldingsgang } from "@modules/bk/pamelding/ganger"
import { hendelseside } from "@modules/bk/hendelse/adresser"

// DET SOM SKJER: hendelsene bonden har lagt inn, og datoene fra droppene hennes, i én liste etter dato.
// Alt regnes ut og skrives ferdig på serveren, så nettleseren bare filtrerer.

// Filteret over listen: dropp, kurs og besøk (åpen hage, selvplukk og marked). «Annet» står bare under «Alt».
export type Agendagruppe = "dropp" | "kurs" | "besok" | "annet"
export type Agendatype = Hendelse["type"] | "dropp"

export type Agendapunkt = {
  id: string
  type: Agendatype
  gruppe: Agendagruppe
  merke: string
  dato: string
  dag: number
  kortdag: string
  maned: string
  ukedag: string
  manedAar: string
  omDager: string
  tittel: string
  tekst: string | null
  nar: string
  fakta: { nokkel: string; verdi: string }[]
  meta: string
  bilde: { src: string; fokus: string | null; hode: boolean } | null
  gjor: { tekst: string; href: string; ekstern: boolean } | null
  // Siden hendelsen har: kurset (/kurs/<kurs>) eller selvplukken. Null for det som bare står her.
  side: string | null
  // Påmelding her (bolk 4): gangene hun kan melde seg på, med ledige plasser. href er påmeldingssiden for den
  // første, som virker uten JavaScript. Skjer åpner dialogen i stedet.
  pamelding?: {
    href: string
    hendelseId: string
    handle: string
    merke: string
    pris: string | null
    ganger: (Pameldingsgang & { tekst: string })[]
  }
}

const GRUPPE: Record<Agendatype, Agendagruppe> = {
  dropp: "dropp",
  kurs: "kurs",
  aapen_hage: "besok",
  selvplukk: "besok",
  marked: "besok",
  annet: "annet",
}

// Neste gang hendelsen er, fra og med i dag. En hendelse som gjentas, står med første dag, så her finnes den neste.
export const nesteGang = (h: Hendelse, idag: string) => {
  if (h.dato >= idag) {
    return h.dato
  }
  if (h.gjentas === "nei") {
    return null
  }
  let dato = h.dato
  for (let n = 1; dato < idag; n++) {
    dato = h.gjentas === "uke" ? leggTilDager(h.dato, 7 * n) : leggTilManeder(h.dato, n)
  }
  return h.gjentas_til && dato > h.gjentas_til ? null : dato
}

// handle: bonden, for påmeldingen her. Uten den står hendelsen uten «Meld deg på».
type Felles = { stedsnavn: string; merke: string; na?: Na; handle?: string }

export async function lagAgenda(
  hendelser: Hendelse[],
  dropp: Droppkort[],
  { stedsnavn, merke, na = iOslo(), handle }: Felles
): Promise<Agendapunkt[]> {
  const t = await getTranslations("bonde.skjer")
  const tp = await getTranslations("pamelding.skjer")
  const tb = await getTranslations("bonde.besok")
  const format = await getFormatter()
  const sprak = await getLocale()
  const datoTekst = (dato: string) => format.dateTime(middag(dato), { day: "numeric", month: "long" })
  const ukedagTekst = (dato: string) => format.dateTime(middag(dato), { weekday: "long" })
  const stor = (tekst: string) => tekst.charAt(0).toLocaleUpperCase(sprak) + tekst.slice(1)
  const tid = (h: Hendelse) =>
    h.fra && h.til
      ? t("kl", { fra: klokke(h.fra, sprak), til: klokke(h.til, sprak) })
      : h.fra
      ? t("klFra", { fra: klokke(h.fra, sprak) })
      : null

  const punkt = (
    p: Omit<Agendapunkt, "gruppe" | "dag" | "kortdag" | "maned" | "ukedag" | "manedAar" | "omDager">
  ): Agendapunkt => {
    const d = middag(p.dato)
    return {
      ...p,
      gruppe: GRUPPE[p.type],
      dag: Number(p.dato.slice(8, 10)),
      kortdag: format.dateTime(d, { weekday: "short" }).replace(".", ""),
      maned: format.dateTime(d, { month: "long" }),
      ukedag: ukedagTekst(p.dato),
      manedAar: format.dateTime(d, { month: "long", year: "numeric" }),
      omDager: t("omDager", { dager: dagerMellom(na.dato, p.dato) }),
    }
  }

  const fraHendelser = hendelser.flatMap((h) => {
    const dato = nesteGang(h, na.dato)
    if (!dato) {
      return []
    }
    // Når: «Lørdager kl. 9–14 til 25. september» for det som gjentas hver uke, ellers ukedagen og klokka.
    const gjentas =
      h.gjentas === "uke"
        ? tb(`ukedager.${ukedag(dato)}`)
        : h.gjentas === "maned"
        ? t("hverManed")
        : stor(ukedagTekst(dato))
    const nar = [
      stor(gjentas),
      tid(h),
      h.gjentas !== "nei" && h.gjentas_til ? t("til", { dato: datoTekst(h.gjentas_til) }) : null,
    ]
      .filter(Boolean)
      .join(" ")
    const hvor = h.sted === "annet" && h.sted_tekst ? h.sted_tekst : `${merke}, ${stedsnavn}`
    const lenke = h.pamelding === "lenke" ? trygg(h.lenke) : null
    const ganger = h.pamelding === "her" && handle ? kommendeGanger(h, na) : []
    // Med påmelding her står det hvor mange som er ledige denne gangen: «2 av 8 ledige» eller «Fullt».
    const ledige = h.plasser ? Math.max(0, h.plasser - (h.pameldte?.[dato] ?? 0)) : null
    const plasser = !h.plasser
      ? null
      : ganger.length && ledige !== null
      ? ledige > 0
        ? tp("ledige", { ledige, plasser: h.plasser })
        : tp("fullt")
      : t("antallPlasser", { antall: h.plasser })
    return [
      punkt({
        id: h.id,
        type: h.type,
        merke: t(`merke.${h.type}`),
        dato,
        tittel: h.tittel,
        tekst: h.tekst,
        nar,
        fakta: [
          { nokkel: t("nar"), verdi: nar },
          { nokkel: t("hvor"), verdi: hvor },
          ...(h.pris ? [{ nokkel: t("pris"), verdi: h.pris }] : []),
          ...(plasser ? [{ nokkel: t("plasser"), verdi: plasser }] : []),
        ],
        meta: [nar, h.pris, plasser].filter(Boolean).join(" · "),
        bilde: h.bilde ? { src: h.bilde, fokus: h.bilde_fokus, hode: false } : null,
        gjor: lenke ? { tekst: t("meldPa"), href: lenke, ekstern: true } : null,
        side: handle ? hendelseside(handle, h) : null,
        ...(ganger.length && handle
          ? {
              pamelding: {
                href: `/bonde/${encodeURIComponent(handle)}/pamelding/${encodeURIComponent(h.id)}?dato=${ganger[0].dato}`,
                hendelseId: h.id,
                handle,
                merke,
                pris: h.pris,
                ganger: ganger.map((g) => ({ ...g, tekst: `${stor(ukedagTekst(g.dato))} ${datoTekst(g.dato)}` })),
              },
            }
          : {}),
      }),
    ]
  })

  // Droppene: siste dag å bestille i et åpent dropp, og dagen et dropp som kommer, åpner. Har droppet sluttsalg etter
  // bestillingsfristen, står fristen og dagen droppet lukker for pakking hver for seg. I sluttsalget står bare den siste.
  const fraDropp = dropp.flatMap((d) => {
    const hode = d.hoder.find((h) => h.portrett)?.portrett
    const felles = {
      type: "dropp" as const,
      merke: t("merke.dropp"),
      tekst: d.ingress || null,
      bilde: hode ? { src: hode.url, fokus: null, hode: true } : null,
      side: null,
      gjor: {
        tekst: d.status === "apent" ? t("gaTilDroppet") : t("seDroppet"),
        href: droppadresse(d.bonde?.handle ?? handle, d.handle),
        ekstern: false,
      },
    }
    if (d.status === "apent" && d.frist_at) {
      const fristpunkt = (id: string, tid: string, tittel: string) => {
        const dag = iOslo(new Date(tid))
        // Fristen er som regel ut dagen (23.59). Da står det «Til midnatt».
        const nar =
          dag.minutter >= 23 * 60 + 59
            ? t("tilMidnatt")
            : t("tilKl", { tid: format.dateTime(new Date(tid), { hour: "2-digit", minute: "2-digit" }) })
        return dag.dato >= na.dato
          ? [
              punkt({
                ...felles,
                id: `dropp-${d.handle}-${id}`,
                dato: dag.dato,
                tittel,
                nar,
                meta: nar,
                fakta: [{ nokkel: t("nar"), verdi: nar }],
              }),
            ]
          : []
      }
      const sluttsalg = d.stenger_at && new Date(d.stenger_at) > new Date(d.frist_at) ? d.stenger_at : null
      if (!sluttsalg) {
        return fristpunkt("frist", d.frist_at, t("frist", { navn: d.navn }))
      }
      return [
        ...(d.fase === "sluttsalg" ? [] : fristpunkt("frist", d.frist_at, t("bestillingsfrist", { navn: d.navn }))),
        ...fristpunkt("stenger", sluttsalg, t("sluttsalg", { navn: d.navn })),
      ]
    }
    if ((d.status === "kommer" || d.status === "planlagt") && d.apner_at) {
      const apner = iOslo(new Date(d.apner_at))
      const nar = t("apnerForBestilling")
      return apner.dato >= na.dato
        ? [
            punkt({
              ...felles,
              id: `dropp-${d.handle}-apner`,
              dato: apner.dato,
              tittel: t("apner", { navn: d.navn }),
              nar,
              meta: nar,
              fakta: [{ nokkel: t("nar"), verdi: nar }],
            }),
          ]
        : []
    }
    return []
  })

  return [...fraHendelser, ...fraDropp].sort((a, b) => a.dato.localeCompare(b.dato))
}
