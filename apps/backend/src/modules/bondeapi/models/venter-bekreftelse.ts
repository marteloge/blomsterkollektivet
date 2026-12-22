import { model } from "@medusajs/framework/utils"

// HENDELSER LAGT INN MED EN NØKKEL. Det som går ut til kundene, skal bonden bekrefte selv (prinsipp 3 i
// docs/api-og-mcp.md). Hendelsen står på siden med en gang, men e-posten til følgerne (hendelse.lagt_ut) sendes
// først når hun bekrefter i Bakrommet eller med POST /bondeapi/v1/hendelser/:id/bekreft. bekreftet_at er satt når
// det er gjort, også når hendelsen var passert og ingen e-post gikk.
const VenterBekreftelse = model
  .define("venter_bekreftelse", {
    id: model.id({ prefix: "vbek" }).primaryKey(),
    bonde_id: model.text(),
    hendelse_id: model.text().unique(),
    nokkel_id: model.text(),
    bekreftet_at: model.dateTime().nullable(),
  })
  .indexes([{ on: ["bonde_id"], where: "bekreftet_at IS NULL AND deleted_at IS NULL" }])

export default VenterBekreftelse
