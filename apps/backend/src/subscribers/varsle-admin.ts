import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { ADMIN_FORDI, beskjed } from "../lib/epost/oppsett"
import { KOLLEKTIVET } from "../lib/epost/tema"
import { adminEposter, adminLenke, sendEpost, sendTilAdminFeed } from "../lib/varsel"

type Varsel = { emne: string; tekst: string; sti: string; lenketekst: string }

// Leser det varselet trenger, og sier hva som venter og hvor administrator behandler det.
async function lagVarsel(container: MedusaContainer, hendelse: string, id: string): Promise<Varsel | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  if (hendelse === "bonde.soknad_sendt") {
    const { data } = await query.graph({ entity: "bonde", fields: ["merke"], filters: { id } })
    const merke = data[0]?.merke
    return merke
      ? {
          emne: `Ny søknad om å bli bonde fra ${merke}`,
          tekst: `${merke} har søkt om å bli bonde. Søknaden venter på svar.`,
          sti: "/bonder",
          lenketekst: "Åpne bønder i admin",
        }
      : null
  }
  if (hendelse === "sortforslag.sendt" || hendelse === "sortforslag.rettet") {
    const { data } = await query.graph({
      entity: "plantesort",
      fields: ["fullt_navn", "art.latinsk_navn", "bonde.merke"],
      filters: { id },
    })
    const sort = data[0]
    // Bonden har rettet forslaget (DroppEtterpaa)
    if (sort && hendelse === "sortforslag.rettet") {
      const merke = sort.bonde?.merke ?? "En bonde"
      return {
        emne: `${merke} har rettet forslaget om sorten ${sort.fullt_navn}`,
        tekst: `${merke} har rettet forslaget om sorten ${sort.fullt_navn} (${sort.art.latinsk_navn}) og sendt det på nytt. Det venter på godkjenning.`,
        sti: "/plantebibliotek",
        lenketekst: "Åpne plantebiblioteket i admin",
      }
    }
    return sort
      ? {
          emne: `Ny sort foreslått av ${sort.bonde?.merke ?? "en bonde"}`,
          tekst: `${sort.bonde?.merke ?? "En bonde"} har foreslått sorten ${sort.fullt_navn} (${sort.art.latinsk_navn}). Forslaget venter på godkjenning.`,
          sti: "/plantebibliotek",
          lenketekst: "Åpne plantebiblioteket i admin",
        }
      : null
  }
  const { data } = await query.graph({ entity: "droppsoknad", fields: ["navn", "bonde.merke"], filters: { id } })
  const soknad = data[0]
  if (!soknad) {
    return null
  }
  const merke = soknad.bonde?.merke ?? "En bonde"
  // Bonden har rettet søknaden (DroppEtterpaa)
  if (hendelse === "droppsoknad.rettet") {
    return {
      emne: `${merke} har rettet søknaden om droppet «${soknad.navn}»`,
      tekst: `${merke} har rettet søknaden om droppet «${soknad.navn}» og sendt den på nytt. Den venter på svar.`,
      sti: "/dropp",
      lenketekst: "Åpne dropp i admin",
    }
  }
  return hendelse === "droppsoknad.sendt"
    ? {
        emne: `Ny søknad om dropp fra ${merke}`,
        tekst: `${merke} har søkt om droppet «${soknad.navn}». Søknaden venter på svar.`,
        sti: "/dropp",
        lenketekst: "Åpne dropp i admin",
      }
    : {
        emne: `Droppet «${soknad.navn}» venter på godkjenning`,
        tekst: `${merke} har satt opp droppet «${soknad.navn}» og sendt det til godkjenning.`,
        sti: "/dropp",
        lenketekst: "Åpne dropp i admin",
      }
}

// Administrator får e-post og et varsel under bjella i admin når noe venter på henne.
export default async function varsleAdmin({ event, container }: SubscriberArgs<{ id: string }>) {
  const varsel = await lagVarsel(container, event.name, event.data.id)
  if (!varsel) {
    return
  }
  await sendTilAdminFeed(container, event.name, { tittel: varsel.emne, tekst: varsel.tekst })
  await sendEpost(container, event.name, {
    til: await adminEposter(container),
    emne: varsel.emne,
    // Administrator leser norsk.
    ...beskjed(KOLLEKTIVET, {
      sprak: "nb",
      emne: varsel.emne,
      tekster: [varsel.tekst],
      knapp: { href: adminLenke(container, varsel.sti), tekst: varsel.lenketekst },
      fordi: [ADMIN_FORDI],
    }),
  })
}

export const config: SubscriberConfig = {
  event: [
    "bonde.soknad_sendt",
    "droppsoknad.sendt",
    "droppsoknad.til_godkjenning",
    "sortforslag.sendt",
    // Bonden har rettet søknaden eller sortforslaget (DroppEtterpaa)
    "droppsoknad.rettet",
    "sortforslag.rettet",
  ],
}
