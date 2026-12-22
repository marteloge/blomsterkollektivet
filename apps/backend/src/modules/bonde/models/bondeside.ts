import { model } from "@medusajs/framework/utils"

// BONDENS SIDE: innholdet på /bonde/<bonde>, én rad per bonde. Formen på hver del står i
// apps/storefront/src/lib/bk/bondeside-typer.ts, og skjemaene i src/workflows/bondeside/skjema.ts holder den.
// Raden lages første gang bonden lagrer noe. Til da vises standardsiden, laget av profilen
// (standardside i src/lib/bonde.ts).
const Bondeside = model.define("bondeside", {
  id: model.id({ prefix: "bside" }).primaryKey(),
  bonde_id: model.text().unique(),
  // Rekkefølgen på delene og hvilke som er skjult. Lagres med en gang bonden endrer dem.
  deler: model.json(),
  utseende: model.json(),
  topp: model.json(),
  tilbud: model.json(),
  // Id-ene til sortene i plantebiblioteket, i den rekkefølgen bonden vil vise dem.
  blomstene: model.json(),
  sesongen: model.json(),
  om: model.json(),
  besok: model.json(),
  kontakt: model.json(),
  sporsmal: model.json(),
  // Det bonden holder på med og ikke har lagret. Brukes bare i forhåndsvisningen (?utkast=1).
  utkast: model.json().nullable(),
})

export default Bondeside
