import { model } from "@medusajs/framework/utils"

// VARSEL: noen som vil ha beskjed når et nytt dropp åpner. Det sendes ingen e-post ennå.
const Varsel = model.define("varsel", {
  id: model.id({ prefix: "varsel" }).primaryKey(),
  epost: model.text().unique(),
})

export default Varsel
