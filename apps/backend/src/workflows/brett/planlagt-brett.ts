import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getVariantAvailability, MedusaError, Modules } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { kanBestilles } from "../../lib/fase"
import { lesMedbondekart, medbonderI } from "../../lib/medbonde"
import { lesBlomster, type Blomst } from "../../lib/epost/bilder"
import { brettepost } from "../../lib/epost/planlagt-brett"
import { fraBonden, KOLLEKTIVET, lesBondetema, type Bondetema } from "../../lib/epost/tema"
import { butikkadresse, maskert, nyNokkel } from "../../lib/folging"
import { feil, norsk, tekst, type Nokkel } from "../../lib/tekster"
import { valider } from "../../lib/valider"
import { droppsti, ingenSvarAdresse } from "../../lib/varsel"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"

// PLANLEGG BRETTET (docs/slipp.md, «Planlegg brettet»). Før droppet åpner, kan kunden sette sammen brettet og lagre
// det. Første gang skriver hun e-postadressen sin, eller så brukes kontoen hun er logget inn med. Etter det kjenner
// nettleseren nøkkelen, og hun kan endre eller slette brettet. Når droppet åpner, får hun én e-post med lenken som
// henter brettet fram (sendPlanlagteBrettWorkflow, kjørt av lytteren på dropp.apnet og av jobben src/jobs/apne-dropp.ts).
// Følger hun også bonden, får hun ikke e-posten om at droppet åpnet i tillegg (src/workflows/folging/utsending.ts).

const melding = (nokkel: Nokkel) => ({ message: norsk(nokkel) })
export const MAKS_LINJER = 100

export const planlagtBrettSkjema = z.object({
  epost: z
    .string()
    .trim()
    .toLowerCase()
    .refine((a) => a.length <= 200 && z.email().safeParse(a).success, melding("skjema.planlagtBrett.epost"))
    .optional(),
  linjer: z
    .array(z.object({ vare_id: z.string().min(1).max(100), antall: z.number().int().positive().max(100_000) }))
    .max(MAKS_LINJER, melding("skjema.planlagtBrett.linjer")),
  // Nøkkelen nettleseren fikk da brettet ble lagret første gang.
  nokkel: z.string().max(100).optional(),
  // Teksten hun så ved knappen, på hennes språk. Den lagres som samtykket til den ene e-posten.
  samtykke: z.string().trim().min(1).max(500),
  // Felle for roboter (honningkrukke). Mennesker ser ikke feltet og lar det stå tomt.
  felle: z.string().max(200).optional(),
})
export type Planlagtbrettskjema = z.output<typeof planlagtBrettSkjema>

// Linjene slik de lagres. Navnet tas med, så hun kan få vite hva som er borte selv om varen er tatt ut av droppet.
type Planlinje = { vare_id: string; antall: number; navn: string }
type Hvem = { handle: string; nokkel?: string; kunde_id?: string }
// JSON-feltet er typet som et objekt i Medusa. Linjene er en liste.
type Json = Record<string, unknown>
const somJson = (linjer: Planlinje[]) => linjer as unknown as Json
const somLinjer = (json: Json) => json as unknown as Planlinje[]

const tjenesten = (container: MedusaContainer): DroppService => container.resolve(DROPP_MODULE)

async function lesDroppet(container: MedusaContainer, filters: Record<string, unknown>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "dropp",
    fields: [
      "id", "handle", "navn", "status", "frist_at", "stenger_at", "enhet",
      "bonde.handle", "bonde.merke", "bonde.navn", "bonde.sted", "medbonder.bonde_id",
      "varer.id", "varer.type", "varer.enhet", "varer.innhold.vare_id", "varer.innhold.antall",
      "varer.product.title", "varer.product.variants.id",
    ],
    filters,
  })
  return data
}
type Droppet = Awaited<ReturnType<typeof lesDroppet>>[number]

const varerI = (dropp: Droppet) =>
  dropp.varer.flatMap((v) =>
    v?.product?.variants[0]
      ? [
          {
            id: v.id,
            type: v.type,
            navn: v.product.title,
            variant_id: v.product.variants[0].id,
            // Salgsenheten: sortens egen, ellers droppets. En pakke selges én og én.
            enhet: v.type === "sort" ? (v.enhet ?? dropp.enhet) : 1,
            innhold: v.innhold.flatMap((i) => (i ? [{ vare_id: i.vare_id, antall: i.antall }] : [])),
          },
        ]
      : []
  )

async function finnDroppet(container: MedusaContainer, handle: string) {
  const [dropp] = await lesDroppet(container, { handle })
  if (!dropp) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppetMedAdresse", { handle })
  }
  return dropp
}

// Brettet hun har i droppet: med nøkkelen, ellers det kontoen hennes har lagret.
async function finnBrettet(container: MedusaContainer, dropp_id: string, { nokkel, kunde_id }: Omit<Hvem, "handle">) {
  const filter = nokkel ? { dropp_id, nokkel } : kunde_id ? { dropp_id, kunde_id } : null
  return filter ? ((await tjenesten(container).listPlanlagtBretts(filter, { take: 1 }))[0] ?? null) : null
}

const kontoepost = async (container: MedusaContainer, kunde_id: string) => {
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "customer", fields: ["email"], filters: { id: kunde_id } })
  return data[0]?.email?.trim().toLowerCase() || null
}

type LagreInn = Planlagtbrettskjema & { handle: string; kunde_id?: string; sprak: string }
type Rad = Awaited<ReturnType<DroppService["listPlanlagtBretts"]>>[number]
type Angre = { laget?: string; forrige?: Rad }

// LAGRE. Bare før droppet åpner (planlagt eller kommer). En sort må være i hele enheter, og varen må være i droppet.
// Finnes brettet (samme nøkkel, samme konto eller samme e-post i droppet), endres det. Kommer noen uten nøkkel og uten
// konto med en e-post som alt har et brett, byttes nøkkelen, så lenken i den andre nettleseren ikke lenger virker.
const lagrePlanlagtBrettStep = createStep(
  "lagre-planlagt-brett",
  async (inn: LagreInn, { container }) => {
    const skjema = valider(planlagtBrettSkjema, inn)
    const dropp = await finnDroppet(container, inn.handle)
    if (dropp.status !== "planlagt" && dropp.status !== "kommer") {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.planlagtBrett.kanIkkeLagres")
    }
    const varer = varerI(dropp)
    const samlet = new Map<string, Planlinje>()
    for (const linje of skjema.linjer) {
      const vare = varer.find((v) => v.id === linje.vare_id)
      if (!vare) {
        throw feil(MedusaError.Types.INVALID_DATA, "feil.ikkeIDroppet")
      }
      if (linje.antall % vare.enhet !== 0) {
        throw feil(MedusaError.Types.INVALID_DATA, "feil.heleEnheterAvSort", { vare: vare.navn, enhet: vare.enhet })
      }
      samlet.set(vare.id, { vare_id: vare.id, antall: linje.antall, navn: vare.navn })
    }
    const linjer = [...samlet.values()]
    if (!linjer.length) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.planlagtBrett.tomt")
    }

    const tjeneste = tjenesten(container)
    const konto = inn.kunde_id ? await kontoepost(container, inn.kunde_id) : null
    const epost = konto ?? skjema.epost ?? null
    const na = new Date()
    const samtykke = { samtykke_at: na, samtykke_kilde: "droppside: Lagre brettet", samtykke_tekst: skjema.samtykke }

    const funnet =
      (await finnBrettet(container, dropp.id, { nokkel: skjema.nokkel, kunde_id: inn.kunde_id })) ??
      (epost ? ((await tjeneste.listPlanlagtBretts({ dropp_id: dropp.id, epost }, { take: 1 }))[0] ?? null) : null)
    // En nøkkel som ikke finnes (brettet er slettet), gir 404. Da glemmer butikken nøkkelen og spør etter e-posten.
    if (!funnet && !epost) {
      throw skjema.nokkel
        ? feil(MedusaError.Types.NOT_FOUND, "feil.planlagtBrett.fantIkke")
        : feil(MedusaError.Types.INVALID_DATA, "feil.planlagtBrett.epost")
    }

    if (funnet) {
      // Fant vi det bare på e-posten, har hun verken nøkkelen eller kontoen: da får hun en ny nøkkel.
      const egen = (!!skjema.nokkel && funnet.nokkel === skjema.nokkel) || (!!inn.kunde_id && funnet.kunde_id === inn.kunde_id)
      const ny = egen ? {} : { nokkel: nyNokkel() }
      // Endres e-posten (hun er logget inn med en annen konto), gjelder samtykket den nye adressen.
      const nyEpost = epost && epost !== funnet.epost ? { epost, ...samtykke } : {}
      const [rad] = await tjeneste.updatePlanlagtBretts([
        {
          id: funnet.id,
          linjer: somJson(linjer),
          sprak: inn.sprak,
          kunde_id: inn.kunde_id ?? funnet.kunde_id,
          ...(egen ? {} : samtykke),
          ...nyEpost,
          ...ny,
        },
      ])
      return new StepResponse({ nokkel: rad.nokkel, epost: maskert(rad.epost) }, { forrige: funnet } as Angre)
    }

    const rad = await tjeneste.createPlanlagtBretts({
      dropp_id: dropp.id,
      epost: epost!,
      kunde_id: inn.kunde_id ?? null,
      linjer: somJson(linjer),
      nokkel: nyNokkel(),
      sprak: inn.sprak,
      ...samtykke,
    })
    return new StepResponse({ nokkel: rad.nokkel, epost: maskert(rad.epost) }, { laget: rad.id } as Angre)
  },
  async (angre, { container }) => {
    if (!angre) {
      return
    }
    const tjeneste = tjenesten(container)
    if (angre.laget) {
      await tjeneste.deletePlanlagtBretts(angre.laget)
    } else if (angre.forrige) {
      const f = angre.forrige
      await tjeneste.updatePlanlagtBretts([
        {
          id: f.id,
          epost: f.epost,
          kunde_id: f.kunde_id,
          linjer: f.linjer,
          nokkel: f.nokkel,
          sprak: f.sprak,
          samtykke_at: f.samtykke_at,
          samtykke_kilde: f.samtykke_kilde,
          samtykke_tekst: f.samtykke_tekst,
        },
      ])
    }
  }
)

export const lagrePlanlagtBrettWorkflow = createWorkflow("lagre-planlagt-brett", function (inn: LagreInn) {
  return new WorkflowResponse(lagrePlanlagtBrettStep(inn))
})

// SLETTE, fra brettet på droppsiden eller fra lenken i e-posten. Raden slettes helt, med e-posten. Steget er det
// eneste i arbeidsflyten, så det er ingenting etter som kan feile og kreve at den kommer tilbake.
const slettPlanlagtBrettStep = createStep("slett-planlagt-brett", async (inn: Hvem, { container }) => {
  const dropp = await finnDroppet(container, inn.handle)
  const funnet = await finnBrettet(container, dropp.id, inn)
  if (!funnet) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.planlagtBrett.fantIkke")
  }
  await tjenesten(container).deletePlanlagtBretts(funnet.id)
  return new StepResponse({ slettet: true })
})

export const slettPlanlagtBrettWorkflow = createWorkflow("slett-planlagt-brett", function (inn: Hvem) {
  return new WorkflowResponse(slettPlanlagtBrettStep(inn))
})

// LESE: brettet slik det kan legges i handlekurven nå. Hver linje får det som er igjen, når linjene før er regnet
// med (pakkene trekker fra de samme pluggene som sortene). En sort rundes ned til hele enheter. Det som ble mindre
// eller er borte, står i fjernet, så siden kan si fra.
export async function lesPlanlagtBrett(container: MedusaContainer, inn: Hvem & { salgskanal_id: string }) {
  const dropp = await finnDroppet(container, inn.handle)
  const rad = await finnBrettet(container, dropp.id, inn)
  if (!rad) {
    return null
  }
  const varer = varerI(dropp)
  const sorter = varer.filter((v) => v.type === "sort")
  const lager = sorter.length
    ? await getVariantAvailability(container.resolve(ContainerRegistrationKeys.QUERY), {
        variant_ids: sorter.map((v) => v.variant_id),
        sales_channel_id: inn.salgskanal_id,
      })
    : {}
  const igjen = new Map(sorter.map((v) => [v.id, lager[v.variant_id]?.availability ?? 0]))

  const linjer: { vare_id: string; antall: number }[] = []
  const fjernet: { navn: string; onsket: number; fikk: number; type: "sort" | "pakke" }[] = []
  for (const linje of somLinjer(rad.linjer)) {
    const vare = varer.find((v) => v.id === linje.vare_id)
    if (!vare) {
      fjernet.push({ navn: linje.navn, onsket: linje.antall, fikk: 0, type: "sort" })
      continue
    }
    const maks =
      vare.type === "sort"
        ? igjen.get(vare.id) ?? 0
        : Math.min(...vare.innhold.map((i) => Math.floor((igjen.get(i.vare_id) ?? 0) / i.antall)), Infinity)
    // Hele salgsenheter. Antallet rundes ned også når det er nok igjen, for bonden kan ha endret salgsenheten på
    // sorten etter at brettet ble planlagt.
    const fikk =
      Math.floor(Math.max(0, Math.min(linje.antall, Number.isFinite(maks) ? maks : 0)) / vare.enhet) * vare.enhet
    if (fikk < linje.antall) {
      fjernet.push({ navn: vare.navn, onsket: linje.antall, fikk, type: vare.type })
    }
    if (fikk > 0) {
      linjer.push({ vare_id: vare.id, antall: fikk })
      if (vare.type === "sort") {
        igjen.set(vare.id, (igjen.get(vare.id) ?? 0) - fikk)
      } else {
        vare.innhold.forEach((i) => igjen.set(i.vare_id, (igjen.get(i.vare_id) ?? 0) - i.antall * fikk))
      }
    }
  }
  return { nokkel: rad.nokkel, epost: maskert(rad.epost), linjer, fjernet, sendt: !!rad.sendt_at }
}

// SENDE: e-posten «<dropp> har åpnet, brettet ditt venter» til alle som har lagret et brett i et dropp som nå kan
// bestilles, og som ikke har fått den. Med dropp_id bare det droppet (lytteren), uten alle (jobben, som tar det
// lytteren ikke fikk sendt). Mottakerens id er idempotensnøkkelen, så to samtidige kjøringer gir ikke to e-poster.
// En e-post som feiler, prøves igjen neste gang jobben går. Ingen stille timer: hun har selv bedt om beskjed med en gang.
const sendPlanlagteBrettStep = createStep(
  "send-planlagte-brett",
  async ({ dropp_id }: { dropp_id?: string }, { container }) => {
    const tjeneste = tjenesten(container)
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
    const rader = await tjeneste.listPlanlagtBretts(
      { sendt_at: null, ...(dropp_id ? { dropp_id } : {}) },
      { take: 1000, order: { created_at: "ASC" } }
    )
    if (!rader.length) {
      return new StepResponse(0)
    }
    const droppene = (await lesDroppet(container, { id: [...new Set(rader.map((r) => r.dropp_id))] })).filter(
      (d) => kanBestilles(d) && d.bonde
    )
    const medbonde = await lesMedbondekart(container, droppene.flatMap((d) => d.medbonder))
    const butikk = butikkadresse(container)
    const varsler = container.resolve(Modules.NOTIFICATION)
    const utvikling = (process.env.NODE_ENV || "development") === "development"
    let sendt = 0
    // Temaet og avsenderen leses én gang per bonde, og blomsterhodene én gang per dropp (bare med bryteren på).
    const temaer = new Map<string, Promise<Bondetema | null>>()
    const blomster = new Map<string, Promise<Blomst[]>>()
    for (const rad of rader) {
      const dropp = droppene.find((d) => d.id === rad.dropp_id)
      if (!dropp?.bonde) {
        continue
      }
      const handle = dropp.bonde.handle
      if (!temaer.has(handle)) {
        temaer.set(handle, lesBondetema(container, { handle }))
      }
      const bonde = await temaer.get(handle)
      const varer = varerI(dropp)
      const sti = droppsti(dropp.bonde.handle, dropp.handle)
      const linjer = somLinjer(rad.linjer)
      // I bondens navn, fra adressen som ikke tar imot svar.
      const { avsendernavn } = fraBonden(rad.sprak, dropp.bonde)
      const fra = ingenSvarAdresse()
      try {
        if (!blomster.has(dropp.id)) {
          blomster.set(dropp.id, lesBlomster(container, { dropp: dropp.id }))
        }
        const iDroppet = await blomster.get(dropp.id)!
        const epost = brettepost({
          sprak: rad.sprak,
          tema: bonde?.tema ?? KOLLEKTIVET,
          dropp: { navn: dropp.navn, frist_at: dropp.frist_at ? new Date(dropp.frist_at) : null },
          bonde: { merke: dropp.bonde.merke, navn: dropp.bonde.navn, sted: dropp.bonde.sted },
          medbonder: medbonderI(medbonde, dropp.medbonder),
          linjer: linjer.map((l) => ({
            navn: l.navn,
            antall: l.antall,
            type: varer.find((v) => v.id === l.vare_id)?.type ?? "sort",
          })),
          // Sortene på brettet, i brettets rekkefølge.
          blomster: linjer.flatMap((l) => iDroppet.filter((b) => b.vare_id === l.vare_id)),
          kontakt: bonde?.kontakt ?? null,
          hent: `${butikk}${sti}?brett=${encodeURIComponent(rad.nokkel)}`,
          slett: `${butikk}${sti}/brett/${encodeURIComponent(rad.nokkel)}/slett`,
        })
        await varsler.createNotifications({
          to: rad.epost,
          channel: "email",
          template: "planlagt_brett.apnet",
          ...(fra ? { from: fra } : {}),
          content: { subject: epost.emne, html: epost.html, text: epost.tekst },
          provider_data: { idempotency_key: rad.id, avsendernavn },
          idempotency_key: rad.id,
          resource_type: "planlagt_brett",
          resource_id: rad.id,
          // Lokalt skrives e-posten i loggen, med tekstutgaven (som i src/workflows/folging/send.ts).
          data: utvikling ? { emne: epost.emne, avsendernavn, svar: "ingen svar", tekst: epost.tekst } : { planlagt_brett: rad.id },
        })
        await tjeneste.updatePlanlagtBretts([{ id: rad.id, sendt_at: new Date() }])
        sendt++
      } catch (e) {
        logger.warn(`Fikk ikke sendt e-posten om det planlagte brettet ${rad.id}: ${e instanceof Error ? e.message : String(e)}`)
      }
    }
    return new StepResponse(sendt)
  }
)

// RYDDE: når droppet ikke lenger kan bestilles (pakkes eller sendt), har brettet gjort jobben sin, og raden med
// e-posten slettes. Kjøres av jobben src/jobs/apne-dropp.ts.
const ryddPlanlagteBrettStep = createStep("rydd-planlagte-brett", async (_: void, { container }) => {
  const tjeneste = tjenesten(container)
  const ferdige = await tjeneste.listDropps({ status: ["pakkes", "sendt"] }, { select: ["id"], take: null })
  if (!ferdige.length) {
    return new StepResponse(0)
  }
  const rader = await tjeneste.listPlanlagtBretts(
    { dropp_id: ferdige.map((d) => d.id) },
    { select: ["id"], take: null }
  )
  if (rader.length) {
    await tjeneste.deletePlanlagtBretts(rader.map((r) => r.id))
  }
  return new StepResponse(rader.length)
})

export const sendPlanlagteBrettWorkflow = createWorkflow(
  "send-planlagte-brett",
  function (inn: { dropp_id?: string }) {
    return new WorkflowResponse(sendPlanlagteBrettStep(inn))
  }
)

export const ryddPlanlagteBrettWorkflow = createWorkflow("rydd-planlagte-brett", function () {
  return new WorkflowResponse(ryddPlanlagteBrettStep())
})

// E-postene som har lagret et brett i droppet. Følger hun også bonden, er det e-posten om brettet hun får.
export async function eposterMedPlanlagtBrett(container: MedusaContainer, dropp_id: string) {
  const rader = await tjenesten(container).listPlanlagtBretts({ dropp_id }, { select: ["epost"], take: null })
  return new Set(rader.map((r) => r.epost.toLowerCase()))
}
