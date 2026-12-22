import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { blaI, krev } from "../../../../lib/bondeapi"
import { lesInnboks } from "../../../../lib/foresporsel"

// GET /bondeapi/v1/foresporsler?etter=&limit=   (foresporsler:les)
// Forespørslene bonden har fått, nyeste først. Navnet, e-posten og telefonen til kunden er ikke med: bare
// ordre:les gir personopplysninger (docs/api-og-mcp.md). Dem ser hun i Bakrommet.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id, sprak } = krev(req, "foresporsler:les")
  const innboks = (await lesInnboks(req.scope, bonde_id, sprak)).map(
    ({ navn: _navn, epost: _epost, telefon: _telefon, ...foresporsel }) => foresporsel
  )
  const { data, neste } = blaI(req, innboks, (f) => f.id)
  res.json({ foresporsler: data, neste })
}
