import { model } from "@medusajs/framework/utils"

// En bonde søker om å være med, og administrator godkjenner. Bare godkjente bønder kan ha dropp.
export const BONDESTATUSER = ["soknad", "godkjent", "avvist"] as const

// BONDE: den som selger. Et dropp står under bondens eget navn, og kunden handler av bonden, ikke av kollektivet.
// Lageret bonden sender fra, er et lagersted i Medusa som er lenket hit (src/links/bonde-lagersted.ts).
// Vipps-nøkler er ikke lagt inn ennå.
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
  // Brukernavnet på Instagram, uten @. Facebook og nettside er hele adresser med https.
  instagram: model.text().nullable(),
  facebook: model.text().nullable(),
  nettside: model.text().nullable(),
  // Adressen kundene kan skrive til. Ikke nødvendigvis den hun logger inn med.
  epost: model.text().nullable(),
  telefon: model.text().nullable(),
  // Kunden handler av bonden, så butikken må kunne vise hvem selgeren er: navnet på foretaket og organisasjonsnummeret.
  firmanavn: model.text().nullable(),
  orgnr: model.text().nullable(),
  adresse: model.text().nullable(),
  postnummer: model.text().nullable(),
  poststed: model.text().nullable(),
  status: model.enum([...BONDESTATUSER]).default("soknad"),
})

export default Bonde
