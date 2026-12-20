import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { DROPP_MODULE } from "../../../modules/dropp"
import type DroppService from "../../../modules/dropp/service"

// Listen hentes i ett stykke til siden, og CSV-en lages i nettleseren. Taket holder svaret lite nok til det.
const MAKS = 5000

// GET /admin/pameldinger
// Alle som har meldt seg på nyhetsbrevet, nyeste først. Antallene gjelder hele listen, også over taket.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const droppene: DroppService = req.scope.resolve(DROPP_MODULE)
  const [[pameldinger, alle], [, jobb], [, hobby], [, ukjent]] = await Promise.all([
    droppene.listAndCountVarsels(
      {},
      { select: ["id", "epost", "hvem", "onske", "created_at"], order: { created_at: "DESC" }, take: MAKS }
    ),
    droppene.listAndCountVarsels({ hvem: "jobb" }, { select: ["id"], take: 1 }),
    droppene.listAndCountVarsels({ hvem: "hobby" }, { select: ["id"], take: 1 }),
    droppene.listAndCountVarsels({ hvem: null }, { select: ["id"], take: 1 }),
  ])
  res.json({ pameldinger, antall: { alle, jobb, hobby, ukjent } })
}
