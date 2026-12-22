import { model } from "@medusajs/framework/utils"
import { SOKNADSSTATUSER } from "./felles"

// DROPPSØKNAD: veien fram til et dropp. Bonden søker, administrator godkjenner, bonden setter opp droppet som et
// utkast, og administrator legger det ut. Først da lages selve droppet, med produkter og lager.
// Bonden er lenket hit (src/links/bonde-droppsoknad.ts).
const Droppsoknad = model.define("droppsoknad", {
  id: model.id({ prefix: "dsok" }).primaryKey(),
  // Det bonden skrev da hun søkte: hva droppet heter, hva det skal inneholde og når det sendes.
  navn: model.text(),
  innhold: model.text(),
  sendes: model.text(),
  // Sortene hun vil ha med, som «art/sort» i plantebiblioteket, og omtrent hvor mange plugger hun har av hver.
  // Utkastet starter med dem når søknaden er godkjent.
  sorter: model.json().nullable(),
  // Planen hennes med egne ord: hva pluggene skal koste, hvordan hun sender, og hvordan hun pakker for sending.
  // Det er dette administrator trenger for å svare på søknaden (Marte 2026-12-20).
  prising: model.text().nullable(),
  sending: model.text().nullable(),
  pakking: model.text().nullable(),
  status: model.enum([...SOKNADSSTATUSER]).default("soknad"),
  // Beskjed fra administrator til bonden, når søknaden avvises, skal rettes, eller utkastet sendes tilbake.
  // Når bonden har rettet søknaden, står beskjeden igjen, så administrator ser hva hun ba om.
  merknad: model.text().nullable(),
  // Når bonden sist rettet og sendte søknaden på nytt, og søknaden slik den var før det: navn, sendes, sorter,
  // prising, sending, pakking og innhold. Administrator ser hva som er endret.
  rettet_at: model.dateTime().nullable(),
  forrige: model.json().nullable(),
  // Oppsettet bonden redigerer (utkastSkjema i src/workflows/dropp/skjema.ts). Tomt til søknaden er godkjent.
  utkast: model.json().nullable(),
  // Den som har nøkkelen, kan se forhåndsvisningen uten å logge inn. Slik ser administrator det kundene vil se.
  nokkel: model.text(),
  // Adressen til droppet, når det er lagt ut.
  dropp_handle: model.text().nullable(),
})

export default Droppsoknad
