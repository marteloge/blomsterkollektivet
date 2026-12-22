import { model } from "@medusajs/framework/utils"

// API-NØKKELEN til en bonde på Premium. Nøkkelen vises én gang når den lages. Her ligger bare prefikset, som er
// starten av nøkkelen og brukes til å finne raden, og en SHA-256 av hele nøkkelen. En nøkkel som er trukket
// tilbake, slettes ikke, så loggen fortsatt viser hvilken nøkkel som gjorde hva.
const ApiNokkel = model
  .define("api_nokkel", {
    id: model.id({ prefix: "apin" }).primaryKey(),
    bonde_id: model.text(),
    navn: model.text(),
    // «bk_live_» og de åtte første tegnene etter.
    prefiks: model.text().unique(),
    hash: model.text(),
    tilganger: model.json(),
    sist_brukt_at: model.dateTime().nullable(),
    // Kunden som lagde den.
    opprettet_av: model.text(),
    tilbakekalt_at: model.dateTime().nullable(),
  })
  .indexes([{ on: ["bonde_id"], where: "deleted_at IS NULL" }])

export default ApiNokkel
