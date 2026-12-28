import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesOversikt } from "../../../../lib/plantebibliotek"

// GET /store/plantebibliotek/oversikt
// Alle sortene som vises i biblioteket, i ett svar, til oversikten /blomst. Butikken filtrerer i nettleseren.
// Hver sort har arten og slekten, serien, stilkbildet og portrettet, droppene den kan bestilles i nå, og bøndene som
// dyrker den uten et slikt dropp. Navnene kommer på språket i x-medusa-locale der de er oversatt.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json(await lesOversikt(req.scope, req.locale))
}
