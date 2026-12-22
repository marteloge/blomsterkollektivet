import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { lesKildenavn } from "../../../lib/folging"
import { UTSENDINGSTYPER } from "../../../modules/folging/models/felles"
import { folgingene } from "../../../workflows/folging/felles"

const PER_SIDE = 50

// GET /admin/utsendinger?type=&side=
// Utsendingene, nyeste først, med antall mottakere per status (venter, samlet, sendt, hoppet over, feilet).
// Uten type vises alt unntatt velkomstene, som er én per ny følger.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const tjeneste = folgingene(req.scope)
  const type = UTSENDINGSTYPER.find((t) => t === req.query.type)
  const side = Math.max(0, Number(req.query.side) || 0)
  const [utsendinger, antall] = await tjeneste.listAndCountUtsendings(
    { type: type ?? UTSENDINGSTYPER.filter((t) => t !== "velkommen") },
    { order: { created_at: "DESC" }, take: PER_SIDE, skip: side * PER_SIDE }
  )
  const [telling, kilde, { data: bonder }] = await Promise.all([
    tjeneste.tellMottakere(utsendinger.map((u) => u.id)),
    lesKildenavn(req.scope, utsendinger),
    req.scope.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "bonde",
      fields: ["id", "merke"],
      filters: { id: [...new Set(utsendinger.flatMap((u) => (u.bonde_id ? [u.bonde_id] : [])))] },
    }),
  ])
  const merke = new Map(bonder.map((b) => [b.id, b.merke]))
  res.json({
    utsendinger: utsendinger.map((u) => ({
      id: u.id,
      type: u.type,
      kilde: kilde(u),
      bonde: u.bonde_id ? merke.get(u.bonde_id) ?? null : null,
      created_at: u.created_at,
      antall: { venter: 0, samlet: 0, sendt: 0, hoppet_over: 0, feilet: 0, ...telling[u.id] },
    })),
    antall,
    per_side: PER_SIDE,
  })
}
