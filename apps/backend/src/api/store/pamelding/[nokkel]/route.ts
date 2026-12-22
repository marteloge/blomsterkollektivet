import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesPameldingMedNokkel } from "../../../../lib/pamelding"
import { avmeldWorkflow } from "../../../../workflows/pamelding/avmeld"

// GET /store/pamelding/:nokkel
// Påmeldingen slik deltakeren ser den, med lenken fra e-posten. Ingen innlogging: nøkkelen er tilfeldig og lang.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ pamelding: await lesPameldingMedNokkel(req.scope, req.params.nokkel) })
}

// POST /store/pamelding/:nokkel
// Deltakeren melder seg av. Plassene blir ledige, og bonden får beskjed.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  await avmeldWorkflow(req.scope).run({ input: { hvem: { nokkel: req.params.nokkel }, av: "deltaker" } })
  res.json({ pamelding: await lesPameldingMedNokkel(req.scope, req.params.nokkel) })
}
