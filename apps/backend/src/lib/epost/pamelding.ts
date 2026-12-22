import type { MedusaContainer } from "@medusajs/framework/types"
import { tekst } from "../tekster"
import { butikkLenke, epostHtml, locale, sendEpost } from "../varsel"

// E-POSTENE OM PÅMELDING: bekreftelsen og påminnelsen til den som melder seg på (på språket hun meldte seg på
// fra), og beskjed til bonden når noen melder seg på eller av (på bondens språk). Samme enkle utforming som de andre
// varslene (epostHtml i src/lib/varsel.ts). En e-post som ikke kommer fram, stopper ikke påmeldingen: den står
// uansett på siden hun kommer til etter påmeldingen, og bonden ser den i admin.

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

// Det som står i bekreftelsen og påminnelsen: når, hvor, hvor mange og pris.
function detaljer(sprak: string, { pamelding, hendelse, bonde }: Data) {
  const nartekst = nar(sprak, pamelding.dato, hendelse)
  const hvor =
    hendelse.sted === "annet" && hendelse.sted_tekst
      ? hendelse.sted_tekst
      : bonde.adresse
        ? [bonde.merke, bonde.adresse, [bonde.postnummer, bonde.poststed].filter(Boolean).join(" ")]
            .filter(Boolean)
            .join(", ")
        : [bonde.merke, bonde.sted].filter(Boolean).join(", ")
  return [
    tekst(sprak, "epost.pamelding.nar", { nar: nartekst.charAt(0).toUpperCase() + nartekst.slice(1) }),
    tekst(sprak, "epost.pamelding.hvor", { hvor }),
    tekst(sprak, "epost.pamelding.antall", { antall: pamelding.antall, navn: pamelding.navn }),
    ...(hendelse.pris ? [tekst(sprak, "epost.pamelding.pris", { pris: hendelse.pris })] : []),
  ]
}

const pameldingslenke = (container: MedusaContainer, sprak: string, nokkel: string) => ({
  href: butikkLenke(container, `/pamelding/${nokkel}`),
  tekst: tekst(sprak, "epost.pamelding.seLenke"),
})

export async function sendBekreftelse(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  const sprak = pamelding.sprak
  await sendEpost(container, "påmelding", {
    til: [pamelding.epost],
    emne: tekst(sprak, "epost.pamelding.bekreftelse.emne", { tittel: hendelse.tittel }),
    html: epostHtml(
      sprak,
      [
        tekst(sprak, "epost.pamelding.bekreftelse.tekst", { tittel: hendelse.tittel, merke: bonde.merke }),
        ...detaljer(sprak, data),
        tekst(sprak, "epost.pamelding.kanIkke"),
        // «Skriv til <bonde>» står på påmeldingssiden, og samtalen havner sammen med påmeldingen.
        tekst(sprak, "epost.pamelding.sporsmal", {
          merke: bonde.merke,
          adresse: butikkLenke(container, `/pamelding/${pamelding.nokkel}`),
        }),
      ],
      pameldingslenke(container, sprak, pamelding.nokkel),
    ),
  })
}

export async function sendPaminnelse(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  const sprak = pamelding.sprak
  await sendEpost(container, "påminnelse om påmelding", {
    til: [pamelding.epost],
    emne: tekst(sprak, "epost.pamelding.paminnelse.emne", { tittel: hendelse.tittel }),
    html: epostHtml(
      sprak,
      [
        tekst(sprak, "epost.pamelding.paminnelse.tekst", { tittel: hendelse.tittel, merke: bonde.merke }),
        ...detaljer(sprak, data),
        tekst(sprak, "epost.pamelding.kanIkke"),
      ],
      pameldingslenke(container, sprak, pamelding.nokkel),
    ),
  })
}

// Bonden har avlyst: slettet hendelsen, eller endret datoene så gangen hun var påmeldt, er borte. data er hendelsen
// slik den var, så tiden i e-posten er den hun meldte seg på.
export async function sendAvlyst(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  const sprak = pamelding.sprak
  await sendEpost(container, "avlyst hendelse", {
    til: [pamelding.epost],
    emne: tekst(sprak, "epost.pamelding.avlyst.emne", { tittel: hendelse.tittel }),
    html: epostHtml(
      sprak,
      [
        tekst(sprak, "epost.pamelding.avlyst.tekst", {
          merke: bonde.merke,
          tittel: hendelse.tittel,
          nar: nar(sprak, pamelding.dato, hendelse),
        }),
      ],
      {
        href: butikkLenke(container, `/bonde/${bonde.handle}#skjer`),
        tekst: tekst(sprak, "epost.pamelding.avlyst.lenke", { merke: bonde.merke }),
      }
    ),
  })
}

// Bonden har flyttet dagen eller endret klokkeslettet. Hun er fortsatt påmeldt, og e-posten har den nye tiden og
// lenken til å melde seg av, om den nye tiden ikke passer.
export async function sendNyTid(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  const sprak = pamelding.sprak
  await sendEpost(container, "ny tid for hendelse", {
    til: [pamelding.epost],
    emne: tekst(sprak, "epost.pamelding.nyTid.emne", { tittel: hendelse.tittel }),
    html: epostHtml(
      sprak,
      [
        tekst(sprak, "epost.pamelding.nyTid.tekst", { merke: bonde.merke, tittel: hendelse.tittel }),
        ...detaljer(sprak, data),
        tekst(sprak, "epost.pamelding.nyTid.passer"),
      ],
      pameldingslenke(container, sprak, pamelding.nokkel)
    ),
  })
}

// Bonden har meldt henne av.
export async function sendAvmeldtAvBonden(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  const sprak = pamelding.sprak
  await sendEpost(container, "avmelding fra bonden", {
    til: [pamelding.epost],
    emne: tekst(sprak, "epost.pamelding.avmeldt.emne", { tittel: hendelse.tittel }),
    html: epostHtml(
      sprak,
      [
        tekst(sprak, "epost.pamelding.avmeldt.tekst", {
          merke: bonde.merke,
          tittel: hendelse.tittel,
          nar: nar(sprak, pamelding.dato, hendelse),
        }),
      ],
      {
        href: butikkLenke(container, `/bonde/${bonde.handle}#kontakt`),
        tekst: tekst(sprak, "epost.pamelding.avmeldt.lenke", { merke: bonde.merke }),
      },
    ),
  })
}

// Til bonden: noen har meldt seg på. tatt er plassene som er tatt denne gangen, med denne.
export async function sendNyPameldingTilBonden(container: MedusaContainer, data: Data & { tatt: number }) {
  const { pamelding, hendelse, bonde, tatt } = data
  if (!bonde.epost) {
    return
  }
  const sprak = bonde.sprak
  await sendEpost(container, "ny påmelding til bonden", {
    til: [bonde.epost],
    emne: tekst(sprak, "epost.pamelding.bonde.emne", { navn: pamelding.navn, tittel: hendelse.tittel }),
    html: epostHtml(
      sprak,
      [
        tekst(sprak, "epost.pamelding.bonde.tekst", {
          navn: pamelding.navn,
          antall: pamelding.antall,
          tittel: hendelse.tittel,
          nar: nar(sprak, pamelding.dato, hendelse),
        }),
        tekst(sprak, "epost.pamelding.bonde.epost", { epost: pamelding.epost }),
        ...(pamelding.telefon ? [tekst(sprak, "epost.pamelding.bonde.telefon", { telefon: pamelding.telefon })] : []),
        ...(pamelding.melding ? [tekst(sprak, "epost.pamelding.bonde.melding", { melding: pamelding.melding })] : []),
        hendelse.plasser
          ? tekst(sprak, "epost.pamelding.bonde.tatt", { tatt, plasser: hendelse.plasser })
          : tekst(sprak, "epost.pamelding.bonde.tattUtenGrense", { tatt }),
      ],
      {
        href: butikkLenke(container, `/admin/pameldinger#${hendelse.id}`),
        tekst: tekst(sprak, "epost.pamelding.bonde.lenke"),
      },
    ),
  })
}

// Til bonden: noen har meldt seg av selv.
export async function sendAvmeldingTilBonden(container: MedusaContainer, data: Data) {
  const { pamelding, hendelse, bonde } = data
  if (!bonde.epost) {
    return
  }
  const sprak = bonde.sprak
  await sendEpost(container, "avmelding til bonden", {
    til: [bonde.epost],
    emne: tekst(sprak, "epost.pamelding.bonde.avmeldt.emne", { navn: pamelding.navn, tittel: hendelse.tittel }),
    html: epostHtml(
      sprak,
      [
        tekst(sprak, "epost.pamelding.bonde.avmeldt.tekst", {
          navn: pamelding.navn,
          antall: pamelding.antall,
          tittel: hendelse.tittel,
          nar: nar(sprak, pamelding.dato, hendelse),
        }),
      ],
      {
        href: butikkLenke(container, "/admin/pameldinger"),
        tekst: tekst(sprak, "epost.pamelding.bonde.lenke"),
      },
    ),
  })
}
