import { model } from "@medusajs/framework/utils"

// PLANLAGT BRETT: et brett kunden har satt sammen før droppet åpner (docs/slipp.md, «Planlegg brettet»). Når droppet
// åpner, får hun én e-post med lenken som henter brettet fram, klart til å bestille. Det er ingen handlekurv ennå:
// linjene er bare vare_id (droppvaren) og antall, og kontrolleres mot lageret når hun henter brettet.
//
// Samtykket er hennes egen bestilling av den ene e-posten. samtykke_at, samtykke_kilde og samtykke_tekst sier når,
// hvor og med hvilken tekst hun ba om den. Hun meldes ikke på noe nyhetsbrev.
// nokkel er tilfeldig. Lenkene i e-posten og informasjonskapselen i nettleseren bruker den til å hente og slette brettet.
const PlanlagtBrett = model
  .define("planlagt_brett", {
    id: model.id({ prefix: "pbrett" }).primaryKey(),
    dropp_id: model.text(),
    epost: model.text(),
    // Kontoen hun var logget inn med da hun lagret. Da er e-posten kontoens.
    kunde_id: model.text().nullable(),
    // [{ vare_id, antall }]: antall plugger for en sort, antall pakker for en pakke.
    linjer: model.json(),
    nokkel: model.text().unique(),
    // Språket e-posten skal ha: det butikken viste da hun lagret.
    sprak: model.text().default("nb"),
    samtykke_at: model.dateTime(),
    samtykke_kilde: model.text(),
    samtykke_tekst: model.text(),
    // Når e-posten om at droppet har åpnet ble sendt. Hun får den én gang.
    sendt_at: model.dateTime().nullable(),
  })
  .indexes([
    { on: ["dropp_id", "epost"], unique: true, where: "deleted_at IS NULL" },
    { on: ["dropp_id", "sendt_at"], where: "deleted_at IS NULL" },
    { on: ["kunde_id"], where: "deleted_at IS NULL" },
  ])

export default PlanlagtBrett
