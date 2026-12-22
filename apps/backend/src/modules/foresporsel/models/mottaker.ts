import { model } from "@medusajs/framework/utils"
import { MOTTAKERSTATUSER } from "./felles"
import Foresporsel from "./foresporsel"

// MOTTAKEREN: én bonde som har fått én forespørsel, med hvor langt hun har kommet (MOTTAKERSTATUSER i felles.ts).
// Navnet er ikke bare «mottaker», for det heter mottakerne i modulen folging også, og navnene må være unike i Medusa.
const ForesporselMottaker = model
  .define("foresporsel_mottaker", {
    id: model.id({ prefix: "fspm" }).primaryKey(),
    bonde_id: model.text(),
    status: model.enum([...MOTTAKERSTATUSER]).default("sendt"),
    lest_at: model.dateTime().nullable(),
    // Når hun merket den som svart eller avslått.
    besvart_at: model.dateTime().nullable(),
    foresporsel: model.belongsTo(() => Foresporsel, { mappedBy: "mottakere" }),
  })
  .indexes([
    { on: ["bonde_id"], where: "deleted_at IS NULL" },
    { on: ["foresporsel_id", "bonde_id"], unique: true, where: "deleted_at IS NULL" },
  ])

export default ForesporselMottaker
