import { MedusaError, Modules } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, releaseLockStep } from "@medusajs/medusa/core-flows"
import { lesBrettgrunnlag } from "../../lib/brett"
import { KODEFORM, rabattkodeFeil, renKode } from "../../lib/rabattkode"
import { feil, feilAv } from "../../lib/tekster"
import { valider } from "../../lib/valider"
import { brettlas, rettRabattPaBrettWorkflow } from "./sett-antall-pa-brett"

// KUNDEN LEGGER RABATTKODEN PÅ BRETTET, eller tar den bort (src/lib/rabattkode.ts). Koden lagres i handlekurvens
// metadata.rabattkode, og kampanjene på handlekurven settes etterpå: rabattrinnets kode, og rabattkoden når den gjelder.
// En kode som ikke gjelder nå, lagres ikke, og kunden får vite hvorfor. Kodene kontrolleres på nytt hver gang brettet
// regnes ut, og til slutt før kjøp (kontrollerBrett i src/lib/brett.ts).

// kode: det kunden skrev. null tar koden bort.
type Inn = { cart_id: string; kode: unknown; sprak: string }

const lagreRabattkodeStep = createStep(
  "lagre-rabattkode",
  async (inn: Inn, { container }) => {
    const g = await lesBrettgrunnlag(container, inn.cart_id)
    if (!g || g.ferdig) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
    }
    const kode = inn.kode === null ? null : renKode(valider(z.string().max(40), inn.kode))
    if (kode !== null) {
      // En kode i feil form, også en tom, finnes ikke, og får samme svar som en ukjent kode.
      const grunn = KODEFORM.test(kode)
        ? rabattkodeFeil({ ...g, rabattkode: kode }, inn.sprak)
        : { nokkel: "feil.rabattkode.ukjent" as const, verdier: { kode } }
      if (grunn) {
        throw feilAv(MedusaError.Types.NOT_ALLOWED, [grunn])
      }
    }
    const kurvene = container.resolve(Modules.CART)
    const { metadata } = await kurvene.retrieveCart(inn.cart_id, { select: ["id", "metadata"] })
    const forrige = metadata ?? null
    // null tar koden bort, også om Medusa slår sammen metadata i stedet for å bytte den ut.
    await kurvene.updateCarts([{ id: inn.cart_id, metadata: { ...(forrige ?? {}), rabattkode: kode } }])
    return new StepResponse(null, { id: inn.cart_id, metadata: forrige })
  },
  async (forrige, { container }) => {
    if (forrige) {
      await container.resolve(Modules.CART).updateCarts([{ id: forrige.id, metadata: forrige.metadata }])
    }
  }
)

// Under låsen på handlekurven, som kassen holder mens brettet blir en ordre (brettlas i sett-antall-pa-brett.ts).
export const settRabattkodePaBrettWorkflow = createWorkflow("sett-rabattkode-pa-brett", function (inn: Inn) {
  acquireLockStep(transform({ inn }, ({ inn }) => brettlas(inn.cart_id)))
  lagreRabattkodeStep(inn)
  rettRabattPaBrettWorkflow.runAsStep({ input: transform({ inn }, ({ inn }) => ({ cart_id: inn.cart_id })) })
  releaseLockStep({ key: inn.cart_id, executeOnSubWorkflow: true })
  return new WorkflowResponse(transform({ inn }, ({ inn }) => ({ id: inn.cart_id })))
})
