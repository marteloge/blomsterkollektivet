import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { foresporselgrunnlag, nySamtalenokkel, samtaleService } from "../lib/samtale"
import { FORESPORSEL_MODULE } from "../modules/foresporsel"
import type ForesporselService from "../modules/foresporsel/service"

// Forespørslene fra før innboksen fikk ingen samtale. Hver mottaker som mangler en, får den nå, med kundens tekst som
// første melding og tiden forespørselen ble sendt. Den er ulest bare når bonden ikke hadde åpnet forespørselen
// (status «sendt»), og varslet er satt til samme tid, så jobben aldri sender e-post om noe gammelt
// (src/workflows/samtale/varsle.ts sender bare meldinger som er nyere enn varselet). Tåler å kjøres på nytt: en
// mottaker som har en samtale, hoppes over.
export default async function samtalerForForesporsler({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const foresporsler: ForesporselService = container.resolve(FORESPORSEL_MODULE)
  const samtaler = samtaleService(container)
  const mottakere = await foresporsler.listForesporselMottakers(
    {},
    { take: null, relations: ["foresporsel"], order: { created_at: "ASC" } }
  )
  let laget = 0
  for (const m of mottakere) {
    const grunnlag = await foresporselgrunnlag(container, m.id)
    if (!grunnlag) {
      continue
    }
    const tekst = m.foresporsel.tekst?.trim()
    const { ny } = await samtaler.finnEllerLag(
      { ...grunnlag, nokkel: nySamtalenokkel() },
      tekst ? { fra: "kunde", tekst } : null,
      {
        tid: new Date(m.foresporsel.created_at),
        synlig: true,
        bonden_varslet: true,
        ulest_bonde: m.status === "sendt" ? 1 : 0,
      }
    )
    if (ny) {
      laget++
    }
  }
  logger.info(`Laget samtaler for ${laget} av ${mottakere.length} mottakere av forespørsler`)
}
