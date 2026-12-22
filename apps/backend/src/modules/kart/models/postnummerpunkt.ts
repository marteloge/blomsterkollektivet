import { model } from "@medusajs/framework/utils"

// POSTNUMMERPUNKT: ett punkt per postnummer i Norge, Sverige og Danmark (docs/kart.md, «Fra postnummer til punkt»).
// Norge er et punkt på Kartverkets postnummerområde, Sverige og Danmark er punktet fra GeoNames. Brukes til nålen
// til bonden og til «Nær meg». Lastes på nytt hver måned (src/jobs/last-postnumre.ts).
const Postnummerpunkt = model
  .define("postnummerpunkt", {
    id: model.id({ prefix: "pnr" }).primaryKey(),
    // «NO», «SE» eller «DK».
    land: model.text(),
    // Bare sifrene: «4014», «11122».
    postnummer: model.text(),
    // Stedet slik kilden skriver det («STAVANGER», «Stockholm»).
    poststed: model.text().nullable(),
    // Kommunenummeret i Norge («1103»). Trengs når postnummeret har så få adresser at nålen settes i kommunen.
    kommune: model.text().nullable(),
    lat: model.float(),
    lon: model.float(),
    // «kartverket» eller «geonames».
    kilde: model.text(),
    // Når punktet sist ble endret av kilden. En lasting som ikke endrer noe, rører ikke raden.
    oppdatert: model.dateTime(),
    // Antallet adresser i Kartverkets adresseregister, hentet første gang en bonde har postnummeret. Under 50 settes
    // nålen midt i kommunen, så midten av området ikke peker ut et hus. Null til det er hentet, og når punktet endres.
    adresser: model.number().nullable(),
  })
  .indexes([{ on: ["land", "postnummer"], unique: true, where: "deleted_at IS NULL" }])

export default Postnummerpunkt
