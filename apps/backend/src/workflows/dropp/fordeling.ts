import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN, MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, releaseLockStep } from "@medusajs/medusa/core-flows"
import { lesDroppForEndring } from "../../lib/droppendring"
import { andelEtterRefusjon, fordel, type Fordelingsordre } from "../../lib/fordeling"
import { STRIPE_BETALING, tilOre } from "../../lib/stripe"
import { andeler as plattformandeler, lesAbonnement } from "../../lib/niva"
import { hentestedIdForOrdre } from "../../lib/hentested"
import { BETALINGSSTATUSFELT, type Raordre, statusFor, tilleggTil } from "../../lib/ordre"
import { type Del, feil, feilAv, norsk } from "../../lib/tekster"
import type { Kilde } from "../../modules/bondeapi/models/felles"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"
import { loggEndringStep } from "../bondeapi/logg"
import { lagerlas } from "../kasse/fullfor-brett"

// MEDBØNDER OG FORDELING i et dropp (docs/forste-dropp-betaling.md, del 5 og 6). Hovedbonden eier droppet, er
// selgeren og får pengene. Medbøndene legger inn sine egne sorter i droppet (src/workflows/dropp/endre-dropp.ts) og
// får hele salget av dem. Sortene hovedbonden merker som felles, deles etter medbøndenes prosent
// (src/lib/fordeling.ts). Det er et grunnlag for oppgjøret mellom bøndene. Ingen penger går en annen vei.
//
//   Hvem:    bare hovedbonden endrer medbøndene, prosentene og hva som er felles. En medbonde er en annen godkjent
//            bonde. Rapporten kan leses av hovedbonden og medbøndene. Alle andre får «fant ikke», som for et dropp
//            som ikke finnes.
//   Prosent: et helt tall fra 0 til 100 per medbonde, og høyst 100 til sammen. Hovedbonden har resten. Når som helst,
//            også etter at droppet er sendt: fordelingen kan rettes etterpå.
//   Felles:  bare sorter uten eier, altså dem hovedbonden har lagt inn. En sort en medbonde har lagt inn, er hennes.
//   Ta ut:   en medbonde som har sorter i droppet, kan ikke tas ut. Sortene hennes ville blitt stående uten eier.
//            Derfor lagres fordelingen under samme lås som endringer i droppet (lagerlas): ellers kunne medbonden
//            lagt inn en sort mellom kontrollen og lagringen.
//   Godkjent: bare en godkjent bonde kan bli medbonde. En som alt er medbonde, blir stående om hun ikke er godkjent
//            lenger, ellers kunne ikke hovedbonden lagre noe mens sortene hennes står i droppet.
//   Lageret: pluggene av sorten i droppet er det som står på hovedbondens lagersted (som i lib/droppendring.ts), og det
//            som alt er pakket. Rapporten viser dem, men de avgjør ikke delingen.
//
// Hver endring står i endringsloggen, med fordelingen før og etter.

// Som en regel (refine), så meldingen kommer fram: Medusa skriver sin egen for for små tall og feil type.
const prosent = z
  .number()
  .refine((n) => Number.isInteger(n) && n >= 0 && n <= 100, norsk("skjema.fordeling.prosent"))

// Hele fordelingen på én gang: medbøndene (adressene deres) med prosenten av de felles sortene, og sortene som er
// felles. En sort som ikke står, er ikke felles. En medbonde som ikke står, tas ut.
export const fordelingSkjema = z.object({
  medbonder: z.array(z.object({ bonde: z.string().trim().min(1), prosent })).max(20),
  felles: z.array(z.string().min(1)).max(1000),
})

export type Fordelingsinn = z.infer<typeof fordelingSkjema>

type Hvem = { bonde_id: string; kilde: Kilde; nokkel_id: string | null }

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

type Droppfelt = {
  id: string
  handle: string
  navn: string
  status: string
  bonde: { id: string; handle: string; merke: string } | null
  medbonder: ({ id: string; bonde_id: string; prosent: number } | null)[]
  varer: ({
    id: string
    type: string
    eier_id: string | null
    felles: boolean
    product: { id: string } | null
    innhold: ({ vare_id: string; antall: number } | null)[]
  } | null)[]
}

// Droppet med medbøndene og varene, og hvem den som spør er i det. Er hun verken hovedbonde eller medbonde, finnes
// droppet ikke for henne.
async function lesDroppet(container: MedusaContainer, handle: string, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "dropp",
    fields: [
      "id", "handle", "navn", "status", "bonde.id", "bonde.handle", "bonde.merke",
      "medbonder.id", "medbonder.bonde_id", "medbonder.prosent",
      "varer.id", "varer.type", "varer.eier_id", "varer.felles",
      "varer.product.id", "varer.innhold.vare_id", "varer.innhold.antall",
    ],
    filters: { handle },
  })
  const dropp = data[0] as unknown as Droppfelt | undefined
  const medbonder = (dropp?.medbonder ?? []).flatMap((m) => (m ? [m] : []))
  const rolle = !dropp?.bonde
    ? null
    : dropp.bonde.id === bonde_id
      ? ("hovedbonde" as const)
      : medbonder.some((m) => m.bonde_id === bonde_id)
        ? ("medbonde" as const)
        : null
  if (!dropp?.bonde || !rolle) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppet")
  }
  const varer = dropp.varer.flatMap((v) => (v ? [v] : []))
  return {
    id: dropp.id,
    handle: dropp.handle,
    navn: dropp.navn,
    status: dropp.status,
    rolle,
    hovedbonde: dropp.bonde,
    medbonder,
    varer,
  }
}

type Droppet = Awaited<ReturnType<typeof lesDroppet>>

// Bøndene med id-ene, i den rekkefølgen id-ene står.
async function lesBonder(container: MedusaContainer, ider: string[]) {
  if (!ider.length) {
    return []
  }
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id", "handle", "merke"],
    filters: { id: ider },
  })
  return ider.flatMap((id) => data.filter((b) => b.id === id).map((b) => ({ id: b.id, handle: b.handle, merke: b.merke })))
}

const ORDREFELT = [
  "id", "status", "metadata", "shipping_total",
  "items.id", "items.product_id", "items.quantity", "items.total", "items.detail.fulfilled_quantity",
  "fulfillments.id", "fulfillments.canceled_at", "fulfillments.shipped_at",
  ...BETALINGSSTATUSFELT,
  // Andelen vi tok for kortbetalingen (data.avgift_ore) og det som er refundert (rapporten, «Til Blomsterkollektivet»
  // og «Delvis refundert»).
  "payment_collections.payments.provider_id", "payment_collections.payments.data",
  "payment_collections.payments.amount", "payment_collections.payments.canceled_at",
  "payment_collections.payments.refunds.amount",
]

type Betalingsfelt = {
  provider_id?: string | null
  data?: Record<string, unknown> | null
  amount?: unknown
  canceled_at?: unknown
  refunds?: ({ amount?: unknown } | null)[] | null
}

const betalingerFor = (o: Ordrefelt) =>
  ((o.payment_collections ?? []) as ({ payments?: (Betalingsfelt | null)[] | null } | null)[]).flatMap(
    (pc) => pc?.payments ?? []
  )

// Det som er betalt tilbake på ordren, i kroner, uansett betalingsmåte.
const refundertFor = (o: Ordrefelt) =>
  betalingerFor(o).reduce((sum, p) => sum + (p?.refunds ?? []).reduce((s, r) => s + tilOre(tall(r?.amount)), 0), 0) / 100

// Andelen vi tok for en ordre betalt med kort, i kroner: andelen som fulgte betalingen (data.avgift_ore, satt av
// kassen fra application_fee_amount), minus det som gikk tilbake ved refusjon. Null når ordren ikke er betalt med kort.
function andelForOrdre(o: Ordrefelt) {
  const betaling = betalingerFor(o).find(
    (p) => p?.provider_id === STRIPE_BETALING && !p.canceled_at && typeof p.data?.avgift_ore === "number"
  )
  if (!betaling) {
    return null
  }
  const refundert = (betaling.refunds ?? []).reduce((s, r) => s + tilOre(tall(r?.amount)), 0)
  return andelEtterRefusjon(betaling.data!.avgift_ore as number, tilOre(tall(betaling.amount)), refundert) / 100
}

// Ordren slik query.graph gir den med ORDREFELT. Den kan gis til statusFor som en Raordre.
type Ordrefelt = Record<string, unknown> & {
  id: string
  fulfillments?: Raordre["fulfillments"]
  shipping_total?: unknown
  items?: ({
    id: string
    product_id?: string | null
    quantity?: unknown
    total?: unknown
    detail?: { fulfilled_quantity?: unknown } | null
  } | null)[] | null
}

// Sortene med pluggene i droppet, og bestillingene, slik fordelingen trenger dem.
async function lesGrunnlag(container: MedusaContainer, d: Droppet) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const endring = await lesDroppForEndring(container, d.handle, d.hovedbonde.id)
  const { data: lenker } = await query.graph({ entity: "dropp", fields: ["orders.id"], filters: { id: d.id } })
  const ider = ((lenker[0]?.orders ?? []) as ({ id: string } | null)[]).flatMap((o) => (o ? [o.id] : []))
  const { data } = ider.length
    ? await query.graph({ entity: "order", fields: ORDREFELT, filters: { id: ider } })
    : { data: [] }
  const ordre = data as unknown as Ordrefelt[]

  const vareFor = new Map(d.varer.flatMap((v) => (v.product ? [[v.product.id, v] as const] : [])))
  const pakker = d.varer
    .filter((v) => v.type === "pakke")
    .map((v) => ({ vare_id: v.id, innhold: v.innhold.flatMap((i) => (i ? [i] : [])) }))
  const innholdFor = new Map(pakker.map((p) => [p.vare_id, p.innhold]))

  // Pluggene som er pakket, per sort. De er trukket fra lageret, men var like fullt med i droppet.
  const pakket = new Map<string, number>()
  const leggTil = (vare_id: string, n: number) => pakket.set(vare_id, (pakket.get(vare_id) ?? 0) + n)
  for (const o of ordre) {
    for (const linje of o.items ?? []) {
      const vare = linje?.product_id ? vareFor.get(linje.product_id) : undefined
      const n = tall(linje?.detail?.fulfilled_quantity)
      if (!vare || !n) {
        continue
      }
      if (vare.type === "pakke") {
        innholdFor.get(vare.id)?.forEach((i) => leggTil(i.vare_id, i.antall * n))
      } else {
        leggTil(vare.id, n)
      }
    }
  }

  const sorter = endring.sorter.map((sort) => ({
    vare_id: sort.vare_id,
    navn: sort.navn,
    lager: sort.antall + (pakket.get(sort.vare_id) ?? 0),
    eier_id: sort.eier_id,
    felles: sort.felles,
  }))
  const fordelingsordre: Fordelingsordre[] = ordre.map((o) => ({
    status: statusFor(o),
    frakt: tall(o.shipping_total),
    tillegg: !!tilleggTil(o.metadata),
    linjer: (o.items ?? []).flatMap((linje) =>
      linje
        ? [
            {
              vare_id: (linje.product_id && vareFor.get(linje.product_id)?.id) || null,
              antall: tall(linje.quantity),
              belop: tall(linje.total),
            },
          ]
        : []
    ),
    andel: andelForOrdre(o),
    refundert: refundertFor(o),
  }))
  return { sorter, pakker, ordre: fordelingsordre }
}

type Grunnlag = Awaited<ReturnType<typeof lesGrunnlag>>

// Fordelingen slik hovedbonden endrer den: medbøndene med prosenten av de felles sortene, og hver sort med pluggene
// i droppet, medbonden som eier den, og om den er felles.
function fordelingFor(d: Droppet, sorter: Grunnlag["sorter"], medbonder: { id: string; handle: string; merke: string }[]) {
  const handleFor = new Map(medbonder.map((b) => [b.id, b.handle]))
  return {
    dropp: { handle: d.handle, navn: d.navn, status: d.status },
    hovedbonde: { handle: d.hovedbonde.handle, merke: d.hovedbonde.merke },
    medbonder: medbonder.map((b) => ({
      handle: b.handle,
      merke: b.merke,
      prosent: d.medbonder.find((m) => m.bonde_id === b.id)?.prosent ?? 0,
    })),
    sorter: sorter.map(({ eier_id, ...sort }) => ({ ...sort, eier: (eier_id && handleFor.get(eier_id)) || null })),
  }
}

// LESE FORDELINGEN: bare hovedbonden.
const lesFordelingStep = createStep("les-fordeling", async ({ handle, bonde_id }: { handle: string; bonde_id: string }, { container }) => {
  const d = await lesDroppet(container, handle, bonde_id)
  if (d.rolle !== "hovedbonde") {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.fordeling.ikkeHovedbonde")
  }
  const [{ sorter }, medbonder] = await Promise.all([
    lesGrunnlag(container, d),
    lesBonder(container, d.medbonder.map((m) => m.bonde_id)),
  ])
  return new StepResponse(fordelingFor(d, sorter, medbonder))
})

export const lesFordelingWorkflow = createWorkflow("les-fordeling", (inn: { handle: string; bonde_id: string }) => {
  return new WorkflowResponse(lesFordelingStep(inn))
})

// RAPPORTEN: salget per sort delt etter eier og prosent, og summen per bonde. Hovedbonden og medbøndene kan lese den.
const lesFordelingsrapportStep = createStep(
  "les-fordelingsrapport",
  async ({ handle, bonde_id }: { handle: string; bonde_id: string }, { container }) => {
    const d = await lesDroppet(container, handle, bonde_id)
    const [grunnlag, bonder, abonnement] = await Promise.all([
      lesGrunnlag(container, d),
      lesBonder(container, [d.hovedbonde.id, ...d.medbonder.map((m) => m.bonde_id)]),
      lesAbonnement(container, d.hovedbonde.id),
    ])
    const handleFor = new Map(bonder.map((b) => [b.id, b.handle]))
    const merkeFor = new Map(bonder.map((b) => [b.handle, b.merke]))
    const rapport = fordel({
      hovedbonde: d.hovedbonde.handle,
      medbonder: bonder.slice(1).map((b) => b.handle),
      prosent: Object.fromEntries(
        d.medbonder.flatMap((m) => (handleFor.has(m.bonde_id) ? [[handleFor.get(m.bonde_id)!, m.prosent]] : []))
      ),
      sorter: grunnlag.sorter.map(({ eier_id, ...sort }) => ({
        ...sort,
        eier: (eier_id && handleFor.get(eier_id)) || null,
      })),
      pakker: grunnlag.pakker,
      ordre: grunnlag.ordre,
      // Ordre betalt med kort har andelen som fulgte betalingen. For de andre tar plattformen hovedbondens prosent av
      // plantesalget: hun er selgeren.
      plattform_prosent: plattformandeler(abonnement).andel_dropp,
    })
    return new StepResponse({
      dropp: { handle: d.handle, navn: d.navn, status: d.status },
      rolle: d.rolle,
      bonder: bonder.map((b, i) => ({ handle: b.handle, merke: b.merke, hovedbonde: i === 0 })),
      sorter: rapport.sorter.map(({ bonder: deler, ...sort }) => ({
        ...sort,
        bonder: deler.map(({ bonde, ...del }) => ({ handle: bonde, ...del })),
      })),
      totalt: rapport.bonder.map(({ bonde, ...sum }) => ({ handle: bonde, merke: merkeFor.get(bonde) ?? bonde, ...sum })),
      omsetning: rapport.omsetning,
      ufordelt: rapport.ufordelt,
      frakt: rapport.frakt,
      plattform: rapport.plattform,
      plattform_prosent: rapport.plattform_prosent,
      ordre: rapport.ordre,
      refundert: rapport.refundert,
      delvis_refundert: rapport.delvis_refundert,
    })
  }
)

export const lesFordelingsrapportWorkflow = createWorkflow(
  "les-fordelingsrapport",
  (inn: { handle: string; bonde_id: string }) => {
    return new WorkflowResponse(lesFordelingsrapportStep(inn))
  }
)

// ENDRE FORDELINGEN

// Medbøndene med prosenten, og id-ene til sortene som er felles.
type Rader = { medbonder: { id: string; bonde_id: string; prosent: number }[]; felles: string[] }

type Plan = {
  dropp_id: string
  for: Rader
  nye: { medbonder: Omit<Rader["medbonder"][number], "id">[]; felles: string[] }
  // Hentestedene til medbønder som tas ut. De slås av, så kunden ikke kan velge dem lenger.
  hentesteder_av: string[]
  logg: { for: unknown; etter: unknown }
}

// HENT SELV (src/lib/hentested.ts). En medbonde kan ikke tas ut mens noen skal hente hos henne: bestillinger som verken
// er hentet eller refundert. Tas hun ut, slås stedet hennes av. Gir stedene som skal slås av, og meldingene for dem
// som ikke kan tas ut.
async function hentestederForUttatte(container: MedusaContainer, d: Droppet, uttatte: { id: string; merke: string }[]) {
  if (!uttatte.length) {
    return { av: [] as string[], mangler: [] as Del[] }
  }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: steder } = await query.graph({
    entity: "hentested",
    fields: ["id", "bonde_id", "aktiv"],
    filters: { dropp_id: d.id, bonde_id: uttatte.map((b) => b.id) },
  })
  if (!steder.length) {
    return { av: [], mangler: [] }
  }
  const { data: lenker } = await query.graph({ entity: "dropp", fields: ["orders.id"], filters: { id: d.id } })
  const ider = ((lenker[0]?.orders ?? []) as ({ id: string } | null)[]).flatMap((o) => (o ? [o.id] : []))
  const { data: ordrer } = ider.length
    ? await query.graph({
        entity: "order",
        fields: [
          "id", "status", "shipping_methods.data", ...BETALINGSSTATUSFELT,
          "fulfillments.id", "fulfillments.shipped_at", "fulfillments.canceled_at", "fulfillments.delivered_at",
        ],
        filters: { id: ider },
      })
    : { data: [] }
  const venter = (ordrer as Raordre[]).filter(
    (o) => statusFor(o) !== "refundert" && !(o.fulfillments ?? []).some((f) => f && !f.canceled_at && f.delivered_at)
  )
  const mangler: Del[] = []
  for (const b of uttatte) {
    const mine = new Set(steder.filter((s) => s.bonde_id === b.id).map((s) => s.id))
    const antall = venter.filter((o) => mine.has(hentestedIdForOrdre(o) ?? "")).length
    if (antall) {
      mangler.push({ nokkel: "feil.fordeling.henterHos", verdier: { bonde: b.merke, antall } })
    }
  }
  return { av: steder.filter((s) => s.aktiv).map((s) => s.id), mangler }
}

const planleggFordelingStep = createStep(
  "planlegg-fordeling",
  async (inn: Fordelingsinn & { handle: string; bonde_id: string }, { container }): Promise<StepResponse<Plan>> => {
    const d = await lesDroppet(container, inn.handle, inn.bonde_id)
    if (d.rolle !== "hovedbonde") {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.fordeling.ikkeHovedbonde")
    }
    const mangler: Del[] = []

    // Medbøndene: godkjente bønder, ikke hovedbonden selv. Står en to ganger, gjelder den første.
    const prosentFor = new Map<string, number>()
    for (const m of inn.medbonder) {
      if (!prosentFor.has(m.bonde)) {
        prosentFor.set(m.bonde, m.prosent)
      }
    }
    const handles = [...prosentFor.keys()]
    const { data: funnet } = handles.length
      ? await container.resolve(ContainerRegistrationKeys.QUERY).graph({
          entity: "bonde",
          fields: ["id", "handle", "merke", "status"],
          filters: { handle: handles },
        })
      : { data: [] }
    const erMedbonde = new Set(d.medbonder.map((m) => m.bonde_id))
    const medbonder: { id: string; handle: string; merke: string; prosent: number }[] = []
    for (const handle of handles) {
      const bonde = funnet.find((b) => b.handle === handle && (b.status === "godkjent" || erMedbonde.has(b.id)))
      if (handle === d.hovedbonde.handle) {
        mangler.push({ nokkel: "feil.fordeling.segSelv" })
      } else if (!bonde) {
        mangler.push({ nokkel: "feil.fordeling.fantIkkeBonden", verdier: { bonde: handle } })
      } else {
        medbonder.push({ id: bonde.id, handle: bonde.handle, merke: bonde.merke, prosent: prosentFor.get(handle)! })
      }
    }
    const sum = medbonder.reduce((s, b) => s + b.prosent, 0)
    if (sum > 100) {
      mangler.push({ nokkel: "feil.fordeling.over100", verdier: { prosent: sum } })
    }

    const { sorter } = await lesGrunnlag(container, d)

    // En medbonde som tas ut, kan ikke ha sorter i droppet, og ingen kan vente på å hente hos henne.
    const nyeIder = new Set(medbonder.map((b) => b.id))
    const uttattIder = d.medbonder.map((m) => m.bonde_id).filter((id) => !nyeIder.has(id))
    const uttatte = await lesBonder(container, uttattIder)
    for (const id of uttattIder) {
      const antall = sorter.filter((s) => s.eier_id === id).length
      if (antall) {
        const bonde = uttatte.find((b) => b.id === id)?.merke ?? id
        mangler.push({ nokkel: "feil.fordeling.harSorter", verdier: { bonde, antall } })
      }
    }
    const henting = await hentestederForUttatte(container, d, uttatte)
    mangler.push(...henting.mangler)

    // Felles: bare sorter uten eier. Står en sort to ganger, telles den én gang.
    const sortFor = new Map(sorter.map((s) => [s.vare_id, s]))
    const felles = [...new Set(inn.felles)]
    for (const vare_id of felles) {
      const sort = sortFor.get(vare_id)
      if (!sort) {
        mangler.push({ nokkel: "feil.fordeling.ikkeSort" })
      } else if (sort.eier_id) {
        mangler.push({ nokkel: "feil.fordeling.fellesHarEier", verdier: { sort: sort.navn } })
      }
    }
    if (mangler.length) {
      throw feilAv(MedusaError.Types.INVALID_DATA, mangler)
    }

    // Loggen har fordelingen før og etter, med adressene til bøndene og navnene på sortene.
    const tidligere = await lesBonder(container, d.medbonder.map((m) => m.bonde_id))
    const handleFor = new Map([...tidligere, ...medbonder].map((b) => [b.id, b.handle]))
    const somLogg = (m: { bonde_id: string; prosent: number }[], f: string[]) => ({
      medbonder: m.map((x) => ({ bonde: handleFor.get(x.bonde_id) ?? x.bonde_id, prosent: x.prosent })),
      felles: f.map((vare_id) => sortFor.get(vare_id)?.navn ?? vare_id),
    })
    const for_: Rader = {
      medbonder: d.medbonder.map(({ id, bonde_id, prosent }) => ({ id, bonde_id, prosent })),
      felles: sorter.filter((s) => s.felles).map((s) => s.vare_id),
    }
    const nye = { medbonder: medbonder.map((b) => ({ bonde_id: b.id, prosent: b.prosent })), felles }
    return new StepResponse({
      dropp_id: d.id,
      for: for_,
      nye,
      hentesteder_av: henting.av,
      logg: { for: somLogg(for_.medbonder, for_.felles), etter: somLogg(nye.medbonder, nye.felles) },
    })
  }
)

// Sortene som skifter mellom felles og ikke felles, fra den ene listen til den andre.
const fellesendringer = (fra: string[], til: string[]) => [
  ...til.filter((id) => !fra.includes(id)).map((id) => ({ id, felles: true })),
  ...fra.filter((id) => !til.includes(id)).map((id) => ({ id, felles: false })),
]

// Bytter ut medbøndene i droppet, og merker sortene som er felles. Går noe galt senere i arbeidsflyten, settes det
// gamle tilbake.
const erstattFordelingStep = createStep(
  "erstatt-fordeling",
  async (plan: Pick<Plan, "dropp_id" | "for" | "nye" | "hentesteder_av">, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    await droppene.deleteMedbondes(plan.for.medbonder.map((m) => m.id))
    if (plan.hentesteder_av.length) {
      await droppene.updateHentesteds(plan.hentesteder_av.map((id) => ({ id, aktiv: false })))
    }
    const medbonder = await droppene.createMedbondes(plan.nye.medbonder.map((m) => ({ dropp_id: plan.dropp_id, ...m })))
    const endres = fellesendringer(plan.for.felles, plan.nye.felles)
    if (endres.length) {
      await droppene.updateDroppvares(endres)
    }
    return new StepResponse(
      { medbonder: medbonder.length, felles: plan.nye.felles.length },
      {
        for: plan.for,
        dropp_id: plan.dropp_id,
        hentesteder_av: plan.hentesteder_av,
        nye: { medbonder: medbonder.map((m) => m.id), felles: plan.nye.felles },
      }
    )
  },
  async (angre, { container }) => {
    if (!angre) {
      return
    }
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    await droppene.deleteMedbondes(angre.nye.medbonder)
    await droppene.createMedbondes(angre.for.medbonder.map((m) => ({ ...m, dropp_id: angre.dropp_id })))
    const endres = fellesendringer(angre.nye.felles, angre.for.felles)
    if (endres.length) {
      await droppene.updateDroppvares(endres)
    }
    if (angre.hentesteder_av.length) {
      await droppene.updateHentesteds(angre.hentesteder_av.map((id) => ({ id, aktiv: true })))
    }
  }
)

// Id-en til droppet, til låsen. Hvem som får endre, kontrolleres når fordelingen planlegges, under låsen.
const finnDroppetForFordelingStep = createStep("finn-droppet-for-fordeling", async ({ handle }: { handle: string }, { container }) => {
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "dropp", fields: ["id"], filters: { handle } })
  if (!data[0]) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppet")
  }
  return new StepResponse(data[0].id)
})

// Fordelingen lagres under låsen på droppets lager, den samme som endringer i droppet og kassen tar
// (src/workflows/kasse/fullfor-brett.ts). To lagringer samtidig blander da ikke medbøndene og de felles sortene fra
// hver sin, og en medbonde kan ikke legge inn en sort mens hovedbonden tar henne ut.
export const settFordelingWorkflow = createWorkflow(
  "sett-fordeling",
  (inn: Fordelingsinn & Hvem & { handle: string }) => {
    const dropp_id = finnDroppetForFordelingStep(inn)
    const las = transform({ dropp_id }, ({ dropp_id }) => lagerlas(dropp_id))
    acquireLockStep({ key: las, timeout: 30, ttl: 120, executeOnSubWorkflow: true })
    const plan = planleggFordelingStep(inn)
    const svar = erstattFordelingStep(plan)
    loggEndringStep(
      transform({ inn, plan }, ({ inn, plan }) => ({
        bonde_id: inn.bonde_id,
        kilde: inn.kilde,
        nokkel_id: inn.nokkel_id,
        handling: "fordeling",
        mal_type: "dropp",
        mal_id: plan.dropp_id,
        for: plan.logg.for,
        etter: plan.logg.etter,
      }))
    )
    releaseLockStep({ key: las, executeOnSubWorkflow: true })
    return new WorkflowResponse(svar)
  }
)

// DROPPENE EN BONDE ER MEDBONDE I, så hun finner rapporten fra oversikten sin.
const lesMedbondeDroppStep = createStep("les-medbonde-dropp", async ({ bonde_id }: { bonde_id: string }, { container }) => {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "medbonde",
    fields: ["dropp.handle", "dropp.navn", "dropp.status", "dropp.sendes", "dropp.bonde.handle", "dropp.bonde.merke"],
    filters: { bonde_id },
  })
  const rader = data as unknown as ({ dropp: { handle: string; navn: string; status: string; sendes: string; bonde: { handle: string; merke: string } | null } | null } | null)[]
  return new StepResponse(
    rader.flatMap((m) =>
      m?.dropp
        ? [
            {
              handle: m.dropp.handle,
              navn: m.dropp.navn,
              status: m.dropp.status,
              sendes: m.dropp.sendes,
              hovedbonde: m.dropp.bonde ? { handle: m.dropp.bonde.handle, merke: m.dropp.bonde.merke } : null,
            },
          ]
        : []
    )
  )
})

export const lesMedbondeDroppWorkflow = createWorkflow("les-medbonde-dropp", (inn: { bonde_id: string }) => {
  return new WorkflowResponse(lesMedbondeDroppStep(inn))
})
