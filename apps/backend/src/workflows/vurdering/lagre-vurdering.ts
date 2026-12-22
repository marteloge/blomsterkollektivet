import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sendNyVurderingTilBonden } from "../../lib/epost/vurdering"
import { feil } from "../../lib/tekster"
import {
  finnInvitasjon,
  lenkestatus,
  lesBondeTilVurdering,
  lesKortene,
  visningsnavn,
  vurderingService,
} from "../../lib/vurdering"
import { nySamtalenokkel, samtaleService } from "../../lib/samtale"
import type { NyVurdering, Vurderingsrad } from "../../modules/vurdering/service"
import type { Vurderingsskjema } from "./skjema"

// VURDERINGEN fra skjemaet på /vurdering/<lenke>. Bare med en gyldig lenke, og bare for det hun kjøpte: kortene og
// sortene i «Kom de fint fram?» må høre til kjøpet, og bildene må være lastet opp med denne lenken.
// Sender hun igjen med samme lenke, endres det hun sendte (i 14 dager etter første gang). Etter det er det låst.
// Snittet for bonden og sortene regnes ut på nytt, og bonden får e-post første gang. En tilbakemelding til bonden
// (tekst_privat) blir første melding i en samtale i innboksen (typen «vurdering»), så hun kan svare kunden der.

type Inn = Vurderingsskjema & { lenke: string }

const kontrollerVurderingStep = createStep("kontroller-vurdering", async (inn: Inn, { container }) => {
  const inv = await finnInvitasjon(container, inn.lenke)
  if (!inv) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.vurdering.fantIkke")
  }
  const { status } = lenkestatus(inv)
  if (status === "utlopt") {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.vurdering.utlopt")
  }
  if (status === "lest") {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.vurdering.kanIkkeEndre")
  }
  const { bonde, sorter, kort } = await lesKortene(container, inv)
  const lov = new Map(kort.map((k) => [`${k.type}:${k.id}`, k]))
  const sett = new Set<string>()
  for (const k of inn.kort) {
    const nokkel = `${k.gjelder_type}:${k.gjelder_id}`
    if (!lov.has(nokkel) || sett.has(nokkel)) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.vurdering.ukjentKort")
    }
    sett.add(nokkel)
  }
  if (!inn.kort.length) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.vurdering.ingenKort")
  }
  const sortnavn = new Map(sorter.map((s) => [s.id, s.navn]))
  if (inn.framkomst.some((f) => inv.runde !== "pakke" || !sortnavn.has(f.sort_id))) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.vurdering.ukjentKort")
  }
  const opplastet = new Set(inv.bilder)
  if (inn.kort.some((k) => k.bilder.some((b) => !opplastet.has(b)))) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.vurdering.ukjentBilde")
  }
  const navn = visningsnavn(inn.fornavn.split(/\s+/)[0], inn.sted)
  const rader: NyVurdering[] = inn.kort.map((k) => ({
    invitasjon_id: inv.id,
    bonde_id: inv.bonde_id,
    kilde_type: inv.kilde_type,
    kilde_id: inv.kilde_id,
    kildenavn: inv.kildenavn,
    kildemaned: inv.kildemaned,
    gjelder_type: k.gjelder_type,
    gjelder_id: k.gjelder_id,
    gjelder_navn: lov.get(`${k.gjelder_type}:${k.gjelder_id}`)!.navn,
    // Avkrysningen gjelder bare bonden.
    aspekter: k.gjelder_type === "bonde" ? [...new Set(k.aspekter)] : [],
    stjerner: k.stjerner,
    syn: k.syn,
    tekst_offentlig: k.syn === "bonde" ? null : k.tekst_offentlig,
    tekst_privat: k.syn === "side" ? null : k.tekst_privat,
    bilder: [...new Set(k.bilder)],
    visningsnavn: navn,
    sprak: inv.sprak,
  }))
  const framkomst = inn.framkomst.length
    ? inn.framkomst.map((f) => ({
        sort_id: f.sort_id,
        navn: sortnavn.get(f.sort_id)!,
        svar: f.svar,
        tekst: f.svar === "fin" ? null : f.tekst,
      }))
    : null
  return new StepResponse({ inv, bonde, rader, framkomst })
})

type Lagre = { invitasjon_id: string; rader: NyVurdering[]; framkomst: Record<string, unknown>[] | null }

const lagreVurderingStep = createStep("lagre-vurdering", async (inn: Lagre, { container }) => {
  const service = vurderingService(container)
  const utfall = await service.lagreSvar(inn.invitasjon_id, inn.rader, inn.framkomst, new Date())
  // Snittet for bonden, og for sortene som er vurdert nå eller var vurdert før.
  const sorter = [...utfall.for, ...utfall.rader].filter((r) => r.gjelder_type === "sort").map((r) => r.gjelder_id)
  const bonde_id = utfall.rader[0]?.bonde_id ?? utfall.for[0]?.bonde_id
  await service.regnSnitt([
    ...(bonde_id ? [{ gjelder_type: "bonde" as const, gjelder_id: bonde_id }] : []),
    ...sorter.map((id) => ({ gjelder_type: "sort" as const, gjelder_id: id })),
  ])
  return new StepResponse({ forste: utfall.forste, rader: utfall.rader })
})

const varsleBondenOmVurderingStep = createStep(
  "varsle-bonden-om-vurdering",
  async (inn: { forste: boolean; invitasjon_id: string; bonde_id: string }, { container }) => {
    if (!inn.forste) {
      return new StepResponse(null)
    }
    const service = vurderingService(container)
    const [inv] = await service.listVurderingInvitasjons({ id: inn.invitasjon_id })
    const rader = await service.listVurderings({ invitasjon_id: inn.invitasjon_id })
    const bonde = await lesBondeTilVurdering(container, inn.bonde_id)
    if (inv && bonde) {
      await sendNyVurderingTilBonden(container, bonde, inv, rader)
    }
    return new StepResponse(null)
  }
)

type Samtaleinn = {
  forste: boolean
  rader: Vurderingsrad[]
  inv: { epost: string; kunde_id: string | null; sprak: Vurderingsrad["sprak"] }
}

// Én samtale per vurdering med tilbakemelding. Endrer hun den senere, står samtalen som den er: det nye ser bonden på
// vurderingen. Første gang får bonden e-post om vurderingen, så jobben sender ikke varsel om den samme meldingen.
const lagVurderingssamtalerStep = createStep(
  "lag-vurderingssamtaler",
  async ({ forste, rader, inv }: Samtaleinn, { container }) => {
    const service = samtaleService(container)
    // Kontoen bare når kjøpet ble gjort av en ekte konto, som i ordregrunnlag (src/lib/samtale.ts). En gjest har også
    // en kunde i Medusa, men ingen kan logge inn som den.
    const { data: kunder } = inv.kunde_id
      ? await container
          .resolve(ContainerRegistrationKeys.QUERY)
          .graph({ entity: "customer", fields: ["id", "has_account"], filters: { id: inv.kunde_id } })
      : { data: [] }
    const kunde_customer_id = kunder[0]?.has_account ? inv.kunde_id : null
    const nye: string[] = []
    for (const v of rader.filter((r) => r.tekst_privat?.trim())) {
      const { samtale, ny } = await service.finnEllerLag(
        {
          bonde_id: v.bonde_id,
          type: "vurdering",
          kontekst_id: v.id,
          emne: `${v.gjelder_navn} · ${v.kildenavn}`,
          kunde_customer_id,
          kunde_epost: inv.epost,
          kunde_navn: v.visningsnavn,
          kunde_sprak: inv.sprak,
          kunde_telefon: null,
          nokkel: nySamtalenokkel(),
        },
        { fra: "kunde", tekst: v.tekst_privat!.trim() },
        { bonden_varslet: forste }
      )
      if (ny) {
        nye.push(samtale.id)
      }
    }
    return new StepResponse(null, nye)
  },
  async (nye, { container }) => {
    if (nye?.length) {
      await samtaleService(container).deleteSamtales(nye)
    }
  }
)

export const lagreVurderingWorkflow = createWorkflow("lagre-vurdering", function (inn: Inn) {
  const kontrollert = kontrollerVurderingStep(inn)
  const lagret = lagreVurderingStep(
    transform({ kontrollert }, ({ kontrollert }) => ({
      invitasjon_id: kontrollert.inv.id,
      rader: kontrollert.rader,
      framkomst: kontrollert.framkomst,
    }))
  )
  lagVurderingssamtalerStep(
    transform({ kontrollert, lagret }, ({ kontrollert, lagret }) => ({
      forste: lagret.forste,
      rader: lagret.rader,
      inv: { epost: kontrollert.inv.epost, kunde_id: kontrollert.inv.kunde_id, sprak: kontrollert.inv.sprak },
    }))
  )
  varsleBondenOmVurderingStep(
    transform({ kontrollert, lagret }, ({ kontrollert, lagret }) => ({
      forste: lagret.forste,
      invitasjon_id: kontrollert.inv.id,
      bonde_id: kontrollert.inv.bonde_id,
    }))
  )
  return new WorkflowResponse(transform({ lagret }, ({ lagret }) => ({ antall: lagret.rader.length })))
})
