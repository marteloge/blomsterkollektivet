import { model } from "@medusajs/framework/utils"
import Droppvare from "./droppvare"
import { DROPPSTATUSER } from "./felles"
import Hentested from "./hentested"
import Medbonde from "./medbonde"
import Rabattkode from "./rabattkode"
import Rabattrinn from "./rabattrinn"

// DROPP: et parti planter fra én bonde, med én sendetid. Kunden forhåndsbestiller, og alt i droppet sendes samlet.
// Bonden er lenket hit (src/links/bonde-dropp.ts). Kundens brett er en handlekurv som er lenket til droppet.
const Dropp = model
  .define("dropp", {
    id: model.id({ prefix: "dropp" }).primaryKey(),
    // Adressen: /bonde/<bonde>/dropp/scoop, og snarveien /d/scoop. Ledig i hele butikken, og endres aldri.
    handle: model.text().unique(),
    navn: model.text(),
    ingress: model.text(),
    // Bildet i toppen av droppsiden velger bonden selv. Fokus er object-position. Speilet snur det, så motivet står til høyre for teksten.
    toppbilde: model.text().nullable(),
    toppbilde_fokus: model.text().nullable(),
    toppbilde_speilet: model.boolean().default(false),
    toppbilde_ki_generert: model.boolean().default(false),
    // Fargen bak teksten på kortet i «Alle dropp», #RRGGBB, regnet ut av bildet når det settes (src/lib/kortfarge.ts).
    // Tom når bildet ikke kunne leses. Da bruker butikken en farge fra droppets egne farger.
    toppbilde_farge: model.text().nullable(),
    status: model.enum([...DROPPSTATUSER]).default("planlagt"),
    apner_at: model.dateTime().nullable(),
    // Når droppet sist gikk fra stengt til åpent (sett-droppstatus og jobben som åpner på apner_at). Nattjobben for
    // varslene ser bare på dropp som er åpnet nylig. Tomt for dropp som var åpne før feltet fantes.
    apnet_at: model.dateTime().nullable(),
    // Bestillingsfristen. Fram til den kan kunden avbestille gratis. Brettene låses når bonden starter pakkingen.
    frist_at: model.dateTime().nullable(),
    // «Lukker for pakking»: siste tidspunkt det går an å bestille. Mellom fristen og dette er det sluttsalg, og det
    // som er igjen selges bindende (src/lib/fase.ts). Tomt betyr at droppet stenger på fristen. Krever frist_at, og
    // er aldri før den (src/workflows/dropp/skjema.ts).
    stenger_at: model.dateTime().nullable(),
    // Når de som har bestilt, fikk e-posten om at droppet snart stenger (src/workflows/ordre/kjopervarsel.ts).
    // Den sendes én gang per dropp.
    kjopere_varslet_at: model.dateTime().nullable(),
    // Når det sendes, med ord: «April 2027».
    sendes: model.text(),
    // Hvor mange plugger av samme sort som selges sammen. For Scoop er det tre.
    enhet: model.number().default(1),
    // Frakt per bestilling, i kroner. Blir en fraktmåte i Medusa når kassen bygges.
    frakt: model.bigNumber(),
    tagger: model.array().default([]),
    levering: model.array().default([]),
    varer: model.hasMany(() => Droppvare, { mappedBy: "dropp" }),
    rabattrinn: model.hasMany(() => Rabattrinn, { mappedBy: "dropp" }),
    // Rabattkodene bonden har laget for sluttsalget. Høyst én er ikke stoppet (models/rabattkode.ts).
    rabattkoder: model.hasMany(() => Rabattkode, { mappedBy: "dropp" }),
    // Bønder som selger sammen med eieren av droppet (models/medbonde.ts).
    medbonder: model.hasMany(() => Medbonde, { mappedBy: "dropp" }),
    // Stedene kunden kan hente hos i stedet for å få det sendt (models/hentested.ts).
    hentesteder: model.hasMany(() => Hentested, { mappedBy: "dropp" }),
  })
  .cascades({ delete: ["varer", "rabattrinn", "rabattkoder", "medbonder", "hentesteder"] })

export default Dropp
