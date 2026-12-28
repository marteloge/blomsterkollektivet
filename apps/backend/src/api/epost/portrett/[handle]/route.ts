import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { erHandle, lagPortrett } from "../../../../lib/epost/portrett"

// GET /epost/portrett/:handle
// Portrettet til en godkjent bonde som en liten JPEG, til e-postene (src/lib/epost/portrett.ts). Ligger utenfor
// /store, fordi /store krever en nøkkel som e-postprogrammene ikke har. Tar bare handle: bildet er det som er lagret på
// bonden. Alt annet, også en feil med bildet, gir 404, og e-posten står da uten portrett.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const handle = req.params.handle
  const jpeg = erHandle(handle)
    ? await lagPortrett(req.scope, handle).catch((e) => {
        req.scope
          .resolve(ContainerRegistrationKeys.LOGGER)
          .warn(`Fikk ikke laget portrettet til ${handle} for e-post: ${e instanceof Error ? e.message : String(e)}`)
        return null
      })
    : null
  if (!jpeg) {
    res.status(404).end()
    return
  }
  res.set({ "Content-Type": "image/jpeg", "Content-Length": String(jpeg.length), "Cache-Control": "public, max-age=86400" })
  res.status(200).end(jpeg)
}
