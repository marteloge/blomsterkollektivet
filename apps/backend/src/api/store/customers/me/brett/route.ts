import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// GET /store/customers/me/brett
// Brettene den innloggede kunden har liggende, ett per dropp: det hun sist rørte. Butikken bruker dem når hun
// logger inn på en ny enhet, så brettet følger henne. Medusa krever innlogging for alt under /store/customers/me.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: kurver } = await query.graph({
    entity: "cart",
    fields: ["id", "updated_at", "dropp.handle"],
    filters: { customer_id: req.auth_context.actor_id, completed_at: null },
  })
  const siste = new Map<string, { id: string; endret: number }>()
  for (const kurv of kurver) {
    const endret = new Date(kurv.updated_at).getTime()
    if (kurv.dropp && endret > (siste.get(kurv.dropp.handle)?.endret ?? 0)) {
      siste.set(kurv.dropp.handle, { id: kurv.id, endret })
    }
  }
  res.json({ brett: [...siste].map(([dropp, { id }]) => ({ dropp, id })) })
}
