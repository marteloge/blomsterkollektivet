// Butikken selger i Norge, i norske kroner. Prisene som legges inn, er det kunden betaler, med merverdiavgift.
export const VALUTA = "nok"
export const LAND = "no"
export const REGION = "Norge"

// Der opplastede bilder får adressen sin. Lokalt lagrer Medusa filene selv og viser dem herfra.
// Med et fillager i drift må FILADRESSE settes til adressen filene får der.
export const FILADRESSE = process.env.FILADRESSE || "http://localhost:9000/static/"

// Adressen til butikken, uten skråstrek til slutt. Leses når den trengs, ikke når filen lastes, så miljøet alltid er
// satt. Står her og ikke i oauth.ts, fordi bilder.ts trenger den og oauth.ts henter inn halve backenden.
export const butikkadresse = () => (process.env.STOREFRONT_URL || "http://localhost:8000").replace(/\/+$/, "")
