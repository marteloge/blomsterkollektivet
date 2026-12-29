import { model } from "@medusajs/framework/utils"
import Dropp from "./dropp"
import { VARETYPER } from "./felles"
import Pakkeinnhold from "./pakkeinnhold"

// DROPPVARE: en sort eller en ferdig pakke som er med i et dropp. Selve varen er et produkt i Medusa, med pris og lager,
// og er lenket hit (src/links/droppvare-produkt.ts). En sort er i tillegg lenket til plantebiblioteket.
// Her står det som gjelder varen i dette droppet.
//
// HVEM EIER PLUGGENE. Et dropp kan ha flere bønder (models/medbonde.ts), og hver sort har én eier, eller er felles:
//   eier_id satt:  en medbonde i droppet la inn sorten, og pluggene er hennes. Hun får hele salget av den.
//   felles:        hovedbonden og medbøndene har kjøpt inn pluggene sammen. Salget deles etter medbøndenes prosent.
//   ingen av dem:  hovedbondens egne plugger.
// Samme sort kan derfor stå flere ganger i et dropp, én gang per eier. Salget deles i src/lib/fordeling.ts.
const Droppvare = model
  .define("droppvare", {
    id: model.id({ prefix: "dvare" }).primaryKey(),
    type: model.enum([...VARETYPER]),
    rekkefolge: model.number().default(0),
    // Rabatten regnes av pluggene kunden velger selv. Bonden kan ta en sort ut. Pakker er aldri med.
    med_i_rabatt: model.boolean().default(true),
    // Medbonden som eier pluggene (bonde-id i bondemodulen). Tom: hovedbondens, eller felles.
    eier_id: model.text().nullable(),
    // Felles innkjøp. Bare for en sort uten eier.
    felles: model.boolean().default(false),
    // Størrelsen på pluggen med bondens ord: «104-brett», «5 cm potte». Vises på kortet i butikken.
    pluggstorrelse: model.text().nullable(),
    // Salgsenheten for en sort: hvor mange plugger av den som selges sammen. Tom: droppets (models/dropp.ts, enhet).
    // Scoop selges tre og tre, og en medbonde kan selge sine én og én i det samme droppet.
    enhet: model.number().nullable(),
    dropp: model.belongsTo(() => Dropp, { mappedBy: "varer" }),
    // For en pakke: hva den inneholder. For en sort: hvilke pakker den ligger i.
    innhold: model.hasMany(() => Pakkeinnhold, { mappedBy: "pakke" }),
    i_pakker: model.hasMany(() => Pakkeinnhold, { mappedBy: "vare" }),
  })
  .cascades({ delete: ["innhold", "i_pakker"] })

export default Droppvare
