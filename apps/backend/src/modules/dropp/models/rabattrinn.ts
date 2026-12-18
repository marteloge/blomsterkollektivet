import { model } from "@medusajs/framework/utils"
import Dropp from "./dropp"

// RABATTRINN: «5 % fra 6 plugger». Trinnet gjelder når kunden har valgt minst så mange plugger selv, på tvers av sorter.
// Hvert trinn er en kampanje i Medusa. Brettet får koden til trinnet kunden har nådd (src/workflows/brett).
const Rabattrinn = model.define("rabattrinn", {
  id: model.id({ prefix: "rtrinn" }).primaryKey(),
  fra: model.number(),
  prosent: model.number(),
  kampanjekode: model.text().unique(),
  dropp: model.belongsTo(() => Dropp, { mappedBy: "rabattrinn" }),
})

export default Rabattrinn
