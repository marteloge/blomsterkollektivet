import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { lagNokkel, lesNokler, lesVentende } from "../../../../lib/bondeapi"
import { harTilgang, lesAbonnement } from "../../../../lib/niva"
import { TILGANGER } from "../../../../modules/bondeapi/models/felles"
import { lagApiNokkelWorkflow, MAKS_NOKLER, type NyNokkel } from "../../../../workflows/bondeapi/nokler"

// GET /store/bonde/api-nokler
// Bakrommet (/admin/api): nøklene, hendelsene som venter på at hun bekrefter e-posten, og om nivået gir API-et.
// Nøklene vises også uten Premium, så hun ser hva som har sluttet å virke og kan trekke dem tilbake.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const [nokler, venter, abonnement] = await Promise.all([
    lesNokler(req.scope, bonde.id),
    lesVentende(req.scope, bonde.id),
    lesAbonnement(req.scope, bonde.id),
  ])
  res.json({ nokler, venter, api: harTilgang(abonnement, "api"), tilganger: TILGANGER, maks: MAKS_NOKLER })
}

// POST /store/bonde/api-nokler   { navn, tilganger }
// Lager en nøkkel. Svaret har hele nøkkelen. Den vises bare denne ene gangen, og lagres aldri.
export async function POST(req: AuthenticatedMedusaRequest<NyNokkel>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { nokkel, prefiks, hash } = lagNokkel()
  const { result: id } = await lagApiNokkelWorkflow(req.scope).run({
    input: { ...req.validatedBody, bonde_id: bonde.id, kunde_id: req.auth_context.actor_id, prefiks, hash },
  })
  const nokler = await lesNokler(req.scope, bonde.id)
  res.status(201).json({ nokkel, api_nokkel: nokler.find((n) => n.id === id), nokler })
}
