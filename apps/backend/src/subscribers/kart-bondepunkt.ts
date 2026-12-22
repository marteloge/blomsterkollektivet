import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { beregnBondepunktWorkflow } from "../workflows/kart/bondepunkt"

// Nålen til bonden på kartet (/bonde) regnes ut på nytt når hun lagrer profilen (postnummeret eller adressen kan være
// endret), lagrer Besøk (bare området eller hele adressen), søker eller blir godkjent. Er grunnlaget det samme, skjer
// ingenting. Feiler det (Kartverket svarer ikke), står den gamle nålen, og den regnes ut igjen neste gang hun lagrer,
// når admin viser nålen, eller når postnumrene lastes på nytt.
export default async function kartBondepunkt({ event, container }: SubscriberArgs<{ id: string; del?: string }>) {
  if (event.name === "bondeside.del_lagret" && event.data.del !== "besok") {
    return
  }
  try {
    await beregnBondepunktWorkflow(container).run({ input: { bonde_id: event.data.id } })
  } catch (feil) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .warn(`Nålen til bonden ${event.data.id} ble ikke regnet ut: ${(feil as Error).message}`)
  }
}

export const config: SubscriberConfig = {
  event: ["bonde.profil_lagret", "bondeside.del_lagret", "bonde.soknad_sendt", "bonde.behandlet"],
}
