import { model } from "@medusajs/framework/utils"
import Planteart from "./planteart"
import Plantesort from "./plantesort"

// SERIE: en gruppe sorter fra samme foredler, for eksempel Scoop og Focal Scoop fra Danziger.
// Serien er en merkelapp på sorten. Artssiden grupperer sortene etter serie, og det som er likt for serien, står her.
const Planteserie = model.define("planteserie", {
  id: model.id({ prefix: "pser" }).primaryKey(),
  handle: model.text().unique(),
  navn: model.text().searchable(),
  // Kort om hva som kjennetegner serien: «De største blomstene, 8–10 cm.»
  omtale: model.text().translatable().nullable(),
  foredler: model.text().nullable(),
  art: model.belongsTo(() => Planteart, { mappedBy: "serier" }),
  sorter: model.hasMany(() => Plantesort, { mappedBy: "serie" }),
})

export default Planteserie
