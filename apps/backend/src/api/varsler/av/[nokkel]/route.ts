import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { butikkadresse } from "../../../../lib/folging"
import { meldAvWorkflow } from "../../../../workflows/folging/avmelding"

// ETT TRYKK FRA E-POSTPROGRAMMET (RFC 8058). List-Unsubscribe i e-postene peker hit, ikke til /store, fordi /store
// krever en nøkkel som Gmail og Apple Mail ikke har. E-postprogrammet sender POST med
// «List-Unsubscribe=One-Click» og venter bare på et svar med 2xx. Tåler å bli kalt flere ganger.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  await meldAvWorkflow(req.scope).run({ input: { nokkel: req.params.nokkel, alt: req.query.alt === "1" } })
  res.status(200).json({ ok: true })
}

// Åpnes adressen i en nettleser, går hun til siden i butikken, som viser valgene og ikke endrer noe før hun velger.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const alt = req.query.alt === "1" ? "?alt=1" : ""
  res.redirect(303, `${butikkadresse(req.scope)}/varsler/av/${encodeURIComponent(req.params.nokkel)}${alt}`)
}
