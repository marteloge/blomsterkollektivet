import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { folgingene } from "../../../../workflows/folging/felles"

// GET /store/bonde/folgere
// Det bonden ser i admin: hvor mange som følger henne, og for hvert dropp hvor mange som fikk beskjed da det åpnet.
// Aldri adressene (docs/folg-og-varsler.md, «Det bonden ser»).
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const tjeneste = folgingene(req.scope)
  const { data } = await req.scope.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["dropps.id", "dropps.handle", "dropps.navn", "dropps.status"],
    filters: { id: bonde.id },
  })
  const dropp = (data[0]?.dropps ?? []).flatMap((d) => (d ? [d] : []))
  const [folgere, utsendinger] = await Promise.all([
    tjeneste.tellFolgere("bonde", bonde.id),
    dropp.length
      ? tjeneste.listUtsendings(
          { type: "dropp_apnet", kilde_type: "dropp", kilde_id: dropp.map((d) => d.id) },
          { select: ["id", "kilde_id"], take: null }
        )
      : [],
  ])
  const telling = await tjeneste.tellMottakere(utsendinger.map((u) => u.id))
  const varslet = new Map(utsendinger.map((u) => [u.kilde_id, telling[u.id]?.sendt ?? 0]))
  res.json({
    folgere,
    dropp: dropp.map((d) => ({ handle: d.handle, navn: d.navn, status: d.status, varslet: varslet.get(d.id) ?? null })),
  })
}
