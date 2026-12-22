import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesAvmelding, meldAvWorkflow } from "../../../../../workflows/folging/avmelding"

// AVMELDINGEN fra lenken i bunnen av en e-post. Ingen innlogging: nøkkelen er tilgangen.

// GET /store/varsler/av/:nokkel
// Bare lesing: hva lenken gjelder og hvordan det står nå. Siden i butikken viser «Meld av»-knappen så lenge
// tilstand er «klar». Lenkeskannere (som Defender SafeLinks) henter lenker i e-post, så en GET må aldri melde av.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ avmelding: await lesAvmelding(req.scope, req.params.nokkel) })
}

// POST /store/varsler/av/:nokkel   (?alt=1 for en ukesamling: stopp all e-post)
// Knappen «Meld av» på siden. Melder av første gang for nøkkelen, senere kall endrer ingenting.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  await meldAvWorkflow(req.scope).run({ input: { nokkel: req.params.nokkel, alt: req.query.alt === "1" } })
  res.json({ avmelding: await lesAvmelding(req.scope, req.params.nokkel) })
}
