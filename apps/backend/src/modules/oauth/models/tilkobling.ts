import { model } from "@medusajs/framework/utils"

// TILKOBLINGEN er det bonden har godkjent: denne klienten får disse tilgangene til kontoen hennes. Den vises på
// /admin/ki, der hun kan trekke den tilbake. Godkjenner hun samme klient igjen, oppdateres tilgangene på den som
// virker. En tilkobling som er trukket tilbake, slettes ikke, så endringsloggen fortsatt viser hvem som gjorde hva.
const OauthTilkobling = model
  .define("oauth_tilkobling", {
    id: model.id({ prefix: "okob" }).primaryKey(),
    bonde_id: model.text(),
    // Kunden (innloggingen) som godkjente. Tokenene virker bare så lenge hun fortsatt hører til en godkjent bonde.
    kunde_id: model.text(),
    klient_id: model.text(),
    // Navnet slik det var da hun godkjente, så lista ikke endrer seg om klienten bytter navn.
    klientnavn: model.text(),
    redirect_vert: model.text(),
    tilganger: model.json(),
    sist_brukt_at: model.dateTime().nullable(),
    tilbakekalt_at: model.dateTime().nullable(),
  })
  .indexes([
    { on: ["bonde_id"], where: "deleted_at IS NULL" },
    { on: ["bonde_id", "klient_id"], where: "tilbakekalt_at IS NULL AND deleted_at IS NULL" },
  ])

export default OauthTilkobling
