import { AuthContext, MedusaResponse, MedusaStoreRequest } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { droppvarselSkjema } from "../../../../../workflows/kasse/skjema"
import { settDroppvarselWorkflow } from "../../../../../workflows/ordre/kjopervarsel"

// POST /store/bestilling/:id/varsel   { nokkel?, pa }
// Kunden slår av eller på e-posten om droppet hun har bestilt i: at det er kommet mer, og at det snart stenger.
// Kontoen som bestilte, eller nøkkelen fra e-posten, som for kvitteringen. Uten tilgang er svaret det samme som
// når bestillingen ikke finnes.
export async function POST(
  req: MedusaStoreRequest<z.infer<typeof droppvarselSkjema>> & { auth_context?: AuthContext },
  res: MedusaResponse
) {
  const { result } = await settDroppvarselWorkflow(req.scope).run({
    input: {
      order_id: req.params.id,
      kunde_id: req.auth_context?.actor_id || undefined,
      nokkel: req.validatedBody.nokkel,
      pa: req.validatedBody.pa,
    },
  })
  res.json({ droppvarsel: result.pa })
}
