import type { MedusaContainer } from "@medusajs/framework/types"
import { tekst } from "../tekster"
import { adminEposter, adminLenke, butikkLenke, enLinje, sendEpost, sendTilAdminFeed } from "../varsel"
import { ADMIN_FORDI, beskjed, type Beskjed } from "./oppsett"
import { KOLLEKTIVET, lesBondetema, type Eposttema } from "./tema"

// E-POSTENE FRA INNBOKSEN: varsel om nye meldinger (til bonden på bonde.sprak, til kunden på samtalens språk),
// kvitteringen fra kontaktskjemaet, og beskjed til oss når en samtale er meldt inn (alltid norsk).
// Svar på e-posten kommer ikke fram. Derfor har e-posten knappen «Svar her» og sier det tydelig, og den går fra
// EPOST_INGEN_SVAR (en adresse som ikke tar imot svar) når den er satt, uten svaradresse. Det kunden får, er i
// bondens tema med «{merke} via Blomsterkollektivet» som avsender. Det bonden og vi får, er i vårt.

export const bondelenke = (container: MedusaContainer, samtale_id: string) =>
  butikkLenke(container, `/admin/innboks/${samtale_id}`)
export const kundelenke = (container: MedusaContainer, nokkel: string) =>
  butikkLenke(container, `/samtale/${nokkel}`)

type Fra = { tema: Eposttema; avsendernavn: string | null; merke: string | null }

// Til kunden: bondens tema og navn. Til bonden: vårt.
async function temaFor(container: MedusaContainer, sprak: string, bonde: string | undefined): Promise<Fra> {
  const lest = bonde ? await lesBondetema(container, { handle: bonde }) : null
  return lest
    ? { tema: lest.tema, avsendernavn: tekst(sprak, "epost.folg.fra", { merke: lest.merke }), merke: lest.merke }
    : { tema: KOLLEKTIVET, avsendernavn: null, merke: null }
}

async function send(
  container: MedusaContainer,
  hendelse: string,
  til: string[],
  b: Beskjed,
  fra: Fra
) {
  return await sendEpost(container, hendelse, {
    til,
    emne: b.emne,
    ...beskjed(fra.tema, b),
    avsendernavn: fra.avsendernavn,
    ingenSvar: true,
  })
}

// NYE MELDINGER: fra er navnet på den som skrev (kunden eller bondens merke), meldingene er de nye, eldste først.
// bonde er handle til bonden når e-posten går til kunden.
export async function sendNyeMeldinger(
  container: MedusaContainer,
  m: { til: string[]; sprak: string; fra: string; emne: string; meldinger: string[]; lenke: string; bonde?: string }
) {
  const fra = await temaFor(container, m.sprak, m.bonde)
  return await send(
    container,
    "samtale.ny-melding",
    m.til,
    {
      sprak: m.sprak,
      emne: tekst(m.sprak, "epost.samtale.emne", { antall: m.meldinger.length, navn: enLinje(m.fra) }),
      tekster: [tekst(m.sprak, "epost.samtale.tekst", { navn: enLinje(m.fra), emne: enLinje(m.emne) })],
      sitat: { tekster: m.meldinger, signatur: enLinje(m.fra) },
      knapp: { href: m.lenke, tekst: tekst(m.sprak, "epost.samtale.lenke") },
      etter: [tekst(m.sprak, "epost.samtale.ikkeSvar")],
      fordi: [fra.merke ? tekst(m.sprak, "epost.samtale.fordi", { merke: fra.merke }) : tekst(m.sprak, "epost.bunn.bonde")],
    },
    fra
  )
}

// KVITTERINGEN fra kontaktskjemaet: bare bondens navn og lenken til samtalen. Ingenting avsenderen skrev selv, verken
// navnet eller meldingen, så skjemaet ikke kan brukes til å sende egne tekster til en fremmed adresse.
export async function sendKontaktkvittering(
  container: MedusaContainer,
  k: { til: string; sprak: string; merke: string; lenke: string; bonde: string }
) {
  return await send(
    container,
    "samtale.kvittering",
    [k.til],
    {
      sprak: k.sprak,
      emne: tekst(k.sprak, "epost.samtale.kvittering.emne", { merke: k.merke }),
      tekster: [
        tekst(k.sprak, "epost.samtale.kvittering.tekst", { merke: k.merke }),
        tekst(k.sprak, "epost.samtale.kvittering.svar", { merke: k.merke }),
      ],
      knapp: { href: k.lenke, tekst: tekst(k.sprak, "epost.samtale.kvittering.lenke") },
      fordi: [tekst(k.sprak, "epost.samtale.fordi", { merke: k.merke })],
    },
    await temaFor(container, k.sprak, k.bonde)
  )
}

// TIL OSS: en samtale er meldt inn. Varsel under bjella og e-post til administratorene, på norsk.
export async function sendMeldtSamtaleTilAdmin(
  container: MedusaContainer,
  m: { samtale_id: string; av: "bonde" | "kunde"; merke: string; navn: string; emne: string; grunn: string }
) {
  const tittel = tekst("nb", "epost.samtale.meldt.emne", { merke: m.merke })
  const linje = tekst("nb", "epost.samtale.meldt.tekst", {
    hvem: tekst("nb", m.av === "bonde" ? "epost.samtale.meldt.bonde" : "epost.samtale.meldt.kunde"),
    emne: m.emne,
    merke: m.merke,
    navn: m.navn,
  })
  const grunn = tekst("nb", "epost.samtale.meldt.grunn", { grunn: m.grunn })
  await sendTilAdminFeed(container, "meldt samtale", { tittel, tekst: `${linje} ${grunn}` })
  await sendEpost(container, "samtale.meldt", {
    til: await adminEposter(container),
    emne: tittel,
    ...beskjed(KOLLEKTIVET, {
      sprak: "nb",
      emne: tittel,
      tekster: [linje, grunn],
      knapp: { href: adminLenke(container, "/samtaler"), tekst: tekst("nb", "epost.samtale.meldt.lenke") },
      fordi: [ADMIN_FORDI],
    }),
  })
}
