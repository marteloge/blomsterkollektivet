import { model } from "@medusajs/framework/utils"

// AUTORISASJONSKODEN som klienten veksler inn i tokens. Bare SHA-256 av koden lagres. Den gjelder i ti minutter og
// kan brukes én gang. Brukes den igjen, trekkes tokenene den ga, tilbake (OAuth 2.1, 4.1.3).
const OauthKode = model.define("oauth_kode", {
  id: model.id({ prefix: "okod" }).primaryKey(),
  hash: model.text().unique(),
  tilkobling_id: model.text(),
  klient_id: model.text(),
  redirect_uri: model.text(),
  code_challenge: model.text(),
  resource: model.text(),
  tilganger: model.json(),
  expires: model.dateTime(),
  brukt_at: model.dateTime().nullable(),
})

export default OauthKode
