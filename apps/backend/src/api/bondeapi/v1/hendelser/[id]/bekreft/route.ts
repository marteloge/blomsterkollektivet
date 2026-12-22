import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krev } from "../../../../../../lib/bondeapi"
import { bekreftHendelseWorkflow } from "../../../../../../workflows/bondeapi/endringer"

// POST /bondeapi/v1/hendelser/:id/bekreft   (hendelser:skriv)
// Steget der bonden sier ja til e-posten til følgerne (MCP spør henne først).
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "hendelser:skriv")
  const { result } = await bekreftHendelseWorkflow(req.scope).run({
    input: { bonde_id, hendelse_id: req.params.id, kilde, nokkel_id },
  })
  res.json({ epost_sendt: result.sendes })
}
