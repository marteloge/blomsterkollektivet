import { model } from "@medusajs/framework/utils"
import Planteart from "./planteart"

// SLEKT: nivået folk søker på, «skabiosa», «zinnia», «georgine». Slekten har sin egen side, /blomst/<slekt>,
// som viser alle sortene i den, uansett art. Sortene ligger under: /blomst/<slekt>/<sort> (Marte 2026-12-19).
// Fakta og dyrkeråd står fortsatt på arten, for de kan være ulike mellom artene i en slekt.
const Planteslekt = model.define("planteslekt", {
  id: model.id({ prefix: "pslekt" }).primaryKey(),
  // Adressen. Administrator velger ordet folk bruker, som ikke alltid er det latinske: «georgine» for Dahlia.
  handle: model.text().unique(),
  // Navnet slik det står i overskriften: «Skabiosa».
  navn: model.text().searchable().translatable(),
  // Det latinske slektsnavnet, «Scabiosa». En ny art finner slekten sin på dette, det første ordet i artsnavnet.
  latinsk_navn: model.text().unique(),
  // Andre navn folk søker på: «dahlia» når adressen er «georgine».
  andre_navn: model.array().default([]),
  omtale: model.text().translatable().nullable(),
  arter: model.hasMany(() => Planteart, { mappedBy: "slekt" }),
})

export default Planteslekt
