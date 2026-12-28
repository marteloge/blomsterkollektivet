import { model } from "@medusajs/framework/utils"
import Abonnent from "./abonnent"
import { MOTTAKERSTATUSER } from "./felles"
import Utsending from "./utsending"

// MOTTAKER: én abonnent i én utsending. Unik på de to, så hun får én e-post per hendelse, selv om hun følger både
// bonden og planten. grunn er følgingene som traff, og folging_id den e-posten handler om (den avmeldingslenken
// melder av). nokkel er tilfeldig og lagret her, så avmeldingslenken virker for alltid (/varsler/av/<nokkel>).
const Mottaker = model
  .define("mottaker", {
    id: model.id({ prefix: "mott" }).primaryKey(),
    grunn: model.json(),
    folging_id: model.text().nullable(),
    // Bonden e-posten gjelder, for grensen på én e-post om dagen per bonde. Tom for velkomsten, som ikke teller.
    bonde_id: model.text().nullable(),
    status: model.enum([...MOTTAKERSTATUSER]).default("venter"),
    planlagt_at: model.dateTime(),
    sendt_at: model.dateTime().nullable(),
    // Id-en fra Resend, og forsøkene som har feilet.
    resend_id: model.text().nullable(),
    forsok: model.number().default(0),
    // Hvorfor den ble hoppet over, eller siste feil.
    merknad: model.text().nullable(),
    // Avmeldingssiden (src/workflows/folging/avmelding.ts). etter_valg er det hun valgte sist med nøkkelen, og
    // avmeldt_at når nøkkelen sist meldte henne av (full avmelding eller alt). for_valg er feltene lenken har endret,
    // med verdien før og verdien den satte, så «Angre» bare setter tilbake det lenken gjorde, også når lenken åpnes
    // på nytt.
    avmeldt_at: model.dateTime().nullable(),
    etter_valg: model.text().nullable(),
    for_valg: model.json().nullable(),
    nokkel: model.text().unique(),
    utsending: model.belongsTo(() => Utsending, { mappedBy: "mottakere" }),
    abonnent: model.belongsTo(() => Abonnent, { mappedBy: "mottakere" }),
  })
  .indexes([
    { on: ["utsending_id", "abonnent_id"], unique: true, where: "deleted_at IS NULL" },
    { on: ["status", "planlagt_at"], where: "deleted_at IS NULL" },
    { on: ["abonnent_id", "bonde_id", "sendt_at"], where: "deleted_at IS NULL" },
  ])

export default Mottaker
