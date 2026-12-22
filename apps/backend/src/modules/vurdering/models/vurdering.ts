import { model } from "@medusajs/framework/utils"
import { GJELDER, KILDER, STATUSER, SYN, VURDERINGSSPRAK } from "./felles"

// VURDERINGEN av én ting fra ett kjøp: bonden, en sort, et kurs eller en hendelse (docs/vurderinger.md).
// syn sier hvem som ser det. «side» og «begge» er en omtale (tekst_offentlig), «bonde» og «begge» har en
// tilbakemelding bare bonden ser (tekst_privat). Stjernene og bildene følger omtalen. Er den bare til bonden, er
// bildene det også. Bonden kan ikke skjule eller slette en omtale. Bare Marte kan fjerne den (status «fjernet»,
// med grunnen). Kjøpet står ved omtalen (kildenavn), og navnet er fornavn og sted (visningsnavn).
const Vurdering = model
  .define("vurdering", {
    id: model.id({ prefix: "vurd" }).primaryKey(),
    invitasjon_id: model.text(),
    bonde_id: model.text(),
    kilde_type: model.enum([...KILDER]),
    kilde_id: model.text(),
    kildenavn: model.text(),
    kildemaned: model.text().nullable(),
    gjelder_type: model.enum([...GJELDER]),
    gjelder_id: model.text(),
    // Navnet slik det var da hun skrev. Siden viser navnet fra biblioteket når sorten fortsatt finnes.
    gjelder_navn: model.text(),
    // Bare for bonden: hva det gjaldt, verdier fra ASPEKTER.
    aspekter: model.array().default([]),
    stjerner: model.number(),
    syn: model.enum([...SYN]),
    tekst_offentlig: model.text().nullable(),
    // Bare bonden og vi ser den. Slettes etter to år (src/workflows/vurdering/send-invitasjoner.ts).
    tekst_privat: model.text().nullable(),
    bilder: model.array().default([]),
    visningsnavn: model.text(),
    sprak: model.enum([...VURDERINGSSPRAK]).default("nb"),
    status: model.enum([...STATUSER]).default("synlig"),
    fjernet_grunn: model.text().nullable(),
    fjernet_at: model.dateTime().nullable(),
    // Når hun sist endret den (innen 14 dager etter at hun sendte).
    endret_at: model.dateTime().nullable(),
    // Når bonden så tilbakemeldingen i innboksen. «Ny» til da.
    lest_at: model.dateTime().nullable(),
  })
  .indexes([
    { on: ["invitasjon_id", "gjelder_type", "gjelder_id"], unique: true, where: "deleted_at IS NULL" },
    { on: ["bonde_id", "status"] },
    { on: ["gjelder_type", "gjelder_id", "status"] },
  ])

export default Vurdering
