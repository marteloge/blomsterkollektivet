import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { UTBETALT_UTEN_SENDING } from "../workflows/betaling/utbetal"
import { ADMIN_FORDI, beskjed } from "../lib/epost/oppsett"
import { KOLLEKTIVET } from "../lib/epost/tema"
import { adminEposter, adminLenke, sendEpost, sendTilAdminFeed } from "../lib/varsel"

// Stripe holder pengene høyst 90 dager. Det som er 85 dager gammelt og ikke sendt, er betalt ut likevel
// (src/workflows/betaling/utbetal.ts). Administrator får vite hvilken bonde og hvilke bestillinger, som i
// src/subscribers/varsle-admin.ts: e-post og et varsel under bjella i admin.
export default async function utbetaltUtenSending({
  event,
  container,
}: SubscriberArgs<{ bonde_id: string; utbetaling_id: string | null; ordre: number[] }>) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["merke"],
    filters: { id: event.data.bonde_id },
  })
  const merke = data[0]?.merke ?? "En bonde"
  const nummer = event.data.ordre.map((n) => `#${n}`).join(", ")
  const emne = `Utbetalt til ${merke} uten at pakken er sendt`
  const tekst =
    `${merke} har fått utbetalt for ${event.data.ordre.length === 1 ? "bestillingen" : "bestillingene"} ${nummer}, ` +
    `fordi betalingen er 85 dager gammel og pakken ikke er merket sendt. Stripe holder pengene høyst 90 dager. ` +
    `Sjekk med ${merke} om pakken er sendt.` +
    (event.data.utbetaling_id ? ` Utbetalingen hos Stripe er ${event.data.utbetaling_id}.` : "")
  await sendTilAdminFeed(container, event.name, { tittel: emne, tekst })
  await sendEpost(container, event.name, {
    til: await adminEposter(container),
    emne,
    // Administrator leser norsk.
    ...beskjed(KOLLEKTIVET, {
      sprak: "nb",
      emne,
      tekster: [tekst],
      knapp: { href: adminLenke(container, "/bonder"), tekst: "Åpne bønder i admin" },
      fordi: [ADMIN_FORDI],
    }),
  })
}

export const config: SubscriberConfig = { event: UTBETALT_UTEN_SENDING }
