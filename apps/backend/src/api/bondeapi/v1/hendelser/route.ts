import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { blaI, krev } from "../../../../lib/bondeapi"
import type { NyHendelse } from "../../../../workflows/bondeside/skjema"
import { apiOpprettHendelseWorkflow } from "../../../../workflows/bondeapi/endringer"
import { lesApiHendelser } from "./les"

// GET /bondeapi/v1/hendelser?etter=&limit=   (hendelser:les)
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id } = krev(req, "hendelser:les")
  const { data, neste } = blaI(req, await lesApiHendelser(req.scope, bonde_id), (h) => h.id)
  res.json({ hendelser: data, neste })
}

// POST /bondeapi/v1/hendelser   (hendelser:skriv)
// Den samme arbeidsflyten som Bakrommet, men e-posten til følgerne venter på at bonden bekrefter.
export async function POST(req: MedusaRequest<NyHendelse>, res: MedusaResponse) {
  const { bonde_id, nokkel_id, kilde } = krev(req, "hendelser:skriv")
  const { result: id } = await apiOpprettHendelseWorkflow(req.scope).run({
    input: { ...req.validatedBody, bonde_id, nokkel_id, kilde },
  })
  const hendelse = (await lesApiHendelser(req.scope, bonde_id)).find((h) => h.id === id)
  res.status(201).json({ hendelse })
}
