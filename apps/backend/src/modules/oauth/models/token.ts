import { model } from "@medusajs/framework/utils"

// TOKENENE. «tilgang» er tilgangstokenet MCP-tjenesten tar imot (kort levetid). «fornying» er fornyingstokenet, som
// byttes ut hver gang det brukes (rotasjon). Bare SHA-256 av tokenet lagres. familie er koden tokenene kom fra: brukes
// et fornyingstoken som alt er brukt, er det trolig stjålet, og hele familien trekkes tilbake.
const OauthToken = model
  .define("oauth_token", {
    id: model.id({ prefix: "otok" }).primaryKey(),
    hash: model.text().unique(),
    type: model.enum(["tilgang", "fornying"]),
    tilkobling_id: model.text(),
    klient_id: model.text(),
    familie: model.text(),
    resource: model.text(),
    tilganger: model.json(),
    expires: model.dateTime(),
    brukt_at: model.dateTime().nullable(),
  })
  .indexes([
    { on: ["tilkobling_id"], where: "deleted_at IS NULL" },
    { on: ["familie"], where: "deleted_at IS NULL" },
  ])

export default OauthToken
