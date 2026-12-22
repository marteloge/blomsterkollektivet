import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { kvittering, tilBonde, type Foresporselinnhold } from "../../lib/epost/foresporsel"
import { finnSted, stedMedNavn } from "../../lib/foresporsel"
import { feil, type Sprak } from "../../lib/tekster"
import { bondelenke, kundelenke } from "../../lib/epost/samtale"
import { foresporselgrunnlag, nySamtalenokkel, samtaleService } from "../../lib/samtale"
import { butikkLenke, locale, sendEpost } from "../../lib/varsel"
import { FORESPORSEL_MODULE } from "../../modules/foresporsel"
import { OVERRASK } from "../../modules/foresporsel/models/felles"
import type ForesporselService from "../../modules/foresporsel/service"
import type { ForesporselInn } from "./skjema"

// SEND EN FORESPØRSEL (/foresporsel): lagres med én mottaker per bonde, og hver mottaker får en samtale i innboksen
// (typen «foresporsel») med kundens tekst som første melding. Hver bonde får en e-post på sitt språk med lenke til
// samtalen, og svarer der. Kunden får en kvittering med «Skriv til <bonde>» for hver av dem. Ingen av e-postene har
// kundens adresse som svaradresse. Uten Resend skrives e-postene i loggen (medusa-config.ts).

type Inn = ForesporselInn & { sprak: Sprak; land: string }

const lagreForesporselStep = createStep(
  "lagre-foresporsel",
  async ({ bonder: handles, felle, sprak, land, ...svar }: Inn, { container }) => {
    // Er fella fylt ut, er det en robot. Svaret er det samme, så den merker ingen forskjell.
    if (felle?.trim()) {
      return new StepResponse({ id: null as string | null }, null as string | null)
    }
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: bonder } = await query.graph({
      entity: "bonde",
      fields: ["id", "handle"],
      filters: { handle: handles, status: "godkjent", foresporsler: true },
    })
    // Bare godkjente bønder som tar imot forespørsler. Er en av dem borte siden hun valgte, sendes ingenting.
    if (bonder.length !== handles.length) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.foresporsel.ukjentBonde")
    }
    const sted = await finnSted(container, svar.sted, land)
    const tjeneste: ForesporselService = container.resolve(FORESPORSEL_MODULE)
    const foresporsel = await tjeneste.createForesporsels({
      ...svar,
      // Dato og fleksibel utelukker hverandre. Fleksibel vinner.
      dato: svar.fleksibel ? null : svar.dato,
      sted_navn: sted?.navn ?? null,
      sprak,
      land,
    })
    await tjeneste.createForesporselMottakers(
      handles.map((handle) => ({
        foresporsel_id: foresporsel.id,
        bonde_id: bonder.find((bonde) => bonde.handle === handle)!.id,
      }))
    )
    return new StepResponse({ id: foresporsel.id as string | null }, foresporsel.id)
  },
  async (id, { container }) => {
    if (id) {
      const tjeneste: ForesporselService = container.resolve(FORESPORSEL_MODULE)
      const mottakere = await tjeneste.listForesporselMottakers({ foresporsel_id: id })
      await tjeneste.deleteForesporselMottakers(mottakere.map((mottaker) => mottaker.id))
      await tjeneste.deleteForesporsels(id)
    }
  }
)

type Samtaler = Record<string, { id: string; nokkel: string }>

// Én samtale per mottaker, med kundens tekst som første melding. Bonden får e-posten om forespørselen under, så jobben
// skal ikke sende et varsel om den samme meldingen (bonden_varslet).
const lagForesporselsamtalerStep = createStep(
  "lag-foresporselsamtaler",
  async ({ id }: { id: string | null }, { container }) => {
    const samtaler: Samtaler = {}
    if (!id) {
      return new StepResponse(samtaler, [] as string[])
    }
    const tjeneste: ForesporselService = container.resolve(FORESPORSEL_MODULE)
    const [f] = await tjeneste.listForesporsels({ id }, { take: 1, select: ["tekst"] })
    const tekst = f?.tekst?.trim()
    const mottakere = await tjeneste.listForesporselMottakers({ foresporsel_id: id })
    const service = samtaleService(container)
    const nye: string[] = []
    for (const mottaker of mottakere) {
      const grunnlag = await foresporselgrunnlag(container, mottaker.id)
      if (!grunnlag) {
        continue
      }
      // Uten tekst står samtalen likevel i innboksen, som ulest: forespørselen er det nye.
      const { samtale, ny } = await service.finnEllerLag(
        { ...grunnlag, nokkel: nySamtalenokkel() },
        tekst ? { fra: "kunde", tekst } : null,
        { bonden_varslet: true, synlig: true, ulest_bonde: 1 }
      )
      samtaler[mottaker.bonde_id] = { id: samtale.id, nokkel: samtale.nokkel }
      if (ny) {
        nye.push(samtale.id)
      }
    }
    return new StepResponse(samtaler, nye)
  },
  async (nye, { container }) => {
    if (nye?.length) {
      await samtaleService(container).deleteSamtales(nye)
    }
  }
)

// Navnene på slektene i forespørselen, på ett språk.
async function slektnavn(container: MedusaContainer, handles: string[], sprak: string) {
  const ekte = handles.filter((handle) => handle !== OVERRASK)
  if (!ekte.length) {
    return handles
  }
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "planteslekt", fields: ["handle", "navn"], filters: { handle: ekte } }, { locale: locale(sprak) })
  const navn = new Map(data.map((slekt) => [slekt.handle, slekt.navn]))
  return handles.map((handle) => navn.get(handle) ?? handle)
}

const sendForesporselEposterStep = createStep(
  "send-foresporsel-eposter",
  async ({ id, samtaler }: { id: string | null; samtaler: Samtaler }, { container }) => {
    if (!id) {
      return new StepResponse({ sendt: 0 })
    }
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
    const { data } = await query.graph({
      entity: "foresporsel",
      fields: ["*", "mottakere.bonde_id"],
      filters: { id },
    })
    const f = data[0]
    const bondeider = f.mottakere.flatMap((mottaker) => (mottaker ? [mottaker.bonde_id] : []))
    const { data: bonder } = await query.graph({
      entity: "bonde",
      fields: ["id", "merke", "epost", "sprak", "customers.email"],
      filters: { id: bondeider },
    })
    const innhold = (blomster: string[]): Foresporselinnhold => ({
      anledning: f.anledning,
      dato: f.dato,
      fleksibel: f.fleksibel,
      sted: stedMedNavn(f.sted, f.sted_navn),
      levering: f.levering as string[],
      produkter: f.produkter as string[],
      farger: f.farger as string[],
      blomster,
      budsjett: f.budsjett,
      tekst: f.tekst,
      usproytet: f.usproytet,
      navn: f.navn,
      epost: f.epost,
      telefon: f.telefon,
    })
    const varsler = container.resolve(Modules.NOTIFICATION)
    let sendt = 0
    for (const bonde of bonder) {
      // Adressen kundene skriver til. Har hun ikke oppgitt den, går e-posten til kontoene hennes.
      const til = bonde.epost
        ? [bonde.epost]
        : (bonde.customers ?? []).flatMap((kunde) => (kunde?.email ? [kunde.email] : []))
      if (!til.length) {
        // Uten e-post og uten konto ser hun forespørselen bare i innboksen. Administrator ser det i loggen.
        logger.warn(`Bonden ${bonde.merke} har ingen e-postadresse, og fikk forespørselen bare i innboksen`)
        continue
      }
      const epost = tilBonde(
        bonde.sprak,
        innhold(await slektnavn(container, f.blomster as string[], bonde.sprak)),
        bonder.length - 1,
        samtaler[bonde.id] ? bondelenke(container, samtaler[bonde.id].id) : butikkLenke(container, "/admin/innboks")
      )
      for (const to of til) {
        // En e-post som ikke kommer fram, skal ikke stoppe de andre. Forespørselen ligger i innboksen hennes uansett.
        try {
          await varsler.createNotifications({
            to,
            channel: "email",
            ...(process.env.EPOST_INGEN_SVAR?.trim() ? { from: process.env.EPOST_INGEN_SVAR.trim() } : {}),
            content: { subject: epost.emne, html: epost.html },
          })
          sendt++
        } catch (e) {
          logger.warn(`Fikk ikke sendt forespørselen til en bonde: ${e instanceof Error ? e.message : String(e)}`)
        }
      }
    }
    const navnene = bondeider.flatMap((bid) => {
      const bonde = bonder.find((b) => b.id === bid)
      return bonde ? [{ merke: bonde.merke, lenke: samtaler[bid] ? kundelenke(container, samtaler[bid].nokkel) : null }] : []
    })
    const svar = kvittering(
      f.sprak,
      innhold(await slektnavn(container, f.blomster as string[], f.sprak)),
      navnene,
      butikkLenke(container, "/foresporsel")
    )
    await sendEpost(container, "foresporsel-kvittering", { til: [f.epost], emne: svar.emne, html: svar.html })
    return new StepResponse({ sendt })
  }
)

export const sendForesporselWorkflow = createWorkflow("send-foresporsel", function (inn: Inn) {
  const lagret = lagreForesporselStep(inn)
  const samtaler = lagForesporselsamtalerStep(lagret)
  sendForesporselEposterStep(transform({ lagret, samtaler }, ({ lagret, samtaler }) => ({ id: lagret.id, samtaler })))
  return new WorkflowResponse(lagret)
})
