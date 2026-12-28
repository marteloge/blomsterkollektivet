import { model } from "@medusajs/framework/utils"
import { KULDE, LEVETIDER, STATUSER } from "./felles"
import Plantebilde from "./plantebilde"
import Planteserie from "./planteserie"
import Planteslekt from "./planteslekt"
import Plantesort from "./plantesort"

// ART: for eksempel Scabiosa atropurpurea (sørgeskabiosa), under slekten Scabiosa.
// Det som er likt for alle sortene av arten, står her og skrives én gang: levetid, høyde, lys og dyrkeråd.
// Hagehybrider uten tydelig art, som georginer, bruker slektsnavnet på dette nivået (docs/blomster.md).
// Tekstene står på norsk. Felt merket translatable() kan oversettes i Medusa-admin (Translation Module), og butikken
// får oversettelsen når den ber om et språk (?locale=sv-SE). Uten oversettelse står den norske teksten.
// andre_navn kan ikke oversettes: Medusa kan bare oversette tekstfelt, ikke lister.
const Planteart = model.define("planteart", {
  id: model.id({ prefix: "part" }).primaryKey(),
  // Det latinske navnet med bindestrek, «scabiosa-atropurpurea». Søknader og utkast peker på arten med dette.
  // Det står ikke i adressen til sidene. Der står slekten.
  handle: model.text().unique(),
  latinsk_navn: model.text().searchable(),
  // Navnet på vanlig språk, «Sørgeskabiosa». Oversettes.
  navn: model.text().searchable().translatable().nullable(),
  // Andre navn folk søker på: eldre latinske navn, engelske navn, kallenavn.
  andre_navn: model.array().default([]),
  slekt: model.belongsTo(() => Planteslekt, { mappedBy: "arter" }),
  familie: model.text().nullable(),
  levetid: model.enum([...LEVETIDER]),
  bruk: model.array().default([]), // verdier fra BRUK
  lys: model.array().default([]), // verdier fra LYS
  hoyde_cm_min: model.number().nullable(),
  hoyde_cm_max: model.number().nullable(),
  planteavstand_cm: model.number().nullable(),
  // Måneder, 1 til 12.
  blomstring_fra: model.number().nullable(),
  blomstring_til: model.number().nullable(),
  // Herdighetssone for flerårige, slik den skrives i Norge («H5»).
  herdighet: model.text().nullable(),
  // Tom betyr at det ikke er satt ennå. Filtrene «Tåler kulde» og «Vaseliv» i biblioteket bruker disse.
  kulde: model.enum([...KULDE]).nullable(),
  // Hvor mange dager blomsten står i vase, fra og til.
  vaseliv_dager_min: model.number().nullable(),
  vaseliv_dager_max: model.number().nullable(),
  omtale: model.text().translatable().nullable(),
  dyrkerad: model.text().translatable().nullable(),
  status: model.enum([...STATUSER]).default("foreslatt"),
  serier: model.hasMany(() => Planteserie, { mappedBy: "art" }),
  sorter: model.hasMany(() => Plantesort, { mappedBy: "art" }),
  bilder: model.hasMany(() => Plantebilde, { mappedBy: "art" }),
})

export default Planteart
