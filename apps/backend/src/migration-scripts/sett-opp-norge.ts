import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  createRegionsWorkflow,
  createTaxRegionsWorkflow,
  deleteFulfillmentSetsWorkflow,
  deleteInventoryItemWorkflow,
  deleteProductCategoriesWorkflow,
  deleteProductOptionsWorkflow,
  deleteProductsWorkflow,
  deleteRegionsWorkflow,
  deleteShippingOptionsWorkflow,
  deleteStockLocationsWorkflow,
  deleteTaxRegionsWorkflow,
  updatePricePreferencesWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"
import { LAND, REGION, VALUTA } from "../lib/butikk"

// Setter butikken opp for Norge og norske kroner, og tar bort eksempeldataene startmalen la inn
// (initial-data-seed.ts): fire klesplagg, regionen Europa og lageret i København.
// Bare det startmalen laget, slettes, og det finnes etter navn. Kjøres én gang av «medusa db:migrate».
//
// Merverdiavgift: prisene er med avgift, og satsen er satt til 25 %. Om en bonde ikke er registrert for
// merverdiavgift, må satsen kunne settes per bonde. Det er ikke løst.
const EKSEMPEL = {
  produkter: ["t-shirt", "sweatshirt", "sweatpants", "shorts"],
  kategorier: ["Shirts", "Sweatshirts", "Pants", "Merch"],
  valg: ["Size", "Color"],
  fraktmater: ["Standard Shipping", "Express Shipping"],
  leveringssett: "European Warehouse delivery",
  lagersted: "European Warehouse",
  region: "Europe",
  avgiftsland: ["gb", "de", "dk", "se", "fr", "es", "it"],
}

export default async function settOppNorge({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: regioner } = await query.graph({ entity: "region", fields: ["id", "name"] })
  if (!regioner.some((region) => region.name === REGION)) {
    await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: REGION,
            currency_code: VALUTA,
            countries: [LAND],
            payment_providers: ["pp_system_default"],
            is_tax_inclusive: true,
          },
        ],
      },
    })
    await createTaxRegionsWorkflow(container).run({
      input: [
        {
          country_code: LAND,
          provider_id: "tp_system",
          default_tax_rate: { name: "Merverdiavgift", code: "mva", rate: 25 },
        },
      ],
    })
    logger.info(`Opprettet regionen ${REGION} med ${VALUTA.toUpperCase()}.`)
  }

  const { data: butikker } = await query.graph({ entity: "store", fields: ["id"] })
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: butikker.map((butikk) => butikk.id) },
      update: { name: "Blomsterkollektivet", supported_currencies: [{ currency_code: VALUTA, is_default: true }] },
    },
  })
  // Prisene legges inn i kroner uten region, så det er valutaen som må si at de er med merverdiavgift.
  await updatePricePreferencesWorkflow(container).run({
    input: { selector: { attribute: "currency_code", value: VALUTA }, update: { is_tax_inclusive: true } },
  })

  const { data: produkter } = await query.graph({
    entity: "product",
    fields: ["id", "variants.inventory_items.inventory_item_id"],
    filters: { handle: EKSEMPEL.produkter },
  })
  if (produkter.length) {
    const lagervarer = produkter.flatMap((produkt) =>
      produkt.variants.flatMap((variant) => (variant.inventory_items ?? []).map((vare) => vare!.inventory_item_id))
    )
    await deleteProductsWorkflow(container).run({ input: { ids: produkter.map((produkt) => produkt.id) } })
    const { data: igjen } = await query.graph({
      entity: "inventory_item",
      fields: ["id"],
      filters: { id: lagervarer },
    })
    if (igjen.length) {
      await deleteInventoryItemWorkflow(container).run({ input: igjen.map((vare) => vare.id) })
    }
  }

  const { data: fraktmater } = await query.graph({
    entity: "shipping_option",
    fields: ["id"],
    filters: { name: EKSEMPEL.fraktmater },
  })
  if (fraktmater.length) {
    await deleteShippingOptionsWorkflow(container).run({ input: { ids: fraktmater.map((frakt) => frakt.id) } })
  }

  const { data: leveringssett } = await query.graph({
    entity: "fulfillment_set",
    fields: ["id"],
    filters: { name: EKSEMPEL.leveringssett },
  })
  if (leveringssett.length) {
    await deleteFulfillmentSetsWorkflow(container).run({ input: { ids: leveringssett.map((sett) => sett.id) } })
  }

  const { data: lagersteder } = await query.graph({
    entity: "stock_location",
    fields: ["id"],
    filters: { name: EKSEMPEL.lagersted },
  })
  if (lagersteder.length) {
    await deleteStockLocationsWorkflow(container).run({ input: { ids: lagersteder.map((sted) => sted.id) } })
  }

  const europa = regioner.filter((region) => region.name === EKSEMPEL.region)
  if (europa.length) {
    await deleteRegionsWorkflow(container).run({ input: { ids: europa.map((region) => region.id) } })
  }

  const { data: avgiftsregioner } = await query.graph({
    entity: "tax_region",
    fields: ["id"],
    filters: { country_code: EKSEMPEL.avgiftsland },
  })
  if (avgiftsregioner.length) {
    await deleteTaxRegionsWorkflow(container).run({ input: { ids: avgiftsregioner.map((region) => region.id) } })
  }

  const { data: kategorier } = await query.graph({
    entity: "product_category",
    fields: ["id"],
    filters: { name: EKSEMPEL.kategorier },
  })
  if (kategorier.length) {
    await deleteProductCategoriesWorkflow(container).run({ input: kategorier.map((kategori) => kategori.id) })
  }

  const { data: valg } = await query.graph({
    entity: "product_option",
    fields: ["id"],
    filters: { title: EKSEMPEL.valg },
  })
  if (valg.length) {
    await deleteProductOptionsWorkflow(container).run({ input: { ids: valg.map((v) => v.id) } })
  }

  logger.info("Butikken er satt opp for Norge. Eksempeldataene fra startmalen er tatt bort.")
}
