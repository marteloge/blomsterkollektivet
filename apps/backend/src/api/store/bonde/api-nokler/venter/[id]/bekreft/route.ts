import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krevGodkjentBonde } from "../../../../../../../lib/bonde"
import { lesVentende } from "../../../../../../../lib/bondeapi"
import { bekreftHendelseWorkflow } from "../../../../../../../workflows/bondeapi/endringer"

// POST /store/bonde/api-nokler/venter/:id/bekreft   (id er hendelsen)
// Bonden bekrefter i Bakrommet at følgerne skal få e-post om en hendelse som ble lagt inn med en nøkkel.
// Krever ikke Premium: e-posten om hendelser er med på alle nivåer.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await bekreftHendelseWorkflow(req.scope).run({
    input: { bonde_id: bonde.id, hendelse_id: req.params.id, kilde: "bakrommet", nokkel_id: null },
  })
  res.json({ epost_sendt: result.sendes, venter: await lesVentende(req.scope, bonde.id) })
}
