import { model } from "@medusajs/framework/utils"
import { ANLEDNINGER, BUDSJETTER } from "./felles"
import ForesporselMottaker from "./mottaker"

// FORESPØRSEL: en kunde forteller hva hun ønsker seg, og velger selv opptil fem bønder som får det
// (/foresporsel i butikken). Ingen konto trengs. Svarene fra trinn 1 står som hun ga dem, med verdiene fra
// felles.ts. Bøndene svarer kunden på e-post, og hver bonde ser forespørselen i innboksen sin (/admin/foresporsler).
const Foresporsel = model.define("foresporsel", {
  id: model.id({ prefix: "fsp" }).primaryKey(),
  anledning: model.enum([...ANLEDNINGER]),
  // «2027-06-14». Tom når hun ikke har valgt dato, eller er fleksibel.
  dato: model.text().nullable(),
  fleksibel: model.boolean().default(false),
  // Det hun skrev under «Hvor?», og stedet det ble slått opp til («Stavanger»), når det ble funnet.
  sted: model.text(),
  sted_navn: model.text().nullable(),
  levering: model.array().default([]),
  avstand: model.number().default(50),
  produkter: model.array().default([]),
  farger: model.array().default([]),
  // Slektene i plantebiblioteket, med adressen deres, eller «overrask».
  blomster: model.array().default([]),
  budsjett: model.enum([...BUDSJETTER]).nullable(),
  tekst: model.text().nullable(),
  usproytet: model.boolean().default(false),
  navn: model.text(),
  epost: model.text(),
  telefon: model.text().nullable(),
  nyhetsbrev: model.boolean().default(false),
  // Landet og språket i butikken hun sendte fra (docs/norden.md). Kvitteringen og svarene fra oss går på språket.
  land: model.text().default("NO"),
  sprak: model.text().default("nb"),
  mottakere: model.hasMany(() => ForesporselMottaker, { mappedBy: "foresporsel" }),
})

export default Foresporsel
