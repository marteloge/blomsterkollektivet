import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { krevGodkjentBonde } from "../../../../lib/bonde"
import { stripeErPa } from "../../../../lib/stripe"
import { lesUtbetaling } from "../../../../lib/utbetaling"
import { kobleTilStripeWorkflow, oppdaterKontostatusWorkflow } from "../../../../workflows/betaling/konto"

// GET /store/bonde/utbetaling
// Siden «Utbetaling» i butikken (/admin/utbetaling): tilstanden til kontoen hos Stripe, hva Stripe mangler, og når
// kontoen er klar, det som holdes til pakkene er sendt, det som er på vei til banken og de siste utbetalingene.
// Statusen hentes fra Stripe hver gang siden åpnes, også når hun kommer tilbake fra Stripes skjema.
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { data } = await req.scope
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "bonde", fields: ["stripe_konto"], filters: { id: bonde.id } })
  const konto = data[0]?.stripe_konto
  let svarte = true
  if (konto && stripeErPa()) {
    const { errors } = await oppdaterKontostatusWorkflow(req.scope).run({
      input: { stripe_konto: konto },
      throwOnError: false,
    })
    if (errors.length) {
      svarte = false
      req.scope
        .resolve(ContainerRegistrationKeys.LOGGER)
        .error(`Stripe: statusen til ${konto} kunne ikke hentes: ${errors[0].error?.message}`)
    }
  }
  res.json(await lesUtbetaling(req.scope, bonde.id, svarte))
}

// POST /store/bonde/utbetaling
// «Koble til» og «Fortsett»: lager kontoen hos Stripe første gang, og gir lenken til Stripes skjema.
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const bonde = await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { result } = await kobleTilStripeWorkflow(req.scope).run({ input: { bonde_id: bonde.id } })
  res.json(result)
}
