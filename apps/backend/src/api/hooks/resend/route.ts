import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { taImotResendmelding } from "../../../workflows/folging/resend"

// POST /hooks/resend
// Resend melder fra når en e-post ikke kom fram, eller ble merket som søppel (src/workflows/folging/resend.ts).
// Utenfor /store, for Resend har ingen publishable key. Signaturen (Svix) kontrolleres mot den rå bodyen, som
// middlewares.ts tar vare på. Oppsettet i Resend står i docs/drift.md.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { status, svar } = await taImotResendmelding(req.scope, {
    hemmelighet: process.env.RESEND_WEBHOOK_SECRET,
    hoder: { id: req.get("svix-id"), tidspunkt: req.get("svix-timestamp"), signatur: req.get("svix-signature") },
    body: req.rawBody,
  })
  res.status(status).json(svar)
}
