import { model } from "@medusajs/framework/utils"
import Abonnent from "./abonnent"
import Folging from "./folging"

// SAMTYKKE: beviset. Hva hun sa ja eller nei til, når (created_at), hvor, og teksten hun så. Bare nye rader, aldri
// endret eller slettet. Uten følging gjelder det hele adressen («Stopp all e-post», sperring).
const Samtykke = model.define("samtykke", {
  id: model.id({ prefix: "samt" }).primaryKey(),
  ja: model.boolean(),
  // Teksten på hennes språk, slik den ble vist eller lagret.
  tekst: model.text(),
  // Siden («/bonde/blomster-i-byen», «forsiden»), «innstillinger», «konto», «avmelding» eller «admin».
  kilde: model.text(),
  // Hvorfor hun meldte seg av, når hun svarte: for_mange, ikke_interessant, aldri_bedt eller annet, og det hun skrev.
  grunn: model.text().nullable(),
  abonnent: model.belongsTo(() => Abonnent, { mappedBy: "samtykker" }),
  folging: model.belongsTo(() => Folging, { mappedBy: "samtykker" }).nullable(),
})

export default Samtykke
