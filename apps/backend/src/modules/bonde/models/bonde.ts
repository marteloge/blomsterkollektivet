import { model } from "@medusajs/framework/utils"
import { POSTVALG, SPROYTING } from "../../foresporsel/models/felles"

// En bonde søker om å være med, og administrator godkjenner. Bare godkjente bønder kan ha dropp.
export const BONDESTATUSER = ["soknad", "godkjent", "avvist"] as const

// BONDE: den som selger. Et dropp står under bondens eget navn, og kunden handler av bonden, ikke av kollektivet.
// Lageret bonden sender fra, er et lagersted i Medusa som er lenket hit (src/links/bonde-lagersted.ts).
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
  // Foretaket er registrert i Merverdiavgiftsregisteret. Bare da står merverdiavgiften og «MVA» etter
  // organisasjonsnummeret på kvitteringen (docs/epost.md). Prisene endres ikke.
  mva_registrert: model.boolean().default(false),
  adresse: model.text().nullable(),
  postnummer: model.text().nullable(),
  poststed: model.text().nullable(),
  // Landet bonden driver i (ISO 3166, «NO», «SE», «DK») og språket hun skriver på (ISO 639, «nb», «sv», «da»).
  // Det avgjør hvilke regler og hvilken språkversjon som gjelder for henne (docs/norden.md).
  land: model.text().default("NO"),
  sprak: model.text().default("nb"),
  status: model.enum([...BONDESTATUSER]).default("soknad"),
  // Tilbudene som er slått på på siden hennes («plugger», «kurs», se TILBUDSTYPER i src/workflows/bondeside/skjema.ts).
  // Avledet av bondeside.tilbud og skrevet sammen med den, så bøndene kan filtreres på tilbud uten å lese JSON-en.
  // Standardsiden har bare pluggplanter på.
  tilbudstyper: model.array().default(["plugger"]),
  // FORESPØRSLER (/foresporsel): hva hun tar av oppdrag, så kundene finner riktige bønder. Verdiene står i
  // src/modules/foresporsel/models/felles.ts. Fargene hun dyrker, kommer fra sortene på siden hennes, og svartiden fra
  // «Ta kontakt» (bondeside.kontakt.svartid). Hvor hun er, kommer fra postnummeret (modulen kart).
  // foresporsler: om hun vil ha forespørsler i det hele tatt. Av, er hun ikke med i listen.
  foresporsler: model.boolean().default(true),
  anledninger: model.array().default([]),
  produkter: model.array().default([]),
  // Om kunden kan hente hos henne, hvor langt hun kjører ut (0: leverer ikke), og om hun sender med posten.
  henting: model.boolean().default(true),
  leveringsradius_km: model.number().default(0),
  sender_med_posten: model.enum([...POSTVALG]).default("plugger"),
  // Om hun sprøyter. Tom til hun har svart.
  sproyter: model.enum([...SPROYTING]).nullable(),
  // BETALING: bondens egen konto hos Stripe (Connect, «acct_…»). Kunden betaler rett til den, og vi trekker andelen
  // vår. Tom til hun har trykket «Koble til» (src/workflows/betaling). De tre neste er Stripes svar, lagret her så
  // kassen slipper å spørre Stripe: om kontoen kan ta imot kort, om den kan få utbetalt, og hva Stripe mangler.
  stripe_konto: model.text().nullable(),
  betaling_klar: model.boolean().default(false),
  utbetaling_klar: model.boolean().default(false),
  stripe_krav: model.json().nullable(),
})

export default Bonde
