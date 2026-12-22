import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { lesKartbonder } from "../../../lib/kart"

// GET /store/bonder
// De godkjente bøndene, sortert på merket: profilen, tittelen og stedet fra siden, tilbudene, det åpne droppet og
// nålen på kartet (/bonde og «Om oss»). Postnummeret er ikke med, og gateadressen bare når hun viser hele adressen.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json({ bonder: await lesKartbonder(req.scope) })
}
