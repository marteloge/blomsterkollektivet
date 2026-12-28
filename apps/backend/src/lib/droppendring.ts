import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN, MedusaError, Modules, QueryContext } from "@medusajs/framework/utils"
import { fristdag, sortnokkel } from "../workflows/dropp/skjema"
import { VALUTA } from "./butikk"
import { fase } from "./fase"
import { feil } from "./tekster"

// ET DROPP SOM ER LAGT UT, slik bonden endrer det: det hun kan endre, og det som setter grensene. Her leses det bare.
// Reglene og endringene er i src/workflows/dropp/endre-dropp.ts.
//
//   antall: pluggene hun har av sorten i alt, også dem som er bestilt. Lageret på hennes lagersted i Medusa.
//   solgt:  pluggene som er bestilt, av sorten alene eller i pakker. Reservert i Medusa til de sendes.
//   pa_brett: sorten ligger på et brett i droppet, eller er bestilt. Da står prisen fast.

// Statusene der bonden kan endre droppet. Når det pakkes eller er sendt, står det fast.
export const ENDRES_I = ["planlagt", "kommer", "apent"] as const

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

export async function lesDroppForEndring(container: MedusaContainer, handle: string, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "dropp",
    fields: [
      "id", "handle", "navn", "ingress", "status", "frist_at", "stenger_at", "sendes", "enhet", "frakt", "tagger",
      "levering", "toppbilde", "toppbilde_speilet", "toppbilde_fokus",
      "rabattrinn.fra", "rabattrinn.prosent", "rabattrinn.kampanjekode",
      "rabattkoder.id", "rabattkoder.kode", "rabattkoder.prosent", "rabattkoder.hvem", "rabattkoder.stoppet_at",
      "rabattkoder.created_at",
      "bonde.id", "bonde.stock_location.id",
      "varer.id", "varer.type", "varer.rekkefolge", "varer.med_i_rabatt",
      "varer.innhold.vare_id", "varer.innhold.antall",
      "varer.product.id", "varer.product.title",
      "varer.plantesort.handle", "varer.plantesort.fullt_navn", "varer.plantesort.art.handle",
      "varer.plantesort.bilder.url", "varer.plantesort.bilder.rolle", "varer.plantesort.bilder.status",
      "varer.plantesort.bilder.rekkefolge",
      "carts.items.variant_id",
    ],
    filters: { handle },
  })
  const dropp = data[0]
  // Andres dropp finnes ikke, sett fra bonden.
  if (!dropp || dropp.bonde?.id !== bonde_id) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppet")
  }
  const lagersted_id = dropp.bonde.stock_location?.id
  if (!lagersted_id) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.ingenLagersted", { bonde: handle })
  }

  const varer = dropp.varer
    .flatMap((vare) => (vare?.product ? [{ ...vare, product: vare.product }] : []))
    .sort((a, b) => a.rekkefolge - b.rekkefolge)
  const { data: produkter } = varer.length
    ? await query.graph({
        entity: "product",
        fields: [
          "id", "variants.id", "variants.calculated_price.calculated_amount",
          "variants.inventory_items.inventory_item_id",
        ],
        filters: { id: varer.map((vare) => vare.product.id) },
        context: { variants: { calculated_price: QueryContext({ currency_code: VALUTA }) } },
      })
    : { data: [] }
  const variantFor = new Map(produkter.map((produkt) => [produkt.id, produkt.variants[0]]))
  // Prisen regnes ut av Medusa og står ikke i typen til varianten. Uten prislister er det prisen på produktet.
  const prisFor = (product_id: string) =>
    tall(
      (variantFor.get(product_id) as { calculated_price?: { calculated_amount: BigNumberInput | null } | null } | undefined)
        ?.calculated_price?.calculated_amount
    )

  const lagervarer = produkter.flatMap((produkt) =>
    produkt.variants[0]?.inventory_items?.length === 1 ? [produkt.variants[0].inventory_items[0]!.inventory_item_id] : []
  )
  const lager = lagervarer.length
    ? await container
        .resolve(Modules.INVENTORY)
        .listInventoryLevels({ inventory_item_id: lagervarer, location_id: lagersted_id })
    : []
  const nivaFor = new Map(lager.map((niva) => [niva.inventory_item_id, niva]))

  // Variantene som ligger på et brett i droppet. Et fullført brett er en bestilling, og ligger der fortsatt.
  const paBrett = new Set(
    (dropp.carts ?? []).flatMap((brett) => (brett?.items ?? []).flatMap((linje) => (linje?.variant_id ? [linje.variant_id] : [])))
  )

  const navnFor = new Map(varer.map((vare) => [vare.id, vare.plantesort?.fullt_navn ?? vare.product.title]))

  const sorter = varer.flatMap((vare) => {
    const variant = variantFor.get(vare.product.id)
    const lagervare_id = variant?.inventory_items?.[0]?.inventory_item_id
    if (vare.type !== "sort" || !vare.plantesort || !variant || !lagervare_id) {
      return []
    }
    const niva = nivaFor.get(lagervare_id)
    const portrett = vare.plantesort.bilder
      .flatMap((bilde) => (bilde?.status === "godkjent" && bilde.rolle === "portrett" ? [bilde] : []))
      .sort((a, b) => a.rekkefolge - b.rekkefolge)[0]
    return [
      {
        vare_id: vare.id,
        art: vare.plantesort.art.handle,
        sort: vare.plantesort.handle,
        navn: vare.plantesort.fullt_navn,
        portrett: portrett?.url ?? null,
        pris: prisFor(vare.product.id),
        antall: tall(niva?.stocked_quantity),
        solgt: tall(niva?.reserved_quantity),
        pa_brett: paBrett.has(variant.id),
        med_i_rabatt: vare.med_i_rabatt,
        rekkefolge: vare.rekkefolge,
        product_id: vare.product.id,
        variant_id: variant.id,
        lagervare_id,
      },
    ]
  })

  return {
    id: dropp.id,
    handle: dropp.handle,
    navn: dropp.navn,
    ingress: dropp.ingress,
    status: dropp.status,
    kan_endres: (ENDRES_I as readonly string[]).includes(dropp.status),
    sendes: dropp.sendes,
    frist: dropp.frist_at ? fristdag(dropp.frist_at) : null,
    frist_at: dropp.frist_at,
    // «Lukker for pakking», som dag og som tidspunkt. Null: droppet stenger på fristen.
    stenger: dropp.stenger_at ? fristdag(dropp.stenger_at) : null,
    stenger_at: dropp.stenger_at,
    fase: fase(dropp),
    enhet: dropp.enhet,
    frakt: tall(dropp.frakt),
    tagger: dropp.tagger as string[],
    levering: dropp.levering as string[],
    // Feltene i samme rekkefølge som bondens skjema sender dem, for butikken sammenligner dem som JSON.
    toppbilde: dropp.toppbilde
      ? { url: dropp.toppbilde, speilet: dropp.toppbilde_speilet, fokus: dropp.toppbilde_fokus ?? null }
      : null,
    rabattrinn: dropp.rabattrinn
      .flatMap((trinn) => (trinn ? [trinn] : []))
      .sort((a, b) => a.fra - b.fra),
    // Rabattkoden for sluttsalget som ikke er stoppet. Det er høyst én.
    rabattkode: dropp.rabattkoder.find((kode) => kode && !kode.stoppet_at) ?? null,
    lagersted_id,
    sorter,
    pakker: varer
      .filter((vare) => vare.type === "pakke")
      .map((vare) => ({
        navn: vare.product.title,
        pris: prisFor(vare.product.id),
        innhold: vare.innhold.flatMap((linje) =>
          linje ? [{ navn: navnFor.get(linje.vare_id) ?? "", antall: linje.antall }] : []
        ),
      })),
  }
}

type DroppForEndring = Awaited<ReturnType<typeof lesDroppForEndring>>

// Det bonden ser i redigeringen. Kampanjekodene og lagerstedet er bare for arbeidsflyten. Rabattkoden har sitt eget
// kort og sin egen rute (/store/bonde/dropp/:handle/rabattkode).
export const tilBonden = ({
  lagersted_id: _lagersted,
  rabattkode: _rabattkode,
  rabattrinn,
  sorter,
  ...dropp
}: DroppForEndring) => ({
  ...dropp,
  rabattrinn: rabattrinn.map((trinn) => ({ fra: trinn.fra, prosent: trinn.prosent })),
  sorter: sorter.map(({ lagervare_id: _lagervare, product_id: _produkt, variant_id: _variant, ...sort }) => ({
    ...sort,
    nokkel: sortnokkel(sort),
  })),
})
