import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { harTilgang, lesAbonnement } from "../../../../lib/niva"
import { hashAv, lagHemmelighet, lesForesporsel, PERSONTILGANGER, PREFIKS, svaradresse } from "../../../../lib/oauth"
import { feil } from "../../../../lib/tekster"
import {
  avvisOauthForesporselWorkflow,
  godkjennOauthForesporselWorkflow,
  type Samtykke,
} from "../../../../workflows/oauth/samtykke"

// GET /store/bonde/koble-til?foresporsel=ofor_...
// Siden «Koble til KI» i butikken (/admin/koble-til): hvem som ber om tilgang, hvor svaret går, hvilke tilganger
// den ber om, og om nivået hennes gir MCP.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const id = typeof req.query.foresporsel === "string" ? req.query.foresporsel : ""
  const [foresporsel, abonnement] = await Promise.all([lesForesporsel(req.scope, id), lesAbonnement(req.scope, bonde.id)])
  if (!foresporsel) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.oauth.fantIkkeForesporsel")
  }
  const { redirect_uri: _adresse, state: _state, ...synlig } = foresporsel
  res.json({ foresporsel: synlig, premium: harTilgang(abonnement, "mcp"), persontilganger: PERSONTILGANGER })
}

// POST /store/bonde/koble-til   { foresporsel, svar: "godkjenn" | "avvis", tilganger }
// Svaret til klienten. Gir adressen butikken sender bonden videre til: med en kode når hun godkjente, og med
// error=access_denied når hun avviste.
export async function POST(req: AuthenticatedMedusaRequest<Samtykke>, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { foresporsel, svar, tilganger } = req.validatedBody
  if (svar === "avvis") {
    const { result } = await avvisOauthForesporselWorkflow(req.scope).run({ input: { foresporsel } })
    return res.json({
      adresse: svaradresse(result.redirect_uri, {
        error: "access_denied",
        error_description: "Bonden avviste tilkoblingen.",
        state: result.state,
      }),
    })
  }
  const kode = lagHemmelighet(PREFIKS.kode)
  const { result } = await godkjennOauthForesporselWorkflow(req.scope).run({
    input: { foresporsel, bonde_id: bonde.id, kunde_id: req.auth_context.actor_id, tilganger, kode_hash: hashAv(kode) },
  })
  res.json({ adresse: svaradresse(result.redirect_uri, { code: kode, state: result.state }) })
}
