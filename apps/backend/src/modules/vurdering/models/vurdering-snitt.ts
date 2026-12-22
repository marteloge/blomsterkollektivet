import { model } from "@medusajs/framework/utils"

// SNITTET for en bonde eller en sort, regnet ut hver gang en omtale lagres, endres eller fjernes, så siden ikke må
// telle hver gang (docs/teknisk-plan.md, fase 5). Bare omtaler som står på siden, teller. For en bonde: alle omtalene
// hos henne. For en sort: omtalene av sorten hos alle bøndene (til plantebiblioteket).
// Ligger her og ikke på bonde og plantesort, så modulene deres ikke må endres.
const VurderingSnitt = model
  .define("vurdering_snitt", {
    id: model.id({ prefix: "vsnitt" }).primaryKey(),
    gjelder_type: model.enum(["bonde", "sort"]),
    gjelder_id: model.text(),
    antall: model.number().default(0),
    sum: model.number().default(0),
    // Antallet med 1 til 5 stjerner: { "1": 0, …, "5": 18 }.
    fordeling: model.json(),
  })
  .indexes([{ on: ["gjelder_type", "gjelder_id"], unique: true, where: "deleted_at IS NULL" }])

export default VurderingSnitt
