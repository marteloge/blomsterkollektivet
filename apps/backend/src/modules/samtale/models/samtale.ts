import { model } from "@medusajs/framework/utils"
import { LUKKERE, MELDERE, SAMTALESPRAK, SAMTALESTATUSER, SAMTALETYPER } from "./felles"
import Melding from "./melding"

// SAMTALE mellom en bonde og en kunde (innboksen, docs/README.md). Én per ting den handler om: en bestilling, en
// mottaker av en forespørsel, en påmelding eller en vurdering. Kontaktskjemaet gir en ny hver gang.
// Kunden kommer inn med nokkel (lenken /samtale/<nokkel> i e-postene, uten konto, som pamelding.nokkel), eller på Min
// side når kunde_customer_id er satt. Den settes bare når kunden var innlogget da samtalen ble laget, aldri fordi
// e-postadressen er den samme.
// ulest_* teller meldingene fra den andre siden som ikke er lest. varslet_*_at er når mottakeren sist fikk e-post
// (høyst én per kvarter, src/workflows/samtale/varsle.ts). meldt_* er satt når bonden eller kunden har meldt den inn
// til oss. Bare da ser Marte samtalen. Slettes 13 måneder etter siste melding (src/jobs/rydd-samtaler.ts).
// sist_melding_at er null så lenge samtalen er tom (laget med «Skriv til» uten at noen har skrevet). Da står den ikke i
// listene og tellerne, men kan åpnes med id eller nøkkel. lukket_av er hvem som lukket den. Bare bonden kan åpne en
// samtale hun selv lukket.
const Samtale = model
  .define("samtale", {
    id: model.id({ prefix: "sam" }).primaryKey(),
    bonde_id: model.text(),
    type: model.enum([...SAMTALETYPER]),
    kontekst_id: model.text().nullable(),
    emne: model.text(),
    kunde_customer_id: model.text().nullable(),
    kunde_epost: model.text(),
    kunde_navn: model.text(),
    kunde_sprak: model.enum([...SAMTALESPRAK]).default("nb"),
    // Telefonen fra kontaktskjemaet. Bare bonden ser den.
    kunde_telefon: model.text().nullable(),
    nokkel: model.text().unique(),
    status: model.enum([...SAMTALESTATUSER]).default("apen"),
    lukket_av: model.enum([...LUKKERE]).nullable(),
    meldt_at: model.dateTime().nullable(),
    meldt_av: model.enum([...MELDERE]).nullable(),
    meldt_grunn: model.text().nullable(),
    sist_melding_at: model.dateTime().nullable(),
    ulest_bonde: model.number().default(0),
    ulest_kunde: model.number().default(0),
    varslet_bonde_at: model.dateTime().nullable(),
    varslet_kunde_at: model.dateTime().nullable(),
    meldinger: model.hasMany(() => Melding, { mappedBy: "samtale" }),
  })
  .cascades({ delete: ["meldinger"] })
  .indexes([
    { on: ["bonde_id", "type", "kontekst_id"], unique: true, where: "kontekst_id IS NOT NULL AND deleted_at IS NULL" },
    { on: ["bonde_id", "sist_melding_at"], where: "deleted_at IS NULL" },
    { on: ["kunde_customer_id"], where: "kunde_customer_id IS NOT NULL AND deleted_at IS NULL" },
    { on: ["meldt_at"], where: "meldt_at IS NOT NULL AND deleted_at IS NULL" },
    { on: ["sist_melding_at"] },
    { on: ["created_at"], where: "sist_melding_at IS NULL" },
  ])

export default Samtale
