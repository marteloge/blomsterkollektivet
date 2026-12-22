import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { krev } from "../../../../lib/bondeapi"
import { lesApiSide } from "./les"

// GET /bondeapi/v1/side   (side:les)
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id } = krev(req, "side:les")
  res.json(await lesApiSide(req.scope, bonde_id))
}
