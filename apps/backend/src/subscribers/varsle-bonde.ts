import { SubscriberArgs, type SubscriberConfig } from "@medusajs/medusa"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { tekst } from "../lib/tekster"
import { beskjed as lagBeskjed } from "../lib/epost/oppsett"
import { KOLLEKTIVET } from "../lib/epost/tema"
import { butikkLenke, sendEpost } from "../lib/varsel"

type Kunder = { customers?: ({ email?: string | null } | null)[] | null } | null | undefined
type Varsel = { til: string[]; sprak: string; emne: string; avsnitt: string[]; sti: string; lenketekst: string }

// Alle kontoene som hører til bonden (src/links/bonde-kunde.ts).
const eposter = (bonde: Kunder) => (bonde?.customers ?? []).flatMap((kunde) => (kunde?.email ? [kunde.email] : []))

const beskjed = (sprak: string, merknad: string | null | undefined) =>
  merknad ? [tekst(sprak, "epost.beskjed", { merknad })] : []

// Leser det varselet trenger, og sier hva som ble bestemt og hvor bonden ser det, på bondens språk (bonde.sprak).
async function lagVarsel(
  container: MedusaContainer,
  hendelse: string,
  { id, handling }: { id: string; handling?: string }
): Promise<Varsel | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  if (hendelse === "bonde.behandlet") {
    const { data } = await query.graph({
      entity: "bonde",
      fields: ["merke", "status", "sprak", "customers.email"],
      filters: { id },
    })
    const bonde = data[0]
    // Settes hun tilbake til søknad, er det ikke noe svar å gi.
    if (!bonde || bonde.status === "soknad") {
      return null
    }
    const { sprak, merke } = bonde
    return bonde.status === "godkjent"
      ? {
          til: eposter(bonde),
          sprak,
          emne: tekst(sprak, "epost.bonde.godkjent.emne"),
          avsnitt: [tekst(sprak, "epost.bonde.godkjent.tekst", { merke })],
          sti: "/admin",
          lenketekst: tekst(sprak, "epost.bonde.godkjent.lenke"),
        }
      : {
          til: eposter(bonde),
          sprak,
          emne: tekst(sprak, "epost.bonde.avvist.emne"),
          avsnitt: [tekst(sprak, "epost.bonde.avvist.tekst", { merke })],
          // Admin i butikken er bare for godkjente bønder. Søknaden og svaret står på Min side.
          sti: "/konto/bli-bonde",
          lenketekst: tekst(sprak, "epost.bonde.avvist.lenke"),
        }
  }

  if (hendelse === "sortforslag.behandlet") {
    const { data } = await query.graph({
      entity: "plantesort",
      fields: ["fullt_navn", "merknad", "bonde.sprak", "bonde.customers.email"],
      filters: { id },
    })
    const sort = data[0]
    if (!sort) {
      return null
    }
    const sprak = sort.bonde?.sprak ?? "nb"
    const verdier = { sort: sort.fullt_navn }
    // Forslaget skal rettes (DroppEtterpaa)
    if (handling === "be_om_retting") {
      return {
        til: eposter(sort.bonde),
        sprak,
        emne: tekst(sprak, "epost.sort.rettes.emne", verdier),
        avsnitt: [tekst(sprak, "epost.sort.rettes.tekst", verdier), ...beskjed(sprak, sort.merknad)],
        sti: "/admin/sorter",
        lenketekst: tekst(sprak, "epost.sort.lenke"),
      }
    }
    const godkjent = handling === "godkjenn"
    return {
      til: eposter(sort.bonde),
      sprak,
      emne: tekst(sprak, godkjent ? "epost.sort.godkjent.emne" : "epost.sort.avvist.emne", verdier),
      avsnitt: godkjent
        ? [tekst(sprak, "epost.sort.godkjent.tekst", verdier)]
        : [tekst(sprak, "epost.sort.avvist.tekst", verdier), ...beskjed(sprak, sort.merknad)],
      sti: "/admin/sorter",
      lenketekst: tekst(sprak, "epost.sort.lenke"),
    }
  }

  const { data } = await query.graph({
    entity: "droppsoknad",
    fields: ["navn", "merknad", "bonde.sprak", "bonde.customers.email"],
    filters: { id },
  })
  const soknad = data[0]
  if (!soknad) {
    return null
  }
  const sprak = soknad.bonde?.sprak ?? "nb"
  const felles = {
    til: eposter(soknad.bonde),
    sprak,
    sti: `/admin/dropp/${id}`,
    lenketekst: tekst(sprak, "epost.dropp.lenke"),
  }
  const verdier = { navn: soknad.navn }
  if (hendelse === "droppsoknad.lagt_ut") {
    return {
      ...felles,
      emne: tekst(sprak, "epost.dropp.lagtUt.emne", verdier),
      avsnitt: [tekst(sprak, "epost.dropp.lagtUt.tekst", verdier)],
    }
  }
  if (handling === "godkjenn") {
    return {
      ...felles,
      emne: tekst(sprak, "epost.dropp.godkjent.emne", verdier),
      avsnitt: [tekst(sprak, "epost.dropp.godkjent.tekst", verdier)],
    }
  }
  if (handling === "avvis") {
    return {
      ...felles,
      emne: tekst(sprak, "epost.dropp.avvist.emne", verdier),
      avsnitt: [tekst(sprak, "epost.dropp.avvist.tekst", verdier), ...beskjed(sprak, soknad.merknad)],
    }
  }
  // Søknaden skal rettes (DroppEtterpaa)
  if (handling === "be_om_retting") {
    return {
      ...felles,
      emne: tekst(sprak, "epost.dropp.rettes.emne", verdier),
      avsnitt: [tekst(sprak, "epost.dropp.rettes.tekst", verdier), ...beskjed(sprak, soknad.merknad)],
    }
  }
  return {
    ...felles,
    emne: tekst(sprak, "epost.dropp.tilbake.emne", verdier),
    avsnitt: [tekst(sprak, "epost.dropp.tilbake.tekst", verdier), ...beskjed(sprak, soknad.merknad)],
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
    ...lagBeskjed(KOLLEKTIVET, {
      sprak: varsel.sprak,
      emne: varsel.emne,
      tekster: varsel.avsnitt,
      knapp: { href: butikkLenke(container, varsel.sti), tekst: varsel.lenketekst },
      fordi: [tekst(varsel.sprak, "epost.bunn.bonde")],
    }),
  })
}

export const config: SubscriberConfig = {
  event: ["bonde.behandlet", "droppsoknad.behandlet", "droppsoknad.lagt_ut", "sortforslag.behandlet"],
}
