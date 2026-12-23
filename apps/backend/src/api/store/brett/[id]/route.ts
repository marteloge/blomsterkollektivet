import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { lesBrettgrunnlag, tilBrett } from "../../../../lib/brett"
import { feil } from "../../../../lib/tekster"
import { rettKodeneVedBehov } from "../../../../workflows/brett/sett-antall-pa-brett"

// GET /store/brett/:id
// Brettet med linjene, rabatten og summen. Et brett som er kjøpt, finnes ikke lenger her.
// Stemmer ikke kampanjekodene på handlekurven lenger (rabattkoden er stoppet, eller droppet er gått over i
// sluttsalget så koden kunden la på, gjelder nå), regnes rabatten på nytt før brettet vises, under låsen på
// handlekurven (src/workflows/brett/sett-antall-pa-brett.ts).
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  await rettKodeneVedBehov(req.scope, req.params.id)
  const g = await lesBrettgrunnlag(req.scope, req.params.id)
  if (!g || g.ferdig) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
  }
  res.json({ brett: tilBrett(g) })
}
