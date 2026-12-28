import type { AuthenticationInput, AuthenticationResponse, AuthIdentityProviderService } from "@medusajs/framework/types"
import { AbstractAuthModuleProvider, MedusaError } from "@medusajs/framework/utils"
import { lagretLenke } from "../../lib/innlogging"

// INNLOGGING MED LENKE PÅ E-POST (leverandøren lenke, POST /auth/customer/lenke med { token }). Lenken lages og sendes
// av POST /store/konto/lenke, som lagrer sha256 av nøkkelen med adressen i mellomlageret (src/lib/innlogging.ts).
// getState sletter nøkkelen når den leses, så lenken virker én gang. Identiteten har adressen i små bokstaver som
// entity_id og i user_metadata.email, samme form som Google, så butikken leser adressen likt for begge.
// Kjent tak: to forespørsler med samme nøkkel i nøyaktig samme øyeblikk kan begge komme gjennom, for mellomlageret
// leser og sletter i to steg. Begge har da nøkkelen fra e-posten. En lås (Modules.LOCKING) rundt lesingen tetter det.
export default class InnloggingLenke extends AbstractAuthModuleProvider {
  static identifier = "lenke"
  static DISPLAY_NAME = "Lenke på e-post"

  async authenticate(
    data: AuthenticationInput,
    identiteter: AuthIdentityProviderService
  ): Promise<AuthenticationResponse> {
    const nokkel = data.body?.token
    if (typeof nokkel !== "string" || !nokkel) {
      return { success: false, error: "Lenken mangler nøkkel" }
    }
    const lagret = await identiteter.getState(lagretLenke(nokkel))
    const epost = typeof lagret?.epost === "string" ? lagret.epost : null
    if (!epost) {
      return { success: false, error: "Lenken er brukt eller for gammel" }
    }
    try {
      return { success: true, authIdentity: await identiteter.retrieve({ entity_id: epost }) }
    } catch (error) {
      if ((error as MedusaError).type !== MedusaError.Types.NOT_FOUND) {
        return { success: false, error: (error as Error).message }
      }
    }
    return { success: true, authIdentity: await identiteter.create({ entity_id: epost, user_metadata: { email: epost } }) }
  }
}
