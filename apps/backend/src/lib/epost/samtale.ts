import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { tekst } from "../tekster"
import { adminEposter, adminLenke, butikkLenke, enLinje, epostHtml, sendTilAdminFeed } from "../varsel"

// E-POSTENE FRA INNBOKSEN: varsel om nye meldinger (til bonden på bonde.sprak, til kunden på samtalens språk),
// kvitteringen fra kontaktskjemaet, og beskjed til oss når en samtale er meldt inn (alltid norsk).
// Svar på e-posten kommer ikke fram i første runde. Derfor har e-posten knappen «Svar her» og sier det tydelig, og den
// går fra EPOST_INGEN_SVAR (en adresse som ikke tar imot svar) når den er satt, uten svaradresse.
// Lokalt (uten Resend) skrives bare mottakeren og data i loggen. Emnet, språket og lenken står derfor i data der, så
// e-posten kan prøves (docs/drift.md).

const utvikling = (process.env.NODE_ENV || "development") === "development"

export const bondelenke = (container: MedusaContainer, samtale_id: string) =>
  butikkLenke(container, `/admin/innboks/${samtale_id}`)
export const kundelenke = (container: MedusaContainer, nokkel: string) =>
  butikkLenke(container, `/samtale/${nokkel}`)

type Epost = { til: string[]; sprak: string; emne: string; avsnitt: string[]; lenke: { href: string; tekst: string } }

// Hver mottaker sendes for seg. En e-post som ikke kommer fram, logges uten innhold og stopper ikke resten: meldingen
// står i innboksen uansett.
async function send(container: MedusaContainer, hendelse: string, e: Epost) {
  const varsler = container.resolve(Modules.NOTIFICATION)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const fra = process.env.EPOST_INGEN_SVAR?.trim()
  let sendt = 0
  for (const to of new Set(e.til)) {
    try {
      await varsler.createNotifications({
        to,
        channel: "email",
        template: hendelse,
        ...(fra ? { from: fra } : {}),
        content: {
          subject: enLinje(e.emne),
          html: epostHtml(e.sprak, e.avsnitt, e.lenke),
          text: [tekst(e.sprak, "epost.hei"), ...e.avsnitt, `${e.lenke.tekst}: ${e.lenke.href}`, "Blomsterkollektivet"].join("\n\n"),
        },
        data: utvikling ? { emne: enLinje(e.emne), sprak: e.sprak, lenke: e.lenke.href, avsnitt: e.avsnitt.length } : {},
      })
      sendt++
    } catch (feil) {
      logger.warn(`Fikk ikke sendt e-post for ${hendelse}: ${feil instanceof Error ? feil.message : String(feil)}`)
    }
  }
  return sendt
}

// NYE MELDINGER: fra er navnet på den som skrev (kunden eller bondens merke), meldingene er de nye, eldste først.
export async function sendNyeMeldinger(
  container: MedusaContainer,
  m: { til: string[]; sprak: string; fra: string; emne: string; meldinger: string[]; lenke: string }
) {
  return await send(container, "samtale.ny-melding", {
    til: m.til,
    sprak: m.sprak,
    emne: tekst(m.sprak, "epost.samtale.emne", { antall: m.meldinger.length, navn: enLinje(m.fra) }),
    avsnitt: [
      tekst(m.sprak, "epost.samtale.tekst", { navn: enLinje(m.fra), emne: enLinje(m.emne) }),
      ...m.meldinger,
      tekst(m.sprak, "epost.samtale.ikkeSvar"),
    ],
    lenke: { href: m.lenke, tekst: tekst(m.sprak, "epost.samtale.lenke") },
  })
}

// KVITTERINGEN fra kontaktskjemaet: bare bondens navn og lenken til samtalen. Ingenting avsenderen skrev selv, verken
// navnet eller meldingen, så skjemaet ikke kan brukes til å sende egne tekster til en fremmed adresse.
export async function sendKontaktkvittering(
  container: MedusaContainer,
  k: { til: string; sprak: string; merke: string; lenke: string }
) {
  return await send(container, "samtale.kvittering", {
    til: [k.til],
    sprak: k.sprak,
    emne: tekst(k.sprak, "epost.samtale.kvittering.emne", { merke: k.merke }),
    avsnitt: [
      tekst(k.sprak, "epost.samtale.kvittering.tekst", { merke: k.merke }),
      tekst(k.sprak, "epost.samtale.kvittering.svar", { merke: k.merke }),
    ],
    lenke: { href: k.lenke, tekst: tekst(k.sprak, "epost.samtale.kvittering.lenke") },
  })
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
  await send(container, "samtale.meldt", {
    til: await adminEposter(container),
    sprak: "nb",
    emne: tittel,
    avsnitt: [linje, grunn],
    lenke: { href: adminLenke(container, "/samtaler"), tekst: tekst("nb", "epost.samtale.meldt.lenke") },
  })
}
