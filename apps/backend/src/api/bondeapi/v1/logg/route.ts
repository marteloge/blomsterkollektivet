import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { grense, krev, LESETILGANG, lesLogg } from "../../../../lib/bondeapi"

// GET /bondeapi/v1/logg?etter=&limit=
// Endringsloggen, nyeste først. Alle nøkler kan lese den, men bare for det de har tilgang til å lese.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const kontekst = krev(req, null)
  const typer = Object.entries(LESETILGANG)
    .filter(([, tilgang]) => !tilgang || kontekst.tilganger.includes(tilgang))
    .map(([type]) => type)
  const etter = typeof req.query.etter === "string" ? req.query.etter : undefined
  res.json(await lesLogg(req.scope, kontekst.bonde_id, { etter, limit: grense(req), typer }))
}
