import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { butikkadresse } from "../butikk"
import { tekst, type Sprak } from "../tekster"
import { sendEpost } from "../varsel"
import { beskjed } from "./oppsett"
import { KOLLEKTIVET } from "./tema"

// E-POSTEN «Logg inn hos Blomsterkollektivet» med lenken for innlogging uten passord (POST /store/konto/lenke).
// Lenken går til en side i butikken med en knapp, som sender nøkkelen med POST (/logg-inn/lenke/<nøkkel>), så et
// e-postprogram som henter lenken på forhånd, ikke bruker den opp. Adressen står i lenken (?e=), så siden kan vise
// hvem hun logger inn som før hun trykker. Da ser hun det om noen har sendt henne en lenke til sin egen konto.
// Butikken sammenligner selv med beviset etterpå. Lokalt skrives lenken i loggen, så den kan prøves. Aldri ellers:
// lenken er nok til å logge inn.
export async function sendInnloggingslenke(
  container: MedusaContainer,
  { til, sprak, nokkel }: { til: string; sprak: Sprak; nokkel: string }
) {
  const lenke = `${butikkadresse()}/logg-inn/lenke/${nokkel}?e=${encodeURIComponent(til)}`
  if (process.env.NODE_ENV === "development") {
    container.resolve(ContainerRegistrationKeys.LOGGER).info(`Innlogging for ${til}: ${lenke}`)
  }
  const emne = tekst(sprak, "epost.innlogging.emne")
  await sendEpost(container, "innloggingslenke", {
    til: [til],
    emne,
    ...beskjed(KOLLEKTIVET, {
      sprak,
      emne,
      tekster: [tekst(sprak, "epost.innlogging.tekst")],
      knapp: { href: lenke, tekst: tekst(sprak, "epost.innlogging.lenke") },
      etter: [tekst(sprak, "epost.innlogging.virker")],
      fordi: [tekst(sprak, "epost.innlogging.ikkeDeg")],
    }),
  })
}
