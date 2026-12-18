import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { lesSelgesI } from "../../../../../../lib/dropp"

// GET /store/plantebibliotek/arter/:art/:sort
// Oppslaget for en sort, med arten og serien den hører til, de godkjente bildene, og droppene den selges i.
// Adressen er den samme som trykkes i QR-koden: art og sort, «scabiosa-atropurpurea/banana-scoop».
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const finnesIkke = new MedusaError(
    MedusaError.Types.NOT_FOUND,
    `Fant ikke sorten ${req.params.art}/${req.params.sort}`
  )

  // To oppslag: sortens adresse er bare entydig innenfor arten.
  const { data: arter } = await query.graph({
    entity: "planteart",
    fields: ["id"],
    filters: { handle: req.params.art, status: "godkjent" },
  })
  if (!arter[0]) {
    throw finnesIkke
  }

  const { data } = await query.graph({
    entity: "plantesort",
    fields: ["*", "art.*", "serie.*", "bilder.*"],
    filters: { art_id: arter[0].id, handle: req.params.sort, status: "godkjent" },
  })
  const sort = data[0]
  if (!sort) {
    throw finnesIkke
  }

  res.json({
    sort: {
      ...sort,
      bilder: sort.bilder
        .filter((bilde) => bilde?.status === "godkjent")
        .sort((a, b) => a!.rekkefolge - b!.rekkefolge),
      selges_i: await lesSelgesI(req.scope, sort.id),
    },
  })
}
