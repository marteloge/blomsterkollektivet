import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { ContainerRegistrationKeys, MathBN, PaymentEvents } from "@medusajs/framework/utils"
import type { BigNumberInput } from "@medusajs/framework/types"
import { sendRefusjon, sendRefusjonTilBonden } from "../lib/epost/ordre"
import { lesOrdre } from "../lib/kassevisning"

// Pengene er betalt tilbake fra Medusa-admin («Refund» på ordren), helt eller delvis. Med kort går refusjonen
// gjennom leverandøren (src/modules/stripe-betaling), og andelen vår går tilbake i samme forhold. Kunden får e-post
// om den siste refusjonen, én gang per refusjon, og bonden får beskjed om det som trekkes fra saldoen hennes.
// Ordre som ikke kommer fra et brett, får ingen.
const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

export default async function refusjon({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: betalinger } = await query.graph({
    entity: "payment",
    fields: ["id", "amount", "payment_collection_id", "refunds.id", "refunds.amount", "refunds.created_at"],
    filters: { id: data.id },
  })
  const betaling = betalinger[0]
  const refusjoner = (betaling?.refunds ?? []).flatMap((r) => (r ? [r] : []))
  const siste = refusjoner.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
  if (!betaling || !siste) {
    return
  }
  const { data: koblinger } = await query.graph({
    entity: "order_payment_collection",
    fields: ["order_id"],
    filters: { payment_collection_id: betaling.payment_collection_id },
  })
  const ordre = koblinger[0]?.order_id ? await lesOrdre(container, koblinger[0].order_id) : null
  if (!ordre) {
    return
  }
  const refundert = refusjoner.reduce((sum, r) => sum + tall(r.amount), 0)
  const belop = tall(siste.amount)
  const nokkel = `refusjon-${siste.id}`
  await sendRefusjon(container, ordre, { belop, hel: refundert >= tall(betaling.amount) - 0.004, nokkel })
  await sendRefusjonTilBonden(container, ordre, { belop, nokkel })
}

export const config: SubscriberConfig = { event: PaymentEvents.REFUNDED }
