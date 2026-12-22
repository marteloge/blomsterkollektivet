import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lagOpenapi } from "../../../../lib/bondeapi-beskrivelse"

// GET /bondeapi/v1/openapi.json
// Beskrivelsen av API-et. Krever ingen nøkkel. Laget av de samme skjemaene som kontrollerer kallene.
const BESKRIVELSE = lagOpenapi()

export async function GET(_req: MedusaRequest, res: MedusaResponse) {
  res.json(BESKRIVELSE)
}
