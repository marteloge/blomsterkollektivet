import { model } from "@medusajs/framework/utils"

// FORESPØRSELEN fra /oauth/authorize som venter på at bonden logger inn og godkjenner eller avviser den på
// /admin/koble-til i butikken. Den kan brukes én gang (brukt_at) og gjelder i 30 minutter, så hun rekker å logge inn.
const OauthForesporsel = model.define("oauth_foresporsel", {
  id: model.id({ prefix: "ofor" }).primaryKey(),
  klient_id: model.text(),
  redirect_uri: model.text(),
  state: model.text().nullable(),
  code_challenge: model.text(),
  resource: model.text(),
  // Tilgangene klienten ba om (scope), bare de vi kjenner.
  tilganger: model.json(),
  expires: model.dateTime(),
  brukt_at: model.dateTime().nullable(),
})

export default OauthForesporsel
