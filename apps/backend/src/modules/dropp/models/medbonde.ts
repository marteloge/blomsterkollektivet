import { model } from "@medusajs/framework/utils"
import Dropp from "./dropp"

// MEDBONDE: en bonde som selger plugger sammen med bonden som eier droppet (hovedbonden). Hovedbonden er selgeren og
// får pengene. Medbonden legger inn sine egne sorter i droppet (droppvare.eier_id) og får hele salget av dem, og
// prosenten sin av de felles sortene (droppvare.felles). De gjør opp seg imellom etter rapporten
// (src/workflows/dropp/fordeling.ts). bonde_id er en bonde i bondemodulen.
const Medbonde = model
  .define("medbonde", {
    id: model.id({ prefix: "mbonde" }).primaryKey(),
    bonde_id: model.text(),
    // Medbondens del av de felles sortene, i hele prosent. Hovedbonden har resten.
    prosent: model.number().default(0),
    dropp: model.belongsTo(() => Dropp, { mappedBy: "medbonder" }),
  })
  .indexes([
    { on: ["dropp_id", "bonde_id"], unique: true, where: "deleted_at IS NULL" },
    // Droppene en bonde er medbonde i.
    { on: ["bonde_id"], where: "deleted_at IS NULL" },
  ])

export default Medbonde
