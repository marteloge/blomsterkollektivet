import { model } from "@medusajs/framework/utils"

// Det som kommer i admin og bonden kan si at hun vil ha («Mer du kan tilby» på /admin/siden). Id-ene er de samme som
// KOMMENDE i apps/storefront/src/modules/bk/siden/kommer.tsx.
export const ONSKEFUNKSJONER = ["selvplukk", "kurs", "aapen_hage", "buketter", "butikker"] as const

// ØNSKE: en bonde vil ha en funksjon som ikke finnes ennå. Administrator teller dem, så det bøndene vil ha mest,
// lages først. Når ønsket ble lagt inn, er created_at.
const Onske = model
  .define("onske", {
    id: model.id({ prefix: "onske" }).primaryKey(),
    bonde_id: model.text(),
    funksjon: model.enum([...ONSKEFUNKSJONER]),
  })
  .indexes([{ on: ["bonde_id", "funksjon"], unique: true, where: "deleted_at IS NULL" }])

export default Onske
