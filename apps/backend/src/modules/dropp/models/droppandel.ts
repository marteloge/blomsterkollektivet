import { model } from "@medusajs/framework/utils"
import Droppvare from "./droppvare"

// DROPPANDEL: hvor mange plugger en medbonde har av en sort i droppet, «Marte 30». Fordelingsnøkkelen for sorten.
// Bare for varer av typen sort. Hovedbonden har ingen rad: hun eier resten av sortens plugger i droppet.
// Salget av sorten deles pro rata etter nøkkelen (regel A i docs/batch-og-fordeling.md, src/lib/fordeling.ts).
const Droppandel = model
  .define("droppandel", {
    id: model.id({ prefix: "dandel" }).primaryKey(),
    bonde_id: model.text(),
    antall: model.number(),
    vare: model.belongsTo(() => Droppvare, { mappedBy: "andeler" }),
  })
  .indexes([{ on: ["vare_id", "bonde_id"], unique: true, where: "deleted_at IS NULL" }])

export default Droppandel
