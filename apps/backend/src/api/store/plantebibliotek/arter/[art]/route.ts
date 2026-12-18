import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"

// GET /store/plantebibliotek/arter/:art
// Oppslaget for en art: det som er likt for alle sortene, seriene, og de godkjente sortene med bilder.
// Adressen er artens latinske navn, «scabiosa-atropurpurea» (docs/blomster.md).
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data } = await query.graph({
    entity: "planteart",
    fields: [
      "*",
      "serier.id", "serier.handle", "serier.navn", "serier.omtale", "serier.foredler",
      "bilder.*",
      "sorter.id", "sorter.handle", "sorter.navn", "sorter.fullt_navn", "sorter.farge", "sorter.fargegrupper",
      "sorter.blomst_cm_min", "sorter.blomst_cm_max", "sorter.egenskaper", "sorter.status", "sorter.serie_id",
      "sorter.bilder.*",
    ],
    filters: { handle: req.params.art, status: "godkjent" },
  })
  const art = data[0]
  if (!art) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Fant ikke arten ${req.params.art}`)
  }

  const godkjent = <T extends { status: string } | null>(liste: T[]) => liste.filter((ting) => ting?.status === "godkjent")
  res.json({
    art: {
      ...art,
      bilder: godkjent(art.bilder),
      sorter: godkjent(art.sorter)
        .map((sort) => ({ ...sort!, bilder: godkjent(sort!.bilder) }))
        .sort((a, b) => a.fullt_navn.localeCompare(b.fullt_navn, "nb")),
    },
  })
}
