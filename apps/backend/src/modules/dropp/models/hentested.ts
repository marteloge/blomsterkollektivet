import { model } from "@medusajs/framework/utils"
import Dropp from "./dropp"

// HENTESTED: et sted kunden kan hente bestillingen sin i stedet for å få den sendt («Hent selv», docs/kasse.md).
// Hovedbonden og hver medbonde kan ha ett i droppet. Alt pakkes hos hovedbonden, og det som skal hentes hos en
// medbonde, tar hun med seg dit. bonde_id er bonden som har stedet, og det er hun som får se navn og telefon på dem som
// henter hos henne (src/lib/hentested.ts).
//
// Navnet er bondens merke da stedet ble laget. Adressen er det kunden får i kassen, på kvitteringen og i e-postene, og
// den står som leveringsadresse på bestillingen. Når noen har valgt stedet, kan bare merknaden endres, og stedet kan
// ikke slås av (src/workflows/dropp/hentested.ts). Et sted som er slått av, står igjen med aktiv false, så
// bestillingene som peker hit, fortsatt finner det.
const Hentested = model
  .define("hentested", {
    id: model.id({ prefix: "hsted" }).primaryKey(),
    bonde_id: model.text(),
    navn: model.text(),
    adresse: model.text(),
    postnummer: model.text(),
    poststed: model.text(),
    // Valgfri, kort: «Slik finner du fram». Kunden får den på kvitteringen og når det kan hentes.
    merknad: model.text().nullable(),
    aktiv: model.boolean().default(true),
    dropp: model.belongsTo(() => Dropp, { mappedBy: "hentesteder" }),
  })
  .indexes([
    { on: ["dropp_id", "bonde_id"], unique: true, where: "deleted_at IS NULL" },
    // Stedene en bonde har, også i andres dropp.
    { on: ["bonde_id"], where: "deleted_at IS NULL" },
  ])

export default Hentested
