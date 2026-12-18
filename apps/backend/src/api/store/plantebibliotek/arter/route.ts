import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// GET /store/plantebibliotek/arter
// Alle godkjente arter, alfabetisk etter latinsk navn, med antall godkjente sorter.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data } = await query.graph({
    entity: "planteart",
    fields: ["id", "handle", "latinsk_navn", "norsk_navn", "slekt", "levetid", "bruk", "omtale", "sorter.status"],
    filters: { status: "godkjent" },
    pagination: { order: { latinsk_navn: "ASC" } },
  })

  res.json({
    arter: data.map(({ sorter, ...art }) => ({
      ...art,
      antall_sorter: sorter.filter((sort) => sort?.status === "godkjent").length,
    })),
  })
}
