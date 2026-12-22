import { model } from "@medusajs/framework/utils"

// Hvor nøyaktig nålen står: midt i postnummerområdet, midt i kommunen (postnummer med få adresser), eller på
// adressen (bare når bonden viser hele adressen under Besøk).
export const PRESISJONER = ["omrade", "kommune", "adresse"] as const
export type Presisjon = (typeof PRESISJONER)[number]

// BONDEPUNKT: nålen til bonden på kartet over bøndene (/bonde). Regnes ut når hun lagrer profilen eller Besøk, og
// når postnumrene lastes på nytt (src/workflows/kart). En bonde uten postnummer har ikke noe punkt og står ikke på
// kartet. Postnummeret sendes aldri til butikken, bare punktet.
const Bondepunkt = model
  .define("bondepunkt", {
    id: model.id({ prefix: "bpkt" }).primaryKey(),
    bonde_id: model.text(),
    lat: model.float(),
    lon: model.float(),
    presisjon: model.enum([...PRESISJONER]),
    // «kartverket», «kartverket-kommune», «kartverket-adresse», «geonames», eller «bonde» når hun har dratt nålen.
    kilde: model.text(),
    // Det punktet er regnet ut fra: land, postnummer, visningen under Besøk og adressen når hele vises. Har hun dratt
    // nålen, står den til grunnlaget endres.
    grunnlag: model.text(),
    oppdatert: model.dateTime(),
  })
  .indexes([{ on: ["bonde_id"], unique: true, where: "deleted_at IS NULL" }])

export default Bondepunkt
