import type { MedusaContainer } from "@medusajs/framework/types"
import { OAUTH_MODULE } from "../modules/oauth"
import type OauthService from "../modules/oauth/service"

// RYDDER OAUTH hver natt: forespørsler, koder og tokens som er gått ut, og klienter fra dynamisk registrering som
// aldri ble koblet til noe på 30 dager (src/modules/oauth/service.ts).
export default async function ryddOauth(container: MedusaContainer) {
  const oauth: OauthService = container.resolve(OAUTH_MODULE)
  await oauth.ryddUtlopte()
}

export const config = {
  name: "rydd-oauth",
  schedule: "17 3 * * *",
}
