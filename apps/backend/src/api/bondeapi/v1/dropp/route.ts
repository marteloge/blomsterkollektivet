import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { blaI, krev } from "../../../../lib/bondeapi"
import { fase } from "../../../../lib/fase"

// GET /bondeapi/v1/dropp?etter=&limit=   (dropp:les)
// Droppene til bonden, nyeste først. id er adressen (handle). frist_at er bestillingsfristen, stenger_at er når
// droppet lukker for pakking (tomt: på fristen), og fase er ordinaer før fristen og sluttsalg mellom de to.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { bonde_id } = krev(req, "dropp:les")
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "bonde",
    fields: [
      "dropps.handle", "dropps.navn", "dropps.ingress", "dropps.status", "dropps.apner_at", "dropps.frist_at",
      "dropps.stenger_at", "dropps.sendes", "dropps.created_at",
    ],
    filters: { id: bonde_id },
  })
  const dropp = (data[0]?.dropps ?? [])
    .flatMap((d) => (d ? [{ ...d, id: d.handle, fase: fase(d) }] : []))
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
  const side = blaI(req, dropp, (d) => d.id)
  res.json({ dropp: side.data, neste: side.neste })
}
