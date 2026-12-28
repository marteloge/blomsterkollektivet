import type { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, releaseLockStep } from "@medusajs/medusa/core-flows"
import { lesSluttsalg, sluttsalgTilKjoper } from "../../lib/epost/sluttsalg"
import { fraBonden, lesBondetema } from "../../lib/epost/tema"
import { betalteEposter, butikkadresse, sperredeAdresser } from "../../lib/folging"
import {
  avmeldingForKjoper,
  hvorforIkkeSende,
  ikkeSendt,
  kjopereSomFarKoden,
  lesKjopereISluttsalg,
  velgMottakere,
  type Sendegruppe,
} from "../../lib/kjopervarsel"
import { lesRabattkodegrunnlag } from "../../lib/rabattkode"
import { feilAv } from "../../lib/tekster"
import { sendEpost } from "../../lib/varsel"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"
import { folgingene } from "../folging/felles"
import { sendVelkomstStep } from "../folging/send"
import { lagUtsending, lesSluttsalgsfolgere } from "../folging/utsending"

// BONDEN SENDER RABATTKODEN PÅ E-POST i sluttsalget («Send koden» i kortet «Sluttsalg og rabattkode»). Reglene for når
// og til hvem står i src/lib/kjopervarsel.ts, e-posten i src/lib/epost/sluttsalg.ts.
//
//   Kjøperne får e-posten med en gang, fra bonden, med lenken som legger til på bestillingen med koden, og en lenke
//   som slår av e-post om droppet med ett trykk.
//   Følgerne får den gjennom utsendingene (src/workflows/folging/utsending.ts, typen «sluttsalg»), som sendes med en
//   gang her. Grensen på én e-post om dagen per bonde og stille timer gjelder: da venter den til neste morgen.
//
// Hver gruppe får samme kode én gang. Tidspunktet og antallet lagres på koden før noe sendes, så et nytt trykk, eller
// to trykk samtidig (låsen), aldri sender to ganger. Går noe galt etter at koden er merket, er det bedre at noen ikke
// fikk e-posten enn at noen fikk den to ganger.

type Inn = { handle: string; bonde_id: string }

async function lesKoden(container: MedusaContainer, handle: string, bonde_id: string) {
  const g = await lesRabattkodegrunnlag(container, handle, bonde_id)
  const droppene: DroppService = container.resolve(DROPP_MODULE)
  const [kode] = g.rabattkode ? await droppene.listRabattkodes({ id: g.rabattkode.id }, { take: 1 }) : []
  return { g, kode: kode ?? null }
}

// KORTET: hvor mange som får e-posten i hver gruppe nå (antall, aldri adresser), og når den ble sendt og til hvor
// mange. Null når droppet ikke har noen kode i bruk.
export async function lesKodeutsending(container: MedusaContainer, handle: string, bonde_id: string) {
  const { g, kode } = await lesKoden(container, handle, bonde_id)
  if (!kode) {
    return null
  }
  const kjopere = await lesKjopereISluttsalg(container, g.id)
  const [sperret, folgere, bestilt] = await Promise.all([
    sperredeAdresser(container, kjopere.flatMap((k) => (k.epost ? [k.epost] : []))),
    lesSluttsalgsfolgere(container, kode.id),
    kode.hvem === "alle" ? betalteEposter(container, g.id) : Promise.resolve(new Set<string>()),
  ])
  const valgt = velgMottakere({ kode, kjopere, folgere: folgere?.folgere ?? [], sperret, bestilt })
  const sendt = (at: Date | null, antall: number | null) => (at ? { at, antall: antall ?? 0 } : null)
  return {
    kode: kode.kode,
    hvem: kode.hvem,
    kan_sendes: !hvorforIkkeSende(kode, g),
    kjopere: valgt.kjopere.length,
    // Null når koden bare gjelder kjøperne.
    folgere: kode.hvem === "alle" ? valgt.folgere.length : null,
    sendt_kjopere: sendt(kode.sendt_kjopere_at, kode.sendt_kjopere),
    sendt_folgere: sendt(kode.sendt_folgere_at, kode.sendt_folgere),
  }
}

type Kjoper = { id: string; epost: string; sprak: string; nummer: string; nokkel: string | null }
type Plan = { kode_id: string; grupper: Sendegruppe[]; kjopere: Kjoper[] }

const planleggRabattkodeEpostStep = createStep("planlegg-rabattkode-epost", async (inn: Inn, { container }) => {
  const { g, kode } = await lesKoden(container, inn.handle, inn.bonde_id)
  const grunn = hvorforIkkeSende(kode, g)
  if (grunn || !kode) {
    throw feilAv(MedusaError.Types.NOT_ALLOWED, [grunn ?? { nokkel: "feil.rabattkode.ingenASende" }])
  }
  const grupper = ikkeSendt(kode)
  const kjopere = grupper.includes("kjopere") ? await kjopereSomFarKoden(container, g.id, kode) : []
  return new StepResponse<Plan>({
    kode_id: kode.id,
    grupper,
    kjopere: kjopere.map((k) => ({ id: k.id, epost: k.epost!, sprak: k.sprak, nummer: k.nummer, nokkel: k.nokkel })),
  })
})

// Merker gruppene som sendt før noe sendes. Feiler arbeidsflyten, settes de tilbake.
const merkRabattkodeSendtStep = createStep(
  "merk-rabattkode-sendt",
  async (plan: Plan, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const [forrige] = await droppene.listRabattkodes({ id: plan.kode_id }, { take: 1 })
    const na = new Date()
    await droppene.updateRabattkodes({
      id: plan.kode_id,
      ...(plan.grupper.includes("kjopere") ? { sendt_kjopere_at: na, sendt_kjopere: plan.kjopere.length } : {}),
      ...(plan.grupper.includes("folgere") ? { sendt_folgere_at: na, sendt_folgere: 0 } : {}),
    })
    return new StepResponse(null, {
      id: plan.kode_id,
      sendt_kjopere_at: forrige.sendt_kjopere_at,
      sendt_kjopere: forrige.sendt_kjopere,
      sendt_folgere_at: forrige.sendt_folgere_at,
      sendt_folgere: forrige.sendt_folgere,
    })
  },
  async (forrige, { container }) => {
    if (forrige) {
      await (container.resolve(DROPP_MODULE) as DroppService).updateRabattkodes(forrige)
    }
  }
)

// Kjøperne, hver på sitt språk, i bondens tema og fra bonden. Nøkkelen gjør at samme e-post ikke går to ganger.
const sendRabattkodeTilKjopereStep = createStep("send-rabattkode-til-kjopere", async (plan: Plan, { container }) => {
  if (!plan.kjopere.length) {
    return new StepResponse(0)
  }
  const sluttsalg = await lesSluttsalg(container, plan.kode_id)
  const bonde = sluttsalg ? await lesBondetema(container, { id: sluttsalg.bonde.id }) : null
  if (!sluttsalg || !bonde) {
    return new StepResponse(0)
  }
  const butikk = butikkadresse(container)
  let sendt = 0
  for (const k of plan.kjopere) {
    const av = avmeldingForKjoper(container, k)
    const lenke =
      `${butikk}/bestilling/${encodeURIComponent(k.id)}/legg-til?` +
      new URLSearchParams({ ...(k.nokkel ? { nokkel: k.nokkel } : {}), kode: sluttsalg.kode.kode }).toString()
    // Samtalen på bestillingen, som «Skriv til» i de andre e-postene om bestillingen (src/lib/epost/ordre.ts).
    const skriv = `${butikk}/bestilling/${encodeURIComponent(k.id)}?nokkel=${encodeURIComponent(k.nokkel ?? "")}#skriv`
    const e = sluttsalgTilKjoper(sluttsalg, {
      sprak: k.sprak,
      tema: bonde.tema,
      nummer: k.nummer,
      lenke,
      av: av?.lenke ?? null,
      skriv,
      butikk,
    })
    sendt += await sendEpost(container, "rabattkode.sluttsalg", {
      til: [k.epost],
      emne: e.emne,
      html: e.html,
      tekst: e.tekst,
      ...fraBonden(k.sprak, bonde),
      ...(av ? { headers: av.headers } : {}),
      nokkel: `sluttsalg:${plan.kode_id}:${k.id}`,
    })
  }
  await (container.resolve(DROPP_MODULE) as DroppService).updateRabattkodes({ id: plan.kode_id, sendt_kjopere: sendt })
  return new StepResponse(sendt)
})

// Følgerne: utsendingen med én mottaker per abonnent. Gir mottakerne som skal sendes nå.
const lagRabattkodeUtsendingStep = createStep(
  "lag-rabattkode-utsending",
  async (plan: Plan, { container }) => {
    if (!plan.grupper.includes("folgere")) {
      return new StepResponse<string[], string | null>([], null)
    }
    const utsending_id = await lagUtsending(container, { type: "sluttsalg", kilde_id: plan.kode_id })
    const mottakere = utsending_id
      ? await folgingene(container).listMottakers({ utsending_id, status: "venter" }, { select: ["id"], take: null })
      : []
    await (container.resolve(DROPP_MODULE) as DroppService).updateRabattkodes({
      id: plan.kode_id,
      sendt_folgere: mottakere.length,
    })
    return new StepResponse(
      mottakere.map((m) => m.id),
      utsending_id
    )
  },
  async (utsending_id, { container }) => {
    if (utsending_id) {
      await folgingene(container).deleteUtsendings(utsending_id)
    }
  }
)

export const sendRabattkodeWorkflow = createWorkflow("send-rabattkode", function (inn: Inn) {
  const las = transform({ inn }, ({ inn }) => `send-rabattkode:${inn.handle}`)
  acquireLockStep({ key: las, timeout: 10, ttl: 300 })
  const plan = planleggRabattkodeEpostStep(inn)
  merkRabattkodeSendtStep(plan)
  const kjopere = sendRabattkodeTilKjopereStep(plan)
  const mottakere = lagRabattkodeUtsendingStep(plan)
  // Sender følgernes mottakere med en gang, med de samme reglene som jobben (src/workflows/folging/send.ts).
  sendVelkomstStep(mottakere)
  releaseLockStep({ key: las })
  return new WorkflowResponse({ kjopere, folgere: transform({ mottakere }, ({ mottakere }) => mottakere.length) })
})
