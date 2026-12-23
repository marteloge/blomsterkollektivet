import { model } from "@medusajs/framework/utils"
import Dropp from "./dropp"
import { RABATTKODE_HVEM } from "./felles"

// RABATTKODE: koden bonden sender ut for å bli kvitt det som er igjen i sluttsalget («SCOOP20»).
// Koden er en kampanje i Medusa med samme kode, som rabattrinnene, og gjelder de samme sortene som mengderabatten.
// Den virker bare i sluttsalget, etter bestillingsfristen, og kommer på toppen av mengderabatten.
//   hvem: alle      alle brett i sluttsalget. E-posten går til kjøperne og følgerne
//         kjopere   bare et tillegg til en betalt bestilling i droppet som ble lagt inn før koden ble laget. E-posten
//                   går bare til kjøperne
// Et dropp har høyst én kode som ikke er stoppet. En stoppet kode står igjen, så ordrene som brukte den, finner den.
const Rabattkode = model
  .define("rabattkode", {
    id: model.id({ prefix: "rkode" }).primaryKey(),
    // Store bokstaver og tall, 4 til 20 tegn. Unik i hele butikken, også når den er stoppet.
    kode: model.text().unique(),
    // Hele prosent, 5 til 70.
    prosent: model.number(),
    hvem: model.enum([...RABATTKODE_HVEM]).default("alle"),
    stoppet_at: model.dateTime().nullable(),
    // E-posten med koden (src/workflows/dropp/send-rabattkode.ts): når den ble sendt til kjøperne og til følgerne, og
    // til hvor mange. Hver gruppe får samme kode bare én gang. Tom: ikke sendt.
    sendt_kjopere_at: model.dateTime().nullable(),
    sendt_kjopere: model.number().nullable(),
    sendt_folgere_at: model.dateTime().nullable(),
    sendt_folgere: model.number().nullable(),
    dropp: model.belongsTo(() => Dropp, { mappedBy: "rabattkoder" }),
  })
  .indexes([{ on: ["dropp_id"], unique: true, where: "stoppet_at IS NULL AND deleted_at IS NULL" }])

export default Rabattkode
