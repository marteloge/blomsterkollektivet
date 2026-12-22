import { AuthContext, MedusaResponse, MedusaStoreRequest } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import { lesBrettgrunnlag, tilBrett } from "../../../../../lib/brett"
import { tilleggSkjema } from "../../../../../workflows/kasse/skjema"
import { gjorTilTilleggWorkflow } from "../../../../../workflows/kasse/tillegg"

// POST /store/bestilling/:id/tillegg   { nokkel?, brett_id? }
// Kunden vil legge til på bestillingen sin i et åpent dropp, uten ny frakt (src/lib/tillegg.ts). Svaret er brettet
// hun fyller: et nytt, eller det hun alt hadde i droppet, gjort til et tillegg. :id kan være bestillingen eller et
// tidligere tillegg til den. Uten tilgang er svaret det samme som når bestillingen ikke finnes.
export async function POST(
  req: MedusaStoreRequest<z.infer<typeof tilleggSkjema>> & { auth_context?: AuthContext },
  res: MedusaResponse
) {
  const { result } = await gjorTilTilleggWorkflow(req.scope).run({
    input: {
      order_id: req.params.id,
      kunde_id: req.auth_context?.actor_id || undefined,
      nokkel: req.validatedBody.nokkel,
      brett_id: req.validatedBody.brett_id,
      salgskanal_id: req.publishable_key_context.sales_channel_ids[0],
      locale: req.locale,
    },
  })
  res.status(201).json({
    dropp: result.dropp,
    bestilling: { nummer: result.nummer },
    brett: tilBrett((await lesBrettgrunnlag(req.scope, result.brett_id))!),
  })
}
