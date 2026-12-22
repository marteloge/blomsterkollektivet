import { model } from "@medusajs/framework/utils"
import { UTSENDINGSTYPER } from "./felles"
import Mottaker from "./mottaker"

// UTSENDING: én hendelse som blir e-post, som at droppet Scoop åpnet. Unik på type og kilde, så kommer samme hendelse
// to ganger (fra lytteren og fra nattjobben), skjer ingenting andre gang. created_at er når den ble laget.
// kilde_type er «dropp», «hendelse» eller «folging» (velkomsten).
const Utsending = model
  .define("utsending", {
    id: model.id({ prefix: "utsd" }).primaryKey(),
    type: model.enum([...UTSENDINGSTYPER]),
    kilde_type: model.text(),
    kilde_id: model.text(),
    bonde_id: model.text().nullable(),
    mottakere: model.hasMany(() => Mottaker, { mappedBy: "utsending" }),
  })
  .indexes([
    { on: ["type", "kilde_type", "kilde_id"], unique: true, where: "deleted_at IS NULL" },
    { on: ["bonde_id"], where: "deleted_at IS NULL" },
  ])
  .cascades({ delete: ["mottakere"] })

export default Utsending
