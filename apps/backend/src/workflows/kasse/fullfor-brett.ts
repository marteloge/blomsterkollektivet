import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { acquireLockStep, completeCartWorkflow, releaseLockStep } from "@medusajs/medusa/core-flows"
import { knyttOrdreTilDropp, VILKARSVERSJON } from "../../lib/kasse"
import { tilleggTil } from "../../lib/ordre"
import { feil } from "../../lib/tekster"

// SISTE TRINN I KASSEN: kunden har godtatt vilkårene og betalt. Brettet blir en ordre.
//
// Medusas egen fullføring (completeCartWorkflow) gjør jobben. Er handlekurven alt en ordre, gir den tilbake den samme
// ordren. Den låser handlekurven, men Medusa (2.25) hopper over låsen når den kjører inne i en annen arbeidsflyt, slik
// den gjør her. Derfor låser vi handlekurven selv, med id-en som nøkkel slik Medusa gjør (også betalingshendelser fra en
// betalingsleverandør bruker den nøkkelen), før noe leses eller skrives.
// Et dobbelt trykk venter da på det første og får den samme ordren. Reglene i droppet, lageret, frakten og
// betalingsmåten kontrolleres i fullføringen, mens låsene holdes (src/workflows/hooks/kontroller-brett.ts).
// Etterpå lenkes ordren til droppet, med selgeren og nøkkelen til kvitteringen (knyttOrdreTilDropp i src/lib/kasse.ts).
// Det skjer mens låsen på droppets lager holdes: regelen om én bestilling per kunde per dropp leser bestillingene
// gjennom den lenken (src/lib/tillegg.ts), så den neste som kommer, må se denne.
//
// Er brettet et tillegg til en bestilling, låses også bestillingen, med samme nøkkel som «pakket» og «sendt» bruker
// (src/workflows/ordre/ordre.ts). Da kan ikke bonden pakke bestillingen mens tillegget blir lagt inn.

type Inn = { cart_id: string; kunde_id?: string }

// Låsen på lageret i et dropp. Kassen holder den mens brettet blir en ordre og pluggene reserveres. Den som endrer
// lageret i et dropp som er lagt ut, tar den samme låsen, så de to aldri skjer samtidig. Den tas etter låsen på
// handlekurven, aldri før, så to låser aldri venter på hverandre.
export const lagerlas = (dropp_id: string) => `dropp-lager-${dropp_id}`

// Låsen på én bestilling. Rekkefølgen er alltid handlekurven, bestillingen, lageret.
export const ordrelasFor = (order_id: string) => `ordre-${order_id}`

type Metadata = Record<string, unknown> | null

const forberedFullforingStep = createStep(
  "forbered-fullforing",
  async (inn: Inn, { container }) => {
    const { data: kurver } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "cart",
      fields: ["id", "email", "completed_at", "metadata", "customer_id", "customer.has_account", "dropp.id", "shipping_methods.id"],
      filters: { id: inn.cart_id },
    })
    const kurv = kurver[0]
    if (!kurv?.dropp || (kurv.customer?.has_account && kurv.customer_id !== inn.kunde_id)) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
    }
    const dropp_id = kurv.dropp.id
    const tillegg_til = tilleggTil(kurv.metadata)
    // Alt kjøpt: Medusa gir tilbake ordren som ble laget.
    if (kurv.completed_at) {
      return new StepResponse({ dropp_id, tillegg_til }, null)
    }
    if (!kurv.email || !(kurv.shipping_methods ?? []).length) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.ikkeLevering")
    }
    // Når og hvilke vilkår kunden godtok. Følger handlekurven over på ordren. Skrives rett på handlekurven:
    // updateCartWorkflow ville regnet brettet på nytt og laget betalingen om igjen.
    const forrige = (kurv.metadata ?? null) as Metadata
    await container.resolve(Modules.CART).updateCarts([
      {
        id: kurv.id,
        metadata: { ...(forrige ?? {}), vilkar: VILKARSVERSJON, vilkar_godtatt_at: new Date().toISOString() },
      },
    ])
    return new StepResponse({ dropp_id, tillegg_til }, { id: kurv.id, metadata: forrige })
  },
  async (forrige, { container }) => {
    if (!forrige) {
      return
    }
    await container.resolve(Modules.CART).updateCarts([{ id: forrige.id, metadata: forrige.metadata }])
  }
)

// Gjøres det to ganger, skjer ingenting andre gang. Derfor ingen kompensasjon.
const knyttOrdreStep = createStep("knytt-ordre", async ({ order_id }: { order_id: string }, { container }) => {
  await knyttOrdreTilDropp(container, order_id)
  return new StepResponse(undefined)
})

export const fullforBrettWorkflow = createWorkflow("fullfor-brett", (inn: Inn) => {
  acquireLockStep({ key: inn.cart_id, timeout: 30, ttl: 120, executeOnSubWorkflow: true }).config({
    name: "las-handlekurven",
  })
  const { dropp_id, tillegg_til } = forberedFullforingStep(inn)
  const ordrelas = transform({ tillegg_til }, ({ tillegg_til }) => ordrelasFor(tillegg_til ?? ""))
  when("las-bestillingen", { tillegg_til }, ({ tillegg_til }) => !!tillegg_til).then(() => {
    acquireLockStep({ key: ordrelas, timeout: 30, ttl: 120, executeOnSubWorkflow: true }).config({ name: "las-bestillingen" })
  })
  const las = transform({ dropp_id }, ({ dropp_id }) => lagerlas(dropp_id))
  acquireLockStep({ key: las, timeout: 30, ttl: 120, executeOnSubWorkflow: true }).config({ name: "las-droppets-lager" })
  const ordre = completeCartWorkflow.runAsStep({
    input: transform({ inn }, ({ inn }) => ({ id: inn.cart_id })),
  })
  knyttOrdreStep(transform({ ordre }, ({ ordre }) => ({ order_id: ordre.id })))
  releaseLockStep({ key: las, executeOnSubWorkflow: true }).config({ name: "slipp-droppets-lager" })
  when("slipp-bestillingen", { tillegg_til }, ({ tillegg_til }) => !!tillegg_til).then(() => {
    releaseLockStep({ key: ordrelas, executeOnSubWorkflow: true }).config({ name: "slipp-bestillingen" })
  })
  releaseLockStep({ key: inn.cart_id, executeOnSubWorkflow: true }).config({ name: "slipp-handlekurven" })
  return new WorkflowResponse({ order_id: ordre.id })
})
