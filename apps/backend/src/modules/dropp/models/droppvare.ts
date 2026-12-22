import { model } from "@medusajs/framework/utils"
import Dropp from "./dropp"
import Droppandel from "./droppandel"
import { VARETYPER } from "./felles"
import Pakkeinnhold from "./pakkeinnhold"

// DROPPVARE: en sort eller en ferdig pakke som er med i et dropp. Selve varen er et produkt i Medusa, med pris og lager,
// og er lenket hit (src/links/droppvare-produkt.ts). En sort er i tillegg lenket til plantebiblioteket.
// Her står det som gjelder varen i dette droppet.
const Droppvare = model
  .define("droppvare", {
    id: model.id({ prefix: "dvare" }).primaryKey(),
    type: model.enum([...VARETYPER]),
    rekkefolge: model.number().default(0),
    // Rabatten regnes av pluggene kunden velger selv. Bonden kan ta en sort ut. Pakker er aldri med.
    med_i_rabatt: model.boolean().default(true),
    dropp: model.belongsTo(() => Dropp, { mappedBy: "varer" }),
    // For en pakke: hva den inneholder. For en sort: hvilke pakker den ligger i.
    innhold: model.hasMany(() => Pakkeinnhold, { mappedBy: "pakke" }),
    i_pakker: model.hasMany(() => Pakkeinnhold, { mappedBy: "vare" }),
    // For en sort: hvor mange plugger hver medbonde har av den (models/droppandel.ts).
    andeler: model.hasMany(() => Droppandel, { mappedBy: "vare" }),
  })
  .cascades({ delete: ["innhold", "i_pakker", "andeler"] })

export default Droppvare
