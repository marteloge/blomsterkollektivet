import { model } from "@medusajs/framework/utils"

// SVARET fra bonden. offentlig: svaret under en omtale, ett per omtale, som hun kan endre (endret_at).
// Ikke offentlig: svar på en tilbakemelding, sendt til kunden på e-post gjennom oss. Det kan være flere, og de
// lagres så bonden ser hva hun har svart.
const VurderingSvar = model
  .define("vurdering_svar", {
    id: model.id({ prefix: "vsvar" }).primaryKey(),
    vurdering_id: model.text(),
    offentlig: model.boolean(),
    tekst: model.text(),
    endret_at: model.dateTime().nullable(),
  })
  .indexes([
    { on: ["vurdering_id"], unique: true, where: "offentlig = true AND deleted_at IS NULL" },
    { on: ["vurdering_id", "offentlig"] },
  ])

export default VurderingSvar
