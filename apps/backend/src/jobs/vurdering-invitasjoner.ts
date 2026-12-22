import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { sendVurderingsinvitasjonerWorkflow } from "../workflows/vurdering/send-invitasjoner"

// Spørsmålene om å vurdere et kjøp, når tiden er inne (kl. 10 norsk tid den dagen de skal sendes). Går hver time, så
// en server som har vært nede, sender det som venter neste gang. Se src/workflows/vurdering/send-invitasjoner.ts.
export default async function vurderingInvitasjoner(container: MedusaContainer) {
  const { result } = await sendVurderingsinvitasjonerWorkflow(container).run({ input: {} })
  if (result.tatt) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .info(`Sendte ${result.sendt} av ${result.tatt} spørsmål om vurdering`)
  }
}

export const config = {
  name: "vurdering-invitasjoner",
  schedule: "20 * * * *",
}
