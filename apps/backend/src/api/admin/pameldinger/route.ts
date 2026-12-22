import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { folgingene } from "../../../workflows/folging/felles"

// Listen hentes i ett stykke til siden, og CSV-en lages i nettleseren. Taket holder svaret lite nok til det.
const MAKS = 5000

// GET /admin/pameldinger
// Alle som får nyhetsbrevet, nyeste først: følgingene av nyhetsbrevet i følge-modulen (src/modules/folging), med
// jobb eller hobby og ønskene fra abonnenten. id er følgingen. «alle» gjelder hele listen, de andre tallene det som vises.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const [folginger, alle] = await folgingene(req.scope).listAndCountFolgings(
    { mal_type: "nyhetsbrev", avsluttet_at: null },
    { relations: ["abonnent"], order: { created_at: "DESC" }, take: MAKS }
  )
  const pameldinger = folginger.map((f) => ({
    id: f.id,
    epost: f.abonnent.epost,
    hvem: f.abonnent.hvem,
    onske: f.abonnent.onske,
    created_at: f.created_at,
  }))
  const tell = (hvem: "jobb" | "hobby" | null) => pameldinger.filter((p) => p.hvem === hvem).length
  res.json({ pameldinger, antall: { alle, jobb: tell("jobb"), hobby: tell("hobby"), ukjent: tell(null) } })
}
