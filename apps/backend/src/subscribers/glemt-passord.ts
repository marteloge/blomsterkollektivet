import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

// Sender lenken for å sette nytt passord. Kunder får en lenke til butikken, administratorer til Medusa-admin.
// Lokalt sendes ingenting. Da skrives lenken i loggen til serveren, så den kan prøves. Aldri ellers: lenken er nok
// til å ta over kontoen.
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

  await container.resolve(Modules.NOTIFICATION).createNotifications({
    to: data.entity_id,
    channel: "email",
    content: {
      subject: "Nytt passord til Blomsterkollektivet",
      html: `<p>Du har bedt om å sette nytt passord. <a href="${lenke}">Velg nytt passord</a>.</p><p>Lenken virker i 15 minutter. Har du ikke bedt om dette, kan du se bort fra e-posten.</p>`,
    },
  })
}

export const config: SubscriberConfig = { event: "auth.password_reset" }
