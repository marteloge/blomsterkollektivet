import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

// VARSLER: e-post til administrator når noe venter på henne, og til bonden når hun har fått svar.
// Hendelsene sendes fra arbeidsflytene, og src/subscribers/varsle-*.ts lytter på dem.

const tegn: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }

// Navn og merknader er skrevet av brukere, og må ikke kunne bli HTML i e-posten.
export const escape = (tekst: string) => tekst.replace(/[&<>"']/g, (t) => tegn[t])

// Alle varslene ser like ut: en hilsen, noen korte avsnitt, én lenke og hilsen fra kollektivet.
// Avsnittene er vanlig tekst og escapes her.
export function epostHtml(avsnitt: string[], lenke: { href: string; tekst: string }) {
  return [
    "<p>Hei.</p>",
    ...avsnitt.map((a) => `<p>${escape(a)}</p>`),
    `<p><a href="${escape(lenke.href)}">${escape(lenke.tekst)}</a></p>`,
    "<p>Blomsterkollektivet</p>",
  ].join("")
}

// Lenke til en side i Medusa-admin, bygget som i src/subscribers/glemt-passord.ts.
export function adminLenke(container: MedusaContainer, sti: string) {
  const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const backend = config.admin.backendUrl !== "/" ? config.admin.backendUrl : "http://localhost:9000"
  return `${backend}${config.admin.path}${sti}`
}

export function butikkLenke(container: MedusaContainer, sti: string) {
  return `${container.resolve(ContainerRegistrationKeys.CONFIG_MODULE).admin.storefrontUrl}${sti}`
}

export async function adminEposter(container: MedusaContainer) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({ entity: "user", fields: ["email"] })
  return data.map((bruker) => bruker.email).filter(Boolean)
}

type Epost = { til: string[]; emne: string; html: string }

// Et varsel som ikke kommer fram, skal ikke stoppe det brukeren holdt på med. Feilen logges med hendelsen, uten
// mottakere og innhold. Hver mottaker sendes for seg, så én feil ikke stopper de andre.
export async function sendEpost(container: MedusaContainer, hendelse: string, { til, emne, html }: Epost) {
  const varsler = container.resolve(Modules.NOTIFICATION)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  for (const to of new Set(til)) {
    try {
      await varsler.createNotifications({ to, channel: "email", content: { subject: emne, html } })
    } catch (e) {
      logger.warn(`Fikk ikke sendt e-post for ${hendelse}: ${e instanceof Error ? e.message : String(e)}`)
    }
  }
}

// Varselet under bjella i Medusa-admin. Uten mottaker vises det for alle administratorer, og title og description
// er det admin viser (samme form som Medusa selv bruker når en eksport er ferdig).
export async function sendTilAdminFeed(
  container: MedusaContainer,
  hendelse: string,
  { tittel, tekst }: { tittel: string; tekst: string }
) {
  try {
    await container.resolve(Modules.NOTIFICATION).createNotifications({
      to: "",
      channel: "feed",
      template: "admin-ui",
      data: { title: tittel, description: tekst },
    })
  } catch (e) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .warn(`Fikk ikke lagt varsel i admin for ${hendelse}: ${e instanceof Error ? e.message : String(e)}`)
  }
}
