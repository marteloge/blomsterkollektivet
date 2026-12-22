import { model } from "@medusajs/framework/utils"

// AVMELDING fra e-postene som ber om en vurdering. Gjelder adressen, for alle kjøp. Jobben sender ikke til den.
const VurderingAvmelding = model.define("vurdering_avmelding", {
  id: model.id({ prefix: "vavm" }).primaryKey(),
  epost: model.text().unique(),
})

export default VurderingAvmelding
