import { model } from "@medusajs/framework/utils"
import { AVSENDERE } from "./felles"
import Samtale from "./samtale"

// MELDING i en samtale. Fra bonden eller kunden er det tekst. Fra systemet er det en nøkkel med verdier
// (SYSTEMNOKLER i felles.ts), som oversettes der den vises.
const Melding = model
  .define("melding", {
    id: model.id({ prefix: "mld" }).primaryKey(),
    fra: model.enum([...AVSENDERE]),
    tekst: model.text().nullable(),
    system_nokkel: model.text().nullable(),
    system_verdier: model.json().nullable(),
    samtale: model.belongsTo(() => Samtale, { mappedBy: "meldinger" }),
  })
  .indexes([{ on: ["samtale_id", "created_at"] }])

export default Melding
