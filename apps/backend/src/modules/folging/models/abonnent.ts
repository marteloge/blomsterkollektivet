import { model } from "@medusajs/framework/utils"
import { SPERREGRUNNER, SPRAKENE, TAKTER } from "./felles"
import Folging from "./folging"
import Mottaker from "./mottaker"
import Samtykke from "./samtykke"

// ABONNENT: en e-postadresse som følger noe. Raden slettes aldri, så en adresse som har meldt seg av eller er sperret,
// blir husket. Lenket til kundekontoen når adressen er den samme (src/links/abonnent-kunde.ts).
const Abonnent = model.define("abonnent", {
  id: model.id({ prefix: "abon" }).primaryKey(),
  // Alltid med små bokstaver.
  epost: model.text().unique(),
  // Fra nyhetsbrevet: jobb eller hobby, og ønskene hun skrev.
  hvem: model.enum(["jobb", "hobby"]).nullable(),
  onske: model.text().nullable(),
  takt: model.enum([...TAKTER]).default("straks"),
  // Språket butikken viste da hun fulgte noe første gang. E-postene skrives på det.
  sprak: model.enum([...SPRAKENE]).default("nb"),
  // «Stopp all e-post». Kvitteringer kommer uansett.
  stoppet_at: model.dateTime().nullable(),
  // Pause: ingen e-post før dette tidspunktet. Det som skjer i pausen, hoppes over.
  pause_til: model.dateTime().nullable(),
  // Sperret får aldri e-post igjen, også om noen skriver adressen inn på nytt. Bare hun selv kan åpne den igjen.
  sperret_at: model.dateTime().nullable(),
  sperregrunn: model.enum([...SPERREGRUNNER]).nullable(),
  // Lenken til innstillingene er signert med denne. En ny hemmelighet gjør at de gamle lenkene slutter å virke.
  hemmelighet: model.text(),
  folginger: model.hasMany(() => Folging, { mappedBy: "abonnent" }),
  samtykker: model.hasMany(() => Samtykke, { mappedBy: "abonnent" }),
  mottakere: model.hasMany(() => Mottaker, { mappedBy: "abonnent" }),
})

export default Abonnent
