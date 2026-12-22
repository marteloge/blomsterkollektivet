import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { KART_MODULE } from "../../modules/kart"
import type KartService from "../../modules/kart/service"
import { oppdaterBondepunkt } from "./bondepunkt"
import { postnumreGeonames, postnumreNorge } from "./kilder"

// POSTNUMRENE LASTES PÅ NYTT: Kartverket for Norge, GeoNames for Sverige og Danmark (docs/kart.md). Postnumrene
// endres 1. oktober hvert år og litt hver måned, så jobben går hver måned (src/jobs/last-postnumre.ts), og første gang
// når databasen settes opp (src/migration-scripts/last-postnumre.ts). Hvert land byttes ut i én transaksjon. Feiler
// nedlastingen for et land, står det som var der.

const lastPostnumreStep = createStep("last-postnumre", async (_: void, { container }) => {
  const kart: KartService = container.resolve(KART_MODULE)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const kilder = [
    { land: "NO", kilde: "kartverket", hent: postnumreNorge },
    { land: "SE", kilde: "geonames", hent: () => postnumreGeonames("SE") },
    { land: "DK", kilde: "geonames", hent: () => postnumreGeonames("DK") },
  ]
  const resultat: Record<string, { nye: number; endrede: number; borte: number } | { feil: string }> = {}
  for (const { land, kilde, hent } of kilder) {
    try {
      resultat[land] = await kart.erstattPostnumre(land, kilde, await hent())
      logger.info(`Postnumrene i ${land}: ${JSON.stringify(resultat[land])}`)
    } catch (feil) {
      resultat[land] = { feil: (feil as Error).message }
      logger.error(`Postnumrene i ${land} ble ikke lastet, de som var der står: ${(feil as Error).message}`)
    }
  }
  return new StepResponse(resultat)
})

// Nålene til alle bøndene med postnummer regnes ut på nytt, utenom dem bonden har dratt selv. En bonde som feiler
// (Kartverket svarer ikke), logges og beholder nålen hun hadde.
const beregnAlleBondepunkterStep = createStep("beregn-alle-bondepunkter", async (_: void, { container }) => {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const alle = await bonder.listBondes({}, { select: ["id", "postnummer"] })
  let feilet = 0
  for (const bonde of alle) {
    try {
      await oppdaterBondepunkt(container, bonde.id, true)
    } catch (feil) {
      feilet++
      logger.warn(`Nålen til bonden ${bonde.id} ble ikke regnet ut: ${(feil as Error).message}`)
    }
  }
  return new StepResponse({ bonder: alle.length, feilet })
})

export const lastPostnumreWorkflow = createWorkflow("last-postnumre", function () {
  const postnumre = lastPostnumreStep()
  const bonder = beregnAlleBondepunkterStep()
  return new WorkflowResponse({ postnumre, bonder })
})
