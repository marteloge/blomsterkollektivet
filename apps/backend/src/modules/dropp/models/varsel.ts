import { model } from "@medusajs/framework/utils"

// VARSEL: noen som vil ha beskjed når noe åpner. Det sendes ingen e-post ennå.
// hvem og onske er null på rader fra før nyhetsbrevet spurte om dem.
const Varsel = model.define("varsel", {
  id: model.id({ prefix: "varsel" }).primaryKey(),
  epost: model.text().unique(),
  hvem: model.enum(["jobb", "hobby"]).nullable(),
  onske: model.text().nullable(),
})

export default Varsel
