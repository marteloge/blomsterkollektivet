import { model } from "@medusajs/framework/utils"

// IDEMPOTENCY-KEY: et POST med samme nøkkel og samme innhold gir det samme svaret igjen, uten at noe lages to
// ganger. Raden lages før kallet kjøres. status er null mens kallet pågår. Et kall som feiler, sletter raden, så det
// kan prøves på nytt. Radene gjelder i et døgn.
const Idempotens = model
  .define("idempotens", {
    id: model.id({ prefix: "idem" }).primaryKey(),
    nokkel_id: model.text(),
    key: model.text(),
    // SHA-256 av metoden, adressen og innholdet. Samme key med noe annet er en feil hos den som kaller.
    foresporsel_hash: model.text(),
    status: model.number().nullable(),
    response: model.json().nullable(),
    expires: model.dateTime(),
  })
  .indexes([{ on: ["nokkel_id", "key"], unique: true }])

export default Idempotens
