import { model } from "@medusajs/framework/utils"

// KLIENTEN er appen som kobler seg til, for eksempel Claude eller ChatGPT. Den kommer på to måter: dynamisk
// registrering (RFC 7591, POST /oauth/register), der vi lager client_id, eller et Client ID Metadata Document, der
// client_id er en https-adresse til et dokument appen selv har lagt ut. Det dokumentet hentes på nytt når gyldig_til
// er passert. Navnet er det appen sier om seg selv, og er aldri bekreftet av oss.
const OauthKlient = model
  .define("oauth_klient", {
    id: model.id({ prefix: "okli" }).primaryKey(),
    client_id: model.text().unique(),
    type: model.enum(["dcr", "cimd"]),
    navn: model.text(),
    redirect_uris: model.json(),
    klient_uri: model.text().nullable(),
    // «none» er en offentlig klient (bare PKCE). De andre har en hemmelighet, og her ligger bare SHA-256 av den.
    auth_metode: model.enum(["none", "client_secret_post", "client_secret_basic"]),
    secret_hash: model.text().nullable(),
    // Når dokumentet (CIMD) må hentes på nytt. Null for dynamisk registrerte klienter.
    gyldig_til: model.dateTime().nullable(),
  })
  .indexes([{ on: ["type", "created_at"], where: "deleted_at IS NULL" }])

export default OauthKlient
