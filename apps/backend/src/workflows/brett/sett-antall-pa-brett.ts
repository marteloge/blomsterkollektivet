import { z } from "@medusajs/framework/zod"
import { MedusaError, PromotionActions } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import type { MedusaContainer } from "@medusajs/framework/types"
import {
  acquireLockStep,
  addToCartWorkflow,
  deleteLineItemsWorkflow,
  releaseLockStep,
  updateCartPromotionsWorkflow,
  updateLineItemInCartWorkflow,
} from "@medusajs/medusa/core-flows"
import { feilKoder, lesBrettgrunnlag, lesIgjen, pluggerPerSort, riktigeKoder } from "../../lib/brett"
import { kanBestilles } from "../../lib/fase"
import { feil } from "../../lib/tekster"
import { valider } from "../../lib/valider"

export const antallSkjema = z.object({
  vare_id: z.string().min(1),
  // For en sort: antall plugger. For en pakke: antall pakker. Null tar varen bort.
  antall: z.number().int().nonnegative(),
})

type AntallInn = z.input<typeof antallSkjema> & { cart_id: string }

// LÅSEN PÅ HANDLEKURVEN: endringene i brettet tar den samme låsen som kassen holder mens brettet blir en ordre
// (src/workflows/kasse/fullfor-brett.ts), med handlekurvens id som nøkkel. Ellers kunne en endring komme midt i
// fullføringen, etter at beløpet er kontrollert, og Medusa ville slettet betalingen som alt var godkjent. Låsen tas før
// brettet leses, så et brett som er kjøpt imens, finnes ikke lenger (feil.fantIkkeBrettet).
// rettRabattPaBrettWorkflow tar ikke låsen selv, for den kjøres inne i arbeidsflyter som alt holder den, og låsen kan
// ikke tas to ganger.
export const brettlas = (cart_id: string) => ({ key: cart_id, timeout: 30, ttl: 120, executeOnSubWorkflow: true })

// Bestemmer hva som skal gjøres med handlekurven, og stopper det som bryter reglene i droppet:
// droppet må være åpent, en sort selges i hele enheter, og det må være nok plugger igjen.
const planleggBrettendringStep = createStep("planlegg-brettendring", async (inn: AntallInn, { container }) => {
  const { vare_id, antall } = valider(antallSkjema, inn)
  const g = await lesBrettgrunnlag(container, inn.cart_id)
  if (!g || g.ferdig) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
  }
  if (!kanBestilles(g.dropp)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.ikkeApent")
  }
  const vare = g.dropp.varer.find((v) => v.id === vare_id)
  if (!vare) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.ikkeIDroppet")
  }
  if (vare.type === "sort" && antall % g.dropp.enhet !== 0) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.heleEnheterAvSort", { vare: vare.navn, enhet: g.dropp.enhet })
  }

  const linje = g.linjer.find((l) => l.vare.id === vare.id)
  const handling =
    antall === (linje?.antall ?? 0) ? "ingen" : !linje ? "legg-til" : antall === 0 ? "fjern" : "endre"

  // Lageret: pluggene i pakkene regnes med, for en pakke trekker fra de samme pluggene som sortene.
  // Bare når det blir flere. Å ta bort noe er alltid lov.
  if (antall > (linje?.antall ?? 0)) {
    const etter = [...g.linjer.filter((l) => l !== linje), { vare, antall }]
    const bruk = pluggerPerSort(etter)
    const igjen = await lesIgjen(container, g)
    const berorte = vare.type === "sort" ? [vare.id] : vare.innhold.map((i) => i.vare_id)
    for (const sort_id of berorte) {
      const finnes = igjen.get(sort_id) ?? 0
      if ((bruk.get(sort_id) ?? 0) > finnes) {
        const navn = g.dropp.varer.find((v) => v.id === sort_id)?.navn ?? ""
        throw feil(MedusaError.Types.NOT_ALLOWED, "feil.bareIgjen", { antall: finnes, vare: navn })
      }
    }
  }

  return new StepResponse({ handling, variant_id: vare.variant_id, linje_id: linje?.linje_id ?? "", antall })
})

// Leser brettet slik det er etter endringen, og finner kodene det skal ha: rabattrinnets, og rabattkoden kunden har
// lagt på (metadata.rabattkode) når den gjelder nå. Koden kontrolleres på nytt hver gang (src/lib/rabattkode.ts).
const finnRabattkodeStep = createStep("finn-rabattkode", async ({ cart_id }: { cart_id: string }, { container }) => {
  const g = await lesBrettgrunnlag(container, cart_id)
  if (!g || g.ferdig) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
  }
  const na = Date.now()
  return new StepResponse({ koder: riktigeKoder(g, na), endres: feilKoder(g, na) })
})

// Retter rabatten på et brett: rabattrinnet etter antallet plugger, og rabattkoden etter reglene. Brukt når brettet
// blir et tillegg til en bestilling, for da teller pluggene i bestillingen med (src/workflows/kasse/tillegg.ts), når
// kunden legger på eller tar bort en rabattkode (rabattkode.ts), og når brettet leses og kodene ikke stemmer lenger
// (koden er stoppet, eller droppet er gått over i sluttsalget).
export const rettRabattPaBrettWorkflow = createWorkflow("rett-rabatt-pa-brett", function (inn: { cart_id: string }) {
  const rabatt = finnRabattkodeStep(inn)
  when({ rabatt }, ({ rabatt }) => rabatt.endres).then(() => {
    updateCartPromotionsWorkflow.runAsStep({
      input: transform({ inn, rabatt }, ({ inn, rabatt }) => ({
        cart_id: inn.cart_id,
        promo_codes: rabatt.koder,
        action: PromotionActions.REPLACE,
      })),
    })
  })
  return new WorkflowResponse(transform({ inn }, ({ inn }) => ({ id: inn.cart_id })))
})

// Retter kodene når brettet leses (GET /store/brett/:id og /kasse) og før kortbetalingen startes, under låsen.
export const rettBrettetWorkflow = createWorkflow("rett-brettet", function (inn: { cart_id: string }) {
  acquireLockStep(transform({ inn }, ({ inn }) => brettlas(inn.cart_id)))
  rettRabattPaBrettWorkflow.runAsStep({ input: inn })
  releaseLockStep({ key: inn.cart_id, executeOnSubWorkflow: true })
  return new WorkflowResponse(transform({ inn }, ({ inn }) => ({ id: inn.cart_id })))
})

// Kodene på brettet stemmer ikke lenger (rabattkoden er stoppet, eller droppet er gått over i sluttsalget, så koden
// kunden la på, gjelder nå). Da rettes de, så summen kunden ser, er den hun skal betale. Et brett som ikke kan
// bestilles eller er kjøpt, får stå.
export async function rettKodeneVedBehov(container: MedusaContainer, cart_id: string) {
  const g = await lesBrettgrunnlag(container, cart_id)
  if (!g || g.ferdig || !kanBestilles(g.dropp) || !feilKoder(g)) {
    return false
  }
  await rettBrettetWorkflow(container).run({ input: { cart_id } })
  return true
}

// Setter hvor mye kunden har av én vare på brettet, og retter rabatten etter det nye antallet plugger.
export const settAntallPaBrettWorkflow = createWorkflow("sett-antall-pa-brett", function (inn: AntallInn) {
  acquireLockStep(transform({ inn }, ({ inn }) => brettlas(inn.cart_id)))
  const plan = planleggBrettendringStep(inn)

  when({ plan }, ({ plan }) => plan.handling === "legg-til").then(() => {
    addToCartWorkflow.runAsStep({
      input: transform({ inn, plan }, ({ inn, plan }) => ({
        cart_id: inn.cart_id,
        items: [{ variant_id: plan.variant_id, quantity: plan.antall }],
      })),
    })
  })
  when({ plan }, ({ plan }) => plan.handling === "endre").then(() => {
    updateLineItemInCartWorkflow.runAsStep({
      input: transform({ inn, plan }, ({ inn, plan }) => ({
        cart_id: inn.cart_id,
        item_id: plan.linje_id,
        update: { quantity: plan.antall },
      })),
    })
  })
  when({ plan }, ({ plan }) => plan.handling === "fjern").then(() => {
    deleteLineItemsWorkflow.runAsStep({
      input: transform({ inn, plan }, ({ inn, plan }) => ({ cart_id: inn.cart_id, ids: [plan.linje_id] })),
    })
  })

  const rabatt = finnRabattkodeStep({ cart_id: inn.cart_id })
  when({ rabatt }, ({ rabatt }) => rabatt.endres).then(() => {
    updateCartPromotionsWorkflow.runAsStep({
      input: transform({ inn, rabatt }, ({ inn, rabatt }) => ({
        cart_id: inn.cart_id,
        promo_codes: rabatt.koder,
        action: PromotionActions.REPLACE,
      })),
    })
  })

  releaseLockStep({ key: inn.cart_id, executeOnSubWorkflow: true })
  return new WorkflowResponse(transform({ inn }, ({ inn }) => ({ id: inn.cart_id })))
})
