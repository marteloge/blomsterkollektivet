import { model } from "@medusajs/framework/utils"
import { SORTSTATUSER } from "./felles"
import Planteart from "./planteart"
import Plantebilde from "./plantebilde"
import Planteserie from "./planteserie"

// SORT: det kunden velger, for eksempel 'Banana Scoop'. Fargen er en egenskap ved sorten.
// Sorten er oppslaget i biblioteket, ikke en vare. Pris, lager og eier ligger på produktet en bonde lager
// når hun legger sorten i et dropp, og produktet peker hit.
const Plantesort = model
  .define("plantesort", {
    id: model.id({ prefix: "psort" }).primaryKey(),
    // Adressen under slekten: «banana-scoop», altså /blomst/skabiosa/banana-scoop. Databasen holder den entydig
    // innenfor arten. At den også er entydig i slekten, kontrollerer arbeidsflytene (lib/plantebibliotek.ts).
    handle: model.text(),
    // Navnet uten serie, slik det står på kortet under serienavnet: «Banana».
    navn: model.text().searchable(),
    // Hele sortsnavnet: «Banana Scoop», «Focal Scoop White».
    fullt_navn: model.text().searchable(),
    andre_navn: model.array().default([]),
    // Fargen med ord, «lys gul». Fargegruppene er de grove fargene den hører til, verdier fra FARGEGRUPPER.
    // Fargen kan oversettes. Uten oversettelse viser butikken fargegruppene på de andre språkene (lib/navnevisning.ts).
    farge: model.text().translatable().nullable(),
    // Fargegruppene følger alltid nyansene (fargegrupperAv i felles.ts), så filteret og hovedfargen virker som før.
    fargegrupper: model.array().default([]),
    // Nyansene, nøkler fra NYANSER i felles.ts («aprikos», «lavendel»), i rekkefølge: den første er hovedfargen.
    // Ingen øvre grense. Tom bare for sorter fra før nyansene kom og som ennå ikke er fylt (scripts/fyll-nyanser.ts);
    // da viser API-et fargegruppene som nyanser (lib/nyanser.ts).
    nyanser: model.array().default([]),
    blomst_cm_min: model.number().nullable(),
    blomst_cm_max: model.number().nullable(),
    // Bare når sorten avviker fra arten. Ellers gjelder artens høyde.
    hoyde_cm_min: model.number().nullable(),
    hoyde_cm_max: model.number().nullable(),
    // Frie merkelapper: «fylt», «pollenfri», «tofarget», «duft».
    egenskaper: model.array().default([]),
    // Omtalen oversettes. Sortsnavnet er et handelsnavn og står likt på alle språk.
    omtale: model.text().translatable().nullable(),
    status: model.enum([...SORTSTATUSER]).default("foreslatt"),
    // Beskjed fra administrator til bonden som foreslo sorten, når forslaget avvises eller skal rettes.
    // Når bonden har rettet det, står beskjeden igjen, så administrator ser hva hun ba om.
    merknad: model.text().nullable(),
    // Når bonden sist rettet forslaget og sendte det på nytt, og forslaget slik det var før det (fakta om sorten,
    // om en ny art, og bildene). Administrator ser hva som er endret.
    rettet_at: model.dateTime().nullable(),
    forrige: model.json().nullable(),
    art: model.belongsTo(() => Planteart, { mappedBy: "sorter" }),
    serie: model.belongsTo(() => Planteserie, { mappedBy: "sorter" }).nullable(),
    bilder: model.hasMany(() => Plantebilde, { mappedBy: "sort" }),
  })
  .indexes([{ on: ["art_id", "handle"], unique: true, where: "deleted_at IS NULL" }])

export default Plantesort
