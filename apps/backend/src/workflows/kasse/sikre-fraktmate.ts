import type { BigNumberInput } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN, MedusaError, Modules } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  acquireLockStep,
  createShippingOptionsWorkflow,
  releaseLockStep,
  updateShippingOptionsWorkflow,
} from "@medusajs/medusa/core-flows"
import { LAND, VALUTA } from "../../lib/butikk"
import { FRAKTLEVERANDOR } from "../../lib/kasse"
import { feil } from "../../lib/tekster"

// FRAKTEN SOM FRAKTMÅTE. Bonden setter frakten på droppet (dropp.frakt, i kroner med merverdiavgift). I Medusa blir den
// en fraktmåte med fast pris, én per dropp, i en sone for Norge på bondens eget lagersted. Fraktmåten peker på droppet
// med data.dropp_id, og kontrollen før kjøp krever at brettet har nettopp den (src/lib/kasse.ts, kontrollerFrakt).
//
// Fraktmåten lages første gang noen går til kassen i droppet, og prisen rettes her hvis frakten på droppet er endret.
// Da trenger ikke arbeidsflytene som lager og endrer dropp, å vite om frakt i Medusa. Lagerstedet låses mens det
// skjer, så to kunder som kommer samtidig ikke lager to.
//
// Et tillegg til en bestilling kunden alt har i droppet, sendes i samme pakke og har ingen ny frakt
// (src/lib/tillegg.ts). Det har sin egen fraktmåte per dropp, til 0 kr og merket data.tillegg. Kontrollen før kjøp
// krever at et tillegg har den, og at et vanlig brett ikke har den.
//
// HENT SELV (src/lib/hentested.ts). Har droppet hentesteder, kan kunden hente i stedet for å få det sendt. Det er én
// fraktmåte til per dropp, «Hent selv: <dropp>», til 0 kr og merket data.henting, i et eget leveringssett av typen
// pickup på hovedbondens lagersted, der varene ligger og pakkes. Hvilket hentested kunden valgte, står på fraktlinjen
// (shipping_method.data.hentested_id), og kontrollen før kjøp godtar 0 kr bare med et aktivt sted i droppet.

type Inn = { dropp_id: string; tillegg?: boolean; henting?: boolean }

// Leveringssettet for sending og for henting. Admin i Medusa kjenner bare igjen henting når typen er nøyaktig pickup.
type Setttype = "shipping" | "pickup"

type Grunnlag = {
  dropp_id: string
  tillegg: boolean
  henting: boolean
  navn: string
  sendes: string
  frakt: number
  lagersted_id: string
  fraktprofil_id: string
}

const lesFraktgrunnlagStep = createStep("les-fraktgrunnlag", async ({ dropp_id, tillegg, henting }: Inn, { container }) => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: droppene } = await query.graph({
    entity: "dropp",
    fields: ["id", "navn", "sendes", "frakt", "bonde.stock_location.id"],
    filters: { id: dropp_id },
  })
  const dropp = droppene[0]
  if (!dropp?.bonde?.stock_location) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppet")
  }
  // Varene i droppene har standardprofilen (src/workflows/dropp/opprett-dropp.ts), og fraktmåten må ha den samme.
  const { data: profiler } = await query.graph({
    entity: "shipping_profile",
    fields: ["id", "type"],
  })
  const profil = profiler.find((p) => p.type === "default") ?? profiler[0]
  const grunnlag: Grunnlag = {
    dropp_id: dropp.id,
    tillegg: !!tillegg,
    // Et tillegg er alltid i pakken fra før, også når bestillingen hentes.
    henting: !tillegg && !!henting,
    navn: dropp.navn,
    sendes: dropp.sendes,
    frakt: tillegg || henting ? 0 : MathBN.convert(dropp.frakt as BigNumberInput).toNumber(),
    lagersted_id: dropp.bonde.stock_location.id,
    fraktprofil_id: profil.id,
  }
  return new StepResponse(grunnlag)
})

type Laget = { lagersted_id: string; leverandor: boolean; sett_id: string | null }

// Lagerstedet må kunne sende med den manuelle leverandøren, og ha et leveringssett med en sone for Norge, ett for
// sending og ett for henting. Lages bare det som mangler. Feiler noe senere i arbeidsflyten, tas det som ble laget her,
// bort igjen. Navnene på leveringssett og soner er unike i Medusa, så settet for henting heter henting-<lagersted>.
const sikreFraktsoneStep = createStep(
  "sikre-fraktsone",
  async ({ lagersted_id, type }: { lagersted_id: string; type: Setttype }, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const link = container.resolve(ContainerRegistrationKeys.LINK)
    const { data: steder } = await query.graph({
      entity: "stock_location",
      fields: [
        "id", "fulfillment_providers.id",
        "fulfillment_sets.id", "fulfillment_sets.type",
        "fulfillment_sets.service_zones.id", "fulfillment_sets.service_zones.geo_zones.country_code",
      ],
      filters: { id: lagersted_id },
    })
    const sted = steder[0]
    const laget: Laget = { lagersted_id, leverandor: false, sett_id: null }

    if (!(sted.fulfillment_providers ?? []).some((p) => p?.id === FRAKTLEVERANDOR)) {
      await link.create({
        [Modules.STOCK_LOCATION]: { stock_location_id: lagersted_id },
        [Modules.FULFILLMENT]: { fulfillment_provider_id: FRAKTLEVERANDOR },
      })
      laget.leverandor = true
    }

    const sone = (sted.fulfillment_sets ?? [])
      .filter((sett) => sett?.type === type)
      .flatMap((sett) => sett?.service_zones ?? [])
      .find((s) => (s?.geo_zones ?? []).some((g) => g?.country_code === LAND))
    if (sone) {
      return new StepResponse({ service_zone_id: sone.id }, laget)
    }

    const navn = `${type === "pickup" ? "henting" : "frakt"}-${lagersted_id}`
    const sett = await container.resolve(Modules.FULFILLMENT).createFulfillmentSets({
      name: navn,
      type,
      service_zones: [{ name: `${navn}-${LAND}`, geo_zones: [{ type: "country", country_code: LAND }] }],
    })
    laget.sett_id = sett.id
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: lagersted_id },
      [Modules.FULFILLMENT]: { fulfillment_set_id: sett.id },
    })
    return new StepResponse({ service_zone_id: sett.service_zones[0].id }, laget)
  },
  async (laget, { container }) => {
    if (!laget) {
      return
    }
    const link = container.resolve(ContainerRegistrationKeys.LINK)
    if (laget.sett_id) {
      await link.dismiss({
        [Modules.STOCK_LOCATION]: { stock_location_id: laget.lagersted_id },
        [Modules.FULFILLMENT]: { fulfillment_set_id: laget.sett_id },
      })
      await container.resolve(Modules.FULFILLMENT).deleteFulfillmentSets([laget.sett_id])
    }
    if (laget.leverandor) {
      await link.dismiss({
        [Modules.STOCK_LOCATION]: { stock_location_id: laget.lagersted_id },
        [Modules.FULFILLMENT]: { fulfillment_provider_id: FRAKTLEVERANDOR },
      })
    }
  }
)

// Droppets fraktmåte i sonen, og prisen den har nå. Fraktmåtene for tillegg og for henting er egne.
const finnFraktmateStep = createStep(
  "finn-fraktmate",
  async (
    {
      dropp_id,
      tillegg,
      henting,
      service_zone_id,
    }: { dropp_id: string; tillegg: boolean; henting: boolean; service_zone_id: string },
    { container }
  ) => {
    const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "shipping_option",
      fields: ["id", "data", "prices.amount", "prices.currency_code"],
      filters: { service_zone_id },
    })
    // prices er et felt Medusa lager gjennom lenken til prissettet (shipping_option_price_set). Typene kjenner det ikke.
    const fraktmate = data.find(
      (f) => f.data?.dropp_id === dropp_id && (f.data?.tillegg === true) === tillegg && (f.data?.henting === true) === henting
    ) as
      | { id: string; prices?: ({ amount: unknown; currency_code: string } | null)[] }
      | undefined
    const priser = fraktmate?.prices ?? []
    const pris = priser.find((p) => p?.currency_code === VALUTA)
    return new StepResponse({
      id: fraktmate?.id ?? null,
      pris: pris ? MathBN.convert(pris.amount as BigNumberInput).toNumber() : null,
      priser: priser.length,
    })
  }
)

export const sikreFraktmateWorkflow = createWorkflow("sikre-fraktmate", (inn: Inn) => {
  const g = lesFraktgrunnlagStep(inn)
  const lasenokkel = transform({ g }, ({ g }) => `fraktmate-${g.lagersted_id}`)
  // Arbeidsflyten kjører alltid inne i kassen (forberedKasseWorkflow og leggTilFraktPaTilleggWorkflow). Uten
  // executeOnSubWorkflow hopper Medusa over låsen, og to kunder i samme dropp kunne laget hver sin fraktmåte.
  acquireLockStep({ key: lasenokkel, timeout: 10, ttl: 60, executeOnSubWorkflow: true })
  const { service_zone_id } = sikreFraktsoneStep(
    transform({ g }, ({ g }) => ({ lagersted_id: g.lagersted_id, type: (g.henting ? "pickup" : "shipping") as Setttype }))
  )
  const funnet = finnFraktmateStep(
    transform({ g, service_zone_id }, ({ g, service_zone_id }) => ({
      dropp_id: g.dropp_id,
      tillegg: g.tillegg,
      henting: g.henting,
      service_zone_id,
    }))
  )

  const laget = when("lag-fraktmate", { funnet }, ({ funnet }) => !funnet.id).then(() =>
    createShippingOptionsWorkflow.runAsStep({
      input: transform({ g, service_zone_id }, ({ g, service_zone_id }) => [
        {
          name: g.tillegg ? `I pakken fra før: ${g.navn}` : g.henting ? `Hent selv: ${g.navn}` : `Frakt: ${g.navn}`,
          service_zone_id,
          shipping_profile_id: g.fraktprofil_id,
          provider_id: FRAKTLEVERANDOR,
          price_type: "flat" as const,
          prices: [{ currency_code: VALUTA, amount: g.frakt }],
          type: g.tillegg
            ? { label: "Tillegg", description: g.sendes, code: "tillegg" }
            : g.henting
              ? { label: "Hent selv", description: g.sendes, code: "henting" }
              : { label: "Frakt", description: g.sendes, code: "frakt" },
          data: g.tillegg
            ? { dropp_id: g.dropp_id, tillegg: true }
            : g.henting
              ? { dropp_id: g.dropp_id, henting: true }
              : { dropp_id: g.dropp_id },
          rules: [
            { attribute: "enabled_in_store", operator: "eq" as const, value: "true" },
            { attribute: "is_return", operator: "eq" as const, value: "false" },
          ],
        },
      ]),
    })
  )

  // Frakten på droppet er endret siden fraktmåten ble laget. Prisene byttes ut med den ene som gjelder.
  when("rett-fraktpris", { funnet, g }, ({ funnet, g }) => !!funnet.id && (funnet.pris !== g.frakt || funnet.priser !== 1))
    .then(() =>
      updateShippingOptionsWorkflow.runAsStep({
        input: transform({ funnet, g }, ({ funnet, g }) => [
          { id: funnet.id!, prices: [{ currency_code: VALUTA, amount: g.frakt }] },
        ]),
      })
    )

  releaseLockStep({ key: lasenokkel, executeOnSubWorkflow: true })
  const id = transform({ funnet, laget }, ({ funnet, laget }) => funnet.id ?? laget![0].id)
  return new WorkflowResponse({ shipping_option_id: id })
})
