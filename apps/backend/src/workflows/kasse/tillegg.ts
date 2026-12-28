import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  acquireLockStep,
  addShippingMethodToCartWorkflow,
  createCartWorkflow,
  createRemoteLinkStep,
  releaseLockStep,
  removeShippingMethodFromCartStep,
  updateCartWorkflow,
} from "@medusajs/medusa/core-flows"
import { lesBrettgrunnlag } from "../../lib/brett"
import { kanBestilles } from "../../lib/fase"
import { LAND, VALUTA } from "../../lib/butikk"
import { sammeNokkel } from "../../lib/kasse"
import { feil, sprakFra } from "../../lib/tekster"
import { lesKundeordreMedId, lesPakke } from "../../lib/tillegg"
import { DROPP_MODULE } from "../../modules/dropp"
import { rettRabattPaBrettWorkflow } from "../brett/sett-antall-pa-brett"
import { sikreFraktmateWorkflow } from "./sikre-fraktmate"

// TILLEGG TIL EN BESTILLING (src/lib/tillegg.ts, docs/forste-dropp-betaling.md). Kunden har en betalt bestilling i et
// åpent dropp og vil ha flere plugger. Brettet hun fyller, blir et tillegg: det peker på bestillingen, har samme
// e-post og adresse, og får 0 kr i frakt. Kassen og betalingen er de samme som ellers.
//
//   gjorTilTilleggWorkflow:          lager tilleggsbrettet, eller gjør brettet hun alt har i droppet, til et tillegg
//   leggTilFraktPaTilleggWorkflow:   legger fraktmåten for tillegg på brettet, rett før betalingen

type Inn = {
  // Bestillingen, eller et tidligere tillegg til den.
  order_id: string
  // Den innloggede kontoen, og nøkkelen fra lenken i e-posten. Én av dem må gi tilgang til bestillingen.
  kunde_id?: string
  nokkel?: string
  // Brettet kunden alt har i droppet. Det hun har lagt på det, blir med.
  brett_id?: string
  salgskanal_id: string
  locale?: string | null
}

const finnBestillingForTilleggStep = createStep("finn-bestilling-for-tillegg", async (inn: Inn, { container }) => {
  const spurt = await lesKundeordreMedId(container, inn.order_id)
  const pakke = spurt && (await lesPakke(container, spurt.id))
  const hoved = pakke?.hoved
  // Kontoen som eier bestillingen, eller den som har nøkkelen til bestillingen eller til et av tilleggene.
  const sin = !!inn.kunde_id && !!hoved && hoved.kunde_id === inn.kunde_id
  if (!spurt || !hoved || !(sin || sammeNokkel(spurt.nokkel, inn.nokkel))) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
  }
  // En bestilling som hører til en konto, legger bare den kontoen til på. Ellers kunne lenken i en videresendt
  // e-post brukes til å handle i en annens navn.
  if (hoved.har_konto && !sin) {
    throw feil(MedusaError.Types.UNAUTHORIZED, "feil.kasse.tilleggLoggInn")
  }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: droppene } = await query.graph({
    entity: "dropp",
    fields: ["id", "handle", "status", "frist_at", "stenger_at"],
    filters: { id: hoved.dropp_id! },
  })
  const dropp = droppene[0]
  // hoved.tillegg_til: et tillegg som står alene fordi bestillingen er refundert. Det kan ikke legges til på.
  if (!dropp || !kanBestilles(dropp) || hoved.status !== "betalt" || hoved.tillegg_til) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.tilleggStengt")
  }

  // Brettet hun alt har, brukes når det er et brett i samme dropp som ikke er kjøpt, og ikke hører til en annen konto.
  let brett_id: string | null = null
  let metadata: Record<string, unknown> = {}
  // Frakten brettet alt har fra kassen. Den tas bort: et tillegg har ingen frakt før den til 0 kr legges på.
  let fraktmetoder: string[] = []
  if (inn.brett_id) {
    const g = await lesBrettgrunnlag(container, inn.brett_id)
    const { data: kurver } = g
      ? await query.graph({
          entity: "cart",
          fields: ["id", "metadata", "customer_id", "customer.has_account", "shipping_methods.id"],
          filters: { id: inn.brett_id },
        })
      : { data: [] }
    const kurv = kurver[0]
    if (g && kurv && !g.ferdig && g.dropp.id === dropp.id && (!kurv.customer?.has_account || kurv.customer_id === inn.kunde_id)) {
      brett_id = kurv.id
      metadata = (kurv.metadata ?? {}) as Record<string, unknown>
      fraktmetoder = (kurv.shipping_methods ?? []).flatMap((m) => (m ? [m.id] : []))
    }
  }
  const { data: regioner } = await query.graph({ entity: "region", fields: ["id"], filters: { currency_code: VALUTA } })
  const adresse = { ...hoved.adresse, phone: hoved.adresse.phone ?? undefined, country_code: LAND }
  return new StepResponse({
    dropp_id: dropp.id,
    dropp: dropp.handle,
    brett_id,
    nummer: hoved.nummer,
    fraktmetoder,
    // Eieren får brettet på kontoen sin, også når hun la på det før hun logget inn.
    kunde_id: sin ? inn.kunde_id : undefined,
    // Det brettet skal ha for å være et tillegg: samme e-post og adresse som bestillingen, og pekeren til den.
    felt: {
      email: hoved.epost ?? undefined,
      shipping_address: adresse,
      billing_address: adresse,
      metadata: { ...metadata, tillegg_til: hoved.id, sprak: sprakFra(inn.locale) },
    },
    ny: {
      region_id: regioner[0].id,
      currency_code: VALUTA,
      sales_channel_id: inn.salgskanal_id,
      // Eieren får brettet på kontoen sin. Uten konto finner Medusa kunden uten konto med samme e-post.
      customer_id: sin ? inn.kunde_id : undefined,
    },
  })
})

export const gjorTilTilleggWorkflow = createWorkflow("gjor-til-tillegg", (inn: Inn) => {
  const funnet = finnBestillingForTilleggStep(inn)

  const nytt = when("lag-tilleggsbrett", { funnet }, ({ funnet }) => !funnet.brett_id).then(() => {
    const kurv = createCartWorkflow.runAsStep({
      input: transform({ funnet }, ({ funnet }) => ({ ...funnet.ny, ...funnet.felt })),
    })
    createRemoteLinkStep(
      transform({ funnet, kurv }, ({ funnet, kurv }) => [
        { [DROPP_MODULE]: { dropp_id: funnet.dropp_id }, [Modules.CART]: { cart_id: kurv.id } },
      ])
    )
    return kurv
  })

  when("gjor-brettet-til-tillegg", { funnet }, ({ funnet }) => !!funnet.brett_id).then(() => {
    // Låsen på handlekurven, med samme nøkkel som Medusa og kassen, så brettet ikke endres mens det blir en ordre.
    acquireLockStep({
      key: transform({ funnet }, ({ funnet }) => funnet.brett_id!),
      timeout: 30,
      ttl: 120,
      executeOnSubWorkflow: true,
    })
    updateCartWorkflow.runAsStep({
      input: transform({ funnet }, ({ funnet }) => ({
        id: funnet.brett_id!,
        ...funnet.felt,
        ...(funnet.kunde_id ? { customer_id: funnet.kunde_id } : {}),
      })),
    })
    removeShippingMethodFromCartStep(transform({ funnet }, ({ funnet }) => ({ shipping_method_ids: funnet.fraktmetoder })))
    // Pluggene i bestillingen teller nå med i rabatten, så trinnet kan ha endret seg.
    rettRabattPaBrettWorkflow.runAsStep({
      input: transform({ funnet }, ({ funnet }) => ({ cart_id: funnet.brett_id! })),
    })
    releaseLockStep({ key: transform({ funnet }, ({ funnet }) => funnet.brett_id!), executeOnSubWorkflow: true })
  })

  return new WorkflowResponse(
    transform({ funnet, nytt }, ({ funnet, nytt }) => ({
      brett_id: funnet.brett_id ?? nytt!.id,
      dropp: funnet.dropp,
      nummer: funnet.nummer,
    }))
  )
})

const kontrollerTilleggsbrettStep = createStep("kontroller-tilleggsbrett", async ({ cart_id }: { cart_id: string }, { container }) => {
  const g = await lesBrettgrunnlag(container, cart_id)
  if (!g || g.ferdig || !g.tillegg) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
  }
  if (!g.linjer.length) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.tomt")
  }
  // Hentes bestillingen, hentes tillegget på samme sted. Kunden velger ikke på nytt.
  const bestilling = await lesKundeordreMedId(container, g.tillegg_til!)
  return new StepResponse({ dropp_id: g.dropp.id, hentested_id: bestilling?.hentested_id ?? null })
})

// Fraktmåten for tillegg, til 0 kr, legges på brettet. Butikken gjør det rett før betalingen startes, så summen
// betalingen lages med, er den brettet har når det blir en ordre. Det er ikke her tilgangen kontrolleres: fraktmåten
// er bare gyldig for et brett som består kontrollen av e-post og adresse når det fullføres (src/lib/tillegg.ts).
// Hentes bestillingen, får fraktlinjen bestillingens hentested_id, som kontrollen før kjøp krever.
export const leggTilFraktPaTilleggWorkflow = createWorkflow("legg-til-frakt-pa-tillegg", (inn: { cart_id: string }) => {
  acquireLockStep({ key: inn.cart_id, timeout: 30, ttl: 120, executeOnSubWorkflow: true })
  const { dropp_id, hentested_id } = kontrollerTilleggsbrettStep(inn)
  // Har hun lagt til på bestillingen fra et annet brett i mellomtiden, kan rabattrinnet ha endret seg.
  rettRabattPaBrettWorkflow.runAsStep({ input: inn })
  const { shipping_option_id } = sikreFraktmateWorkflow.runAsStep({
    input: transform({ dropp_id }, ({ dropp_id }) => ({ dropp_id, tillegg: true })),
  })
  addShippingMethodToCartWorkflow.runAsStep({
    input: transform({ inn, shipping_option_id, hentested_id }, ({ inn, shipping_option_id, hentested_id }) => ({
      cart_id: inn.cart_id,
      options: [{ id: shipping_option_id, ...(hentested_id ? { data: { hentested_id } } : {}) }],
    })),
  })
  releaseLockStep({ key: inn.cart_id, executeOnSubWorkflow: true })
  return new WorkflowResponse({ cart_id: inn.cart_id })
})
