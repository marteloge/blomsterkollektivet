// Butikken selger i Norge, i norske kroner. Prisene som legges inn, er det kunden betaler, med merverdiavgift.
export const VALUTA = "nok"
export const LAND = "no"
export const REGION = "Norge"

// Der opplastede bilder får adressen sin. Lokalt lagrer Medusa filene selv og viser dem herfra.
// Med et fillager i drift må FILADRESSE settes til adressen filene får der.
export const FILADRESSE = process.env.FILADRESSE || "http://localhost:9000/static/"
