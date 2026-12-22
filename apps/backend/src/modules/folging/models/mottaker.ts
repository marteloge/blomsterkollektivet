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
    // Avmeldingen med nøkkelen skjer bare første gang. Lenken åpnes ofte flere ganger, og e-postprogram kan hente
    // den på forhånd. Et nytt kall skal ikke oppheve det hun valgte etterpå (etter_valg, siste valg på siden).
    avmeldt_at: model.dateTime().nullable(),
    etter_valg: model.text().nullable(),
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
