import { model } from "@medusajs/framework/utils"

// En bonde søker om å være med, og administrator godkjenner. Bare godkjente bønder kan ha dropp.
export const BONDESTATUSER = ["soknad", "godkjent", "avvist"] as const

// BONDE: den som selger. Et dropp står under bondens eget navn, og kunden handler av bonden, ikke av kollektivet.
// Lageret bonden sender fra, er et lagersted i Medusa som er lenket hit (src/links/bonde-lagersted.ts).
// Innlogging og Vipps-nøkler er ikke lagt inn ennå.
const Bonde = model.define("bonde", {
  id: model.id({ prefix: "bonde" }).primaryKey(),
  // Adressen til bondens side: «blomster-i-byen». Endres aldri.
  handle: model.text().unique(),
  // Navnet droppene står under: «Blomster i Byen».
  merke: model.text(),
  // Hvem det er, og hvor: «Marte», «Stavanger».
  navn: model.text(),
  sted: model.text(),
  omtale: model.text().nullable(),
  // Portrettet vises i en rund ramme. Fokus og zoom sier hvilket utsnitt som skal vises, som object-position og en faktor.
  bilde: model.text().nullable(),
  bilde_fokus: model.text().nullable(),
  bilde_zoom: model.float().nullable(),
  instagram: model.text().nullable(),
  status: model.enum([...BONDESTATUSER]).default("soknad"),
})

export default Bonde
