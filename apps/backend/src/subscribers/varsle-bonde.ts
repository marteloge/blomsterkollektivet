import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { butikkLenke, epostHtml, sendEpost } from "../lib/varsel"

type Kunder = { customers?: ({ email?: string | null } | null)[] | null } | null | undefined
type Varsel = { til: string[]; emne: string; avsnitt: string[]; sti: string; lenketekst: string }

// Alle kontoene som hører til bonden (src/links/bonde-kunde.ts).
const eposter = (bonde: Kunder) => (bonde?.customers ?? []).flatMap((kunde) => (kunde?.email ? [kunde.email] : []))

const beskjed = (merknad: string | null | undefined) => (merknad ? [`Beskjed fra administrator: ${merknad}`] : [])

// Leser det varselet trenger, og sier hva som ble bestemt og hvor bonden ser det.
async function lagVarsel(
  container: MedusaContainer,
  hendelse: string,
  { id, handling }: { id: string; handling?: string }
): Promise<Varsel | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  if (hendelse === "bonde.behandlet") {
    const { data } = await query.graph({ entity: "bonde", fields: ["merke", "status", "customers.email"], filters: { id } })
    const bonde = data[0]
    // Settes hun tilbake til søknad, er det ikke noe svar å gi.
    if (!bonde || bonde.status === "soknad") {
      return null
    }
    return bonde.status === "godkjent"
      ? {
          til: eposter(bonde),
          emne: "Du er godkjent som bonde",
          avsnitt: [`${bonde.merke} er godkjent som bonde i Blomsterkollektivet. Nå kan du søke om dropp.`],
          sti: "/bonde",
          lenketekst: "Gå til Bondens sider",
        }
      : {
          til: eposter(bonde),
          emne: "Søknaden om å bli bonde er ikke godkjent",
          avsnitt: [`Søknaden fra ${bonde.merke} om å bli bonde er ikke godkjent.`],
          // Bondens sider er bare for godkjente bønder. Søknaden og svaret står på Min side.
          sti: "/konto/bli-bonde",
          lenketekst: "Se søknaden på Min side",
        }
  }

  if (hendelse === "sortforslag.behandlet") {
    const { data } = await query.graph({
      entity: "plantesort",
      fields: ["fullt_navn", "merknad", "bonde.customers.email"],
      filters: { id },
    })
    const sort = data[0]
    if (!sort) {
      return null
    }
    const godkjent = handling === "godkjenn"
    return {
      til: eposter(sort.bonde),
      emne: godkjent ? `Sorten ${sort.fullt_navn} er godkjent` : `Sorten ${sort.fullt_navn} er ikke godkjent`,
      avsnitt: godkjent
        ? [`Sorten ${sort.fullt_navn} er nå med i plantebiblioteket.`]
        : [`Forslaget om sorten ${sort.fullt_navn} er ikke godkjent.`, ...beskjed(sort.merknad)],
      sti: "/bonde/sorter",
      lenketekst: "Se forslagene dine",
    }
  }

  const { data } = await query.graph({
    entity: "droppsoknad",
    fields: ["navn", "merknad", "bonde.customers.email"],
    filters: { id },
  })
  const soknad = data[0]
  if (!soknad) {
    return null
  }
  const felles = { til: eposter(soknad.bonde), sti: `/bonde/dropp/${id}`, lenketekst: "Åpne droppet" }
  const navn = `«${soknad.navn}»`
  if (hendelse === "droppsoknad.lagt_ut") {
    return { ...felles, emne: `Droppet ${navn} er lagt ut`, avsnitt: [`Droppet ${navn} er lagt ut i butikken.`] }
  }
  if (handling === "godkjenn") {
    return {
      ...felles,
      emne: `Søknaden om droppet ${navn} er godkjent`,
      avsnitt: [`Søknaden om droppet ${navn} er godkjent. Nå kan du sette opp droppet og sende det til godkjenning.`],
    }
  }
  if (handling === "avvis") {
    return {
      ...felles,
      emne: `Søknaden om droppet ${navn} er ikke godkjent`,
      avsnitt: [`Søknaden om droppet ${navn} er ikke godkjent.`, ...beskjed(soknad.merknad)],
    }
  }
  return {
    ...felles,
    emne: `Droppet ${navn} er sendt tilbake til deg`,
    avsnitt: [`Administrator har sendt droppet ${navn} tilbake, så du kan endre det.`, ...beskjed(soknad.merknad)],
  }
}

// Bonden får e-post når administrator har svart henne.
export default async function varsleBonde({ event, container }: SubscriberArgs<{ id: string; handling?: string }>) {
  const varsel = await lagVarsel(container, event.name, event.data)
  if (!varsel?.til.length) {
    return
  }
  await sendEpost(container, event.name, {
    til: varsel.til,
    emne: varsel.emne,
    html: epostHtml(varsel.avsnitt, { href: butikkLenke(container, varsel.sti), tekst: varsel.lenketekst }),
  })
}

export const config: SubscriberConfig = {
  event: ["bonde.behandlet", "droppsoknad.behandlet", "droppsoknad.lagt_ut", "sortforslag.behandlet"],
}
