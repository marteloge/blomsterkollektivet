import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { beskjed } from "../lib/epost/oppsett"
import { KOLLEKTIVET } from "../lib/epost/tema"
import { sprakFra, tekst } from "../lib/tekster"
import { sendEpost } from "../lib/varsel"

// Sender lenken for å sette nytt passord. Kunder får en lenke til butikken, administratorer til Medusa-admin.
// Lokalt sendes ingenting. Da skrives lenken i loggen til serveren, så den kan prøves. Aldri ellers: lenken er nok
// til å ta over kontoen.
// Kunden får e-posten på språket butikken lagret på kontoen da den ble laget (metadata.sprak). Administratorer får norsk.
// Den er i oppsettet alle e-postene har (src/lib/epost/oppsett.ts), for det er e-posten folk er mest mistenksomme mot.
export default async function glemtPassord({
  event: { data },
  container,
}: SubscriberArgs<{ entity_id: string; token: string; actor_type: string }>) {
  const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const sted =
    data.actor_type === "customer"
      ? `${config.admin.storefrontUrl}/nytt-passord`
      : `${config.admin.backendUrl !== "/" ? config.admin.backendUrl : "http://localhost:9000"}${config.admin.path}/reset-password`
  const lenke = `${sted}?token=${encodeURIComponent(data.token)}&email=${encodeURIComponent(data.entity_id)}`

  if (process.env.NODE_ENV === "development") {
    container.resolve(ContainerRegistrationKeys.LOGGER).info(`Nytt passord for ${data.entity_id}: ${lenke}`)
  }

  const { data: kunder } =
    data.actor_type === "customer"
      ? await container.resolve(ContainerRegistrationKeys.QUERY).graph({
          entity: "customer",
          fields: ["metadata"],
          filters: { email: data.entity_id, has_account: true },
        })
      : { data: [] }
  const sprak = kunder[0]?.metadata?.sprak

  const emne = tekst(sprak, "epost.passord.emne")
  await sendEpost(container, "nytt passord", {
    til: [data.entity_id],
    emne,
    ...beskjed(KOLLEKTIVET, {
      sprak: sprakFra(sprak),
      emne,
      tittel: tekst(sprak, "epost.passord.lenke"),
      tekster: [tekst(sprak, "epost.passord.bedtOm")],
      knapp: { href: lenke, tekst: tekst(sprak, "epost.passord.lenke") },
      etter: [tekst(sprak, "epost.passord.virker")],
      fordi: [tekst(sprak, "epost.passord.fordi", { epost: data.entity_id })],
    }),
  })
}

export const config: SubscriberConfig = { event: "auth.password_reset" }
