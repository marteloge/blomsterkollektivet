import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { harTilgang, lesAbonnement } from "../../../../lib/niva"
import { lesTilkoblinger, mcpAdresse } from "../../../../lib/oauth"

// GET /store/bonde/tilkoblinger
// /admin/ki: KI-tjenestene som er koblet til kontoen, adressen til MCP-tjenesten hun limer inn i Claude eller
// ChatGPT, og om nivået gir MCP. Tilkoblingene vises også uten Premium, så hun kan trekke dem tilbake.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const [tilkoblinger, abonnement] = await Promise.all([
    lesTilkoblinger(req.scope, bonde.id),
    lesAbonnement(req.scope, bonde.id),
  ])
  res.json({ tilkoblinger, adresse: mcpAdresse(), premium: harTilgang(abonnement, "mcp") })
}
