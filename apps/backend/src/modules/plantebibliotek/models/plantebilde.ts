import { model } from "@medusajs/framework/utils"
import { BILDEROLLER, RETTIGHETER, STATUSER } from "./felles"
import Planteart from "./planteart"
import Plantesort from "./plantesort"

// BILDE i biblioteket. Hører til en sort, eller til en art når det viser noe som er likt for alle sortene.
// Bildene er felles (Marte 2026-12-18): den som legger inn et bilde, bidrar til biblioteket, og andre bønder kan
// velge det til sitt dropp. Det gjelder bare visning på Blomsterkollektivet, ikke andre kanaler, og bildet
// krediteres. Hvem som la det inn, kobles til bonden når den modellen er på plass.
const Plantebilde = model
  .define("plantebilde", {
    id: model.id({ prefix: "pbil" }).primaryKey(),
    url: model.text(),
    rolle: model.enum([...BILDEROLLER]),
    alt: model.text().nullable(),
    // Navnet som vises ved bildet: fotografen eller firmaet.
    kreditering: model.text().nullable(),
    // Hvor bildet kommer fra, eller hvor tillatelsen står.
    kilde: model.text().nullable(),
    rettighet: model.enum([...RETTIGHETER]).default("uavklart"),
    // Laget med et KI-verktøy, altså ikke et fotografi av en ekte plante. Må merkes, og vises ved bildet.
    ki_generert: model.boolean().default(false),
    // Blomsten er skåret fri fra bakgrunnen (gjennomsiktig rundt), så den kan stå på sortens farge. Tom: ukjent,
    // for eksempel fordi bildet ikke kunne leses. Regnes ut når bildet lagres (lib/plantebibliotek-frilagt.ts).
    frilagt: model.boolean().nullable(),
    rekkefolge: model.number().default(0),
    status: model.enum([...STATUSER]).default("godkjent"),
    sort: model.belongsTo(() => Plantesort, { mappedBy: "bilder" }).nullable(),
    art: model.belongsTo(() => Planteart, { mappedBy: "bilder" }).nullable(),
  })
  .checks([
    { name: "plantebilde_horer_til", expression: (k) => `${k.sort_id} IS NOT NULL OR ${k.art_id} IS NOT NULL` },
  ])

export default Plantebilde
