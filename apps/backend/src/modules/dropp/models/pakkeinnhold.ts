import { model } from "@medusajs/framework/utils"
import Droppvare from "./droppvare"

// PAKKEINNHOLD: én linje i en ferdig pakke, «2 × Banana Scoop». Pakken trekker fra samme lager som sorten.
const Pakkeinnhold = model.define("pakkeinnhold", {
  id: model.id({ prefix: "pinn" }).primaryKey(),
  antall: model.number(),
  pakke: model.belongsTo(() => Droppvare, { mappedBy: "innhold" }),
  vare: model.belongsTo(() => Droppvare, { mappedBy: "i_pakker" }),
})

export default Pakkeinnhold
