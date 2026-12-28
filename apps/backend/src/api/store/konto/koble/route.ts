import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { kobleIdentitetWorkflow } from "../../../../workflows/konto/innlogging"

// POST /store/konto/koble
// Etter innlogging med Google eller lenke: kobler identiteten til kontoen med samme adresse, om den finnes
// (src/workflows/konto/innlogging.ts). Første gang gjøres passordet på kontoen ubrukelig. { koblet: true } når
// identiteten nå er (eller var) koblet til en kunde. Butikken fornyer beviset etterpå (POST /auth/token/refresh).
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { result } = await kobleIdentitetWorkflow(req.scope).run({
    input: { auth_identity_id: req.auth_context.auth_identity_id },
  })
  res.json({ koblet: result.koblet })
}
