import { AuthContext, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { Kvitteringinn } from "../../../../../workflows/samtale/skjema"
import { startSamtaleWorkflow } from "../../../../../workflows/samtale/start"

// POST /store/bestilling/:id/samtale   { nokkel? }
// «Skriv til bonden» fra kvitteringen. Samme bevis som GET /store/bestilling/:id: kontoen som bestilte, eller nøkkelen
// fra lenken i e-posten. Uten det er svaret det samme som når ordren ikke finnes. Svaret er nøkkelen til samtalen.
export async function POST(req: MedusaRequest<Kvitteringinn> & { auth_context?: AuthContext }, res: MedusaResponse) {
  const { result } = await startSamtaleWorkflow(req.scope).run({
    input: {
      type: "ordre",
      kontekst_id: req.params.id,
      tilgang: { kvittering: req.validatedBody.nokkel ?? null, customer_id: req.auth_context?.actor_id || null },
    },
  })
  res.json({ nokkel: result.nokkel })
}
