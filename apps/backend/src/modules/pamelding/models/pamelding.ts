import { model } from "@medusajs/framework/utils"

export const PAMELDINGSSTATUSER = ["pameldt", "avmeldt"] as const
export const PAMELDINGSSPRAK = ["nb", "sv", "da", "en"] as const

// PÅMELDING til en hendelse hos bonden (kurs, åpen hage, selvplukk) der bonden har valgt «Påmelding her».
// dato er den gangen hun melder seg på. For en hendelse som gjentas, er det én av gangene, ikke den første datoen.
// nokkel er tilfeldig og står i lenken i e-posten, så hun kan se og melde seg av uten å logge inn
// (/pamelding/<nokkel>). En avmelding slettes ikke: bonden ser hvem som har meldt seg av.
const Pamelding = model
  .define("pamelding", {
    id: model.id({ prefix: "pam" }).primaryKey(),
    hendelse_id: model.text(),
    bonde_id: model.text(),
    // «2027-03-13», som datoene på hendelsen.
    dato: model.text(),
    navn: model.text(),
    epost: model.text(),
    telefon: model.text().nullable(),
    antall: model.number(),
    melding: model.text().nullable(),
    status: model.enum([...PAMELDINGSSTATUSER]).default("pameldt"),
    avmeldt_at: model.dateTime().nullable(),
    // Hvem som meldte av: «deltaker» eller «bonde».
    avmeldt_av: model.text().nullable(),
    // Hvorfor, når det ikke var et valg: «avlyst» når bonden slettet hendelsen eller gangen ble borte da hun endret
    // datoene.
    avmeldt_grunn: model.text().nullable(),
    nokkel: model.text().unique(),
    // Språket e-postene til henne skrives på (butikken hun meldte seg på fra).
    sprak: model.enum([...PAMELDINGSSPRAK]).default("nb"),
    // Kunden, når hun var logget inn.
    kunde_id: model.text().nullable(),
    // Påminnelsen dagen før. Satt før e-posten sendes, så den aldri går to ganger.
    paminnelse_sendt_at: model.dateTime().nullable(),
  })
  .indexes([
    { on: ["hendelse_id", "dato", "status"] },
    { on: ["bonde_id", "dato"] },
    { on: ["dato", "status"], where: "paminnelse_sendt_at IS NULL" },
  ])

export default Pamelding
