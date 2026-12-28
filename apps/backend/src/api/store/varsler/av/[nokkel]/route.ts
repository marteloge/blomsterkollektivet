import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesAvmelding } from "../../../../../workflows/folging/avmelding"

// AVMELDINGEN fra lenken i bunnen av en e-post. Ingen innlogging: nøkkelen er tilgangen.

// GET /store/varsler/av/:nokkel
// Bare lesing: hva lenken gjelder, hva adressen følger, og hvordan det står nå. Lenkeskannere (som Defender
// SafeLinks) henter lenker i e-post, så en GET må aldri endre noe. Valgene sendes til /valg.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ avmelding: await lesAvmelding(req.scope, req.params.nokkel) })
}
