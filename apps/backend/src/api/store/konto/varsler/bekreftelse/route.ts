import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lagGrense, svarForMange } from "../../../../../lib/grense"
import { sprakFra } from "../../../../../lib/tekster"
import { sendKoblingWorkflow } from "../../../../../workflows/folging/kobling"

// Høyst tre nye lenker i timen per konto, så knappen ikke kan brukes til å sende mange e-poster til en adresse.
const grense = lagGrense(3, 60 * 60 * 1000)

// POST /store/konto/varsler/bekreftelse
// «Send på nytt»: en ny lenke «Koble varslene til kontoen din» til adressen på kontoen. De gamle slutter å virke.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  if (!grense(req.auth_context.actor_id)) {
    svarForMange(req, res, "feil.folg.forMangeKoblinger")
    return
  }
  const { result } = await sendKoblingWorkflow(req.scope).run({
    input: { kunde_id: req.auth_context.actor_id, sprak: sprakFra(req.locale), tving: true },
  })
  res.json({ bekreftelse: { epost: result.epost, sendt_at: result.sendt_at } })
}
