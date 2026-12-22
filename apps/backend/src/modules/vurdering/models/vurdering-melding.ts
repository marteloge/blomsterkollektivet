import { model } from "@medusajs/framework/utils"
import { MELDEGRUNNER, MELDINGSSTATUSER } from "./felles"

// MELDINGEN fra bonden om en omtale som bryter reglene. Omtalen står på siden mens vi ser på den. Marte fjerner den
// eller lar den stå i Medusa admin (src/admin/routes/vurderinger), og grunnen hennes lagres (behandlet_grunn).
const VurderingMelding = model
  .define("vurdering_melding", {
    id: model.id({ prefix: "vmeld" }).primaryKey(),
    vurdering_id: model.text(),
    bonde_id: model.text(),
    grunn: model.enum([...MELDEGRUNNER]),
    tekst: model.text().nullable(),
    status: model.enum([...MELDINGSSTATUSER]).default("apen"),
    behandlet_at: model.dateTime().nullable(),
    behandlet_grunn: model.text().nullable(),
  })
  .indexes([{ on: ["status"] }, { on: ["vurdering_id"] }])

export default VurderingMelding
