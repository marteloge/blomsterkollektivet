import { model } from "@medusajs/framework/utils"
import Abonnent from "./abonnent"
import { MALTYPER } from "./felles"
import Samtykke from "./samtykke"

// FØLGING: at en abonnent følger en bonde, en slekt, en sort eller nyhetsbrevet. mal_id er id-en til bonden, slekten
// eller sorten, og tom for nyhetsbrevet. Den er ikke en lenke, for målet kan være tre ulike modeller.
// Å følge igjen åpner den samme raden. created_at er når hun fulgte første gang.
const Folging = model
  .define("folging", {
    id: model.id({ prefix: "folg" }).primaryKey(),
    mal_type: model.enum([...MALTYPER]),
    mal_id: model.text().nullable(),
    // For en bonde: dropp, frist og hendelser (BONDEVALG). For nyhetsbrevet: sjelden. Ellers tom.
    valg: model.array().default([]),
    // Siden hun fulgte fra, som «/bonde/blomster-i-byen».
    kilde: model.text().nullable(),
    avsluttet_at: model.dateTime().nullable(),
    abonnent: model.belongsTo(() => Abonnent, { mappedBy: "folginger" }),
    samtykker: model.hasMany(() => Samtykke, { mappedBy: "folging" }),
  })
  .indexes([
    // Høyst én rad per abonnent og mål. Nyhetsbrevet har ikke mål, og tomme verdier er alltid ulike i en indeks.
    { on: ["abonnent_id", "mal_type", "mal_id"], unique: true, where: "mal_id IS NOT NULL AND deleted_at IS NULL" },
    { on: ["abonnent_id", "mal_type"], unique: true, where: "mal_id IS NULL AND deleted_at IS NULL" },
    // Hvem som følger et mål, når noe skjer.
    { on: ["mal_type", "mal_id"], where: "avsluttet_at IS NULL AND deleted_at IS NULL" },
  ])

export default Folging
