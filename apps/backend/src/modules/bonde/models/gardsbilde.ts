import { model } from "@medusajs/framework/utils"

// GÅRDSBILDE: bildene under «Bilder» på bondens side, sortert i album som «Gården» og «Buketter».
const Gardsbilde = model
  .define("gardsbilde", {
    id: model.id({ prefix: "gbil" }).primaryKey(),
    bonde_id: model.text(),
    fil: model.text(),
    album: model.text(),
    tekst: model.text().nullable(),
    // Utsnittet som object-position: «50% 40%».
    fokus: model.text().nullable(),
    rekkefolge: model.number().default(0),
  })
  .indexes([{ on: ["bonde_id"] }])

export default Gardsbilde
