import { model } from "@medusajs/framework/utils"

export const HENDELSESTYPER = ["kurs", "aapen_hage", "selvplukk", "marked", "annet"] as const
export const GJENTAS = ["nei", "uke", "maned"] as const
export const HENDELSESSTEDER = ["hagen", "annet"] as const
export const PAMELDING = ["ingen", "lenke", "her"] as const

// HENDELSE: det som skjer hos bonden, som kurs, åpen hage og marked. Vises under «Hva skjer» på siden hennes.
// Datoene fra droppene legges ikke inn her. De leses fra droppene selv.
const Hendelse = model
  .define("hendelse", {
    id: model.id({ prefix: "hend" }).primaryKey(),
    bonde_id: model.text(),
    type: model.enum([...HENDELSESTYPER]),
    tittel: model.text(),
    // Adressen til kurset: /bonde/<bonde>/kurs/<handle>. Lages av tittelen når hendelsen legges inn, og blir
    // stående når tittelen endres, så lenker som er delt, virker. Unik per bonde blant dem som ikke er slettet.
    handle: model.text(),
    tekst: model.text().nullable(),
    // Datoer som «2027-03-13» og klokkeslett som «11:00», slik bonden skrev dem. Tekst sorterer riktig.
    dato: model.text(),
    fra: model.text().nullable(),
    til: model.text().nullable(),
    gjentas: model.enum([...GJENTAS]).default("nei"),
    gjentas_til: model.text().nullable(),
    // «hagen» er bondens egen adresse. Ellers står stedet i sted_tekst.
    sted: model.enum([...HENDELSESSTEDER]).default("hagen"),
    sted_tekst: model.text().nullable(),
    pris: model.text().nullable(),
    plasser: model.number().nullable(),
    // «her» betyr påmelding i butikken. Den kommer i bolk 4. Til da lagres bare valget.
    pamelding: model.enum([...PAMELDING]).default("ingen"),
    lenke: model.text().nullable(),
    bilde: model.text().nullable(),
    bilde_fokus: model.text().nullable(),
  })
  .indexes([
    { on: ["bonde_id", "dato"] },
    { on: ["bonde_id", "handle"], unique: true, where: "deleted_at IS NULL" },
  ])

export default Hendelse
