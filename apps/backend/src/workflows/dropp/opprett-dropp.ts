import { randomBytes } from "node:crypto"
import type { LinkDefinition, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules, ProductStatus } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  createInventoryLevelsWorkflow,
  createProductsWorkflow,
  createPromotionsWorkflow,
  createRemoteLinkStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"
import { VALUTA } from "../../lib/butikk"
import { feil } from "../../lib/tekster"
import { valider } from "../../lib/valider"
import { BONDE_MODULE } from "../../modules/bonde"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"
import { PLANTEBIBLIOTEK_MODULE } from "../../modules/plantebibliotek"
import { regnKortfargeStep } from "./kortfarge"
import { DroppInn, droppSkjema, NyttDropp, sortnokkel } from "./skjema"

// Oppretter et dropp for en bonde, med varene, pakkene og rabatten, i ett løp. Går noe galt, tas alt bort igjen.
//
//   Sort i droppet: et produkt i Medusa med prisen per plugg og lageret bonden har. Produktet er lenket til sorten
//                   i plantebiblioteket, som har navnet, fargen og bildene.
//   Ferdig pakke:   et produkt med fast pris. Lageret er satt sammen av sortenes lager, så en solgt pakke trekker
//                   fra de samme pluggene som sortene selges av.
//   Rabattrinn:     en kampanje i Medusa per trinn, som bare gjelder sortene som er med i rabatten.

export type Sort = { id: string; fullt_navn: string; latinsk_navn: string; portrett: string; bilder: string[] }

// Sortene som kan selges i et dropp, etter «art/sort»: godkjent i plantebiblioteket, med et godkjent portrett,
// for det er bildet som vises på brettet. Sorter som ikke kan selges, er ikke med.
export async function lesSorterForDropp(container: MedusaContainer, varer: { art: string; sort: string }[]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const sorter: Record<string, Sort> = {}
  if (!varer.length) {
    return sorter
  }
  const { data: funnet } = await query.graph({
    entity: "plantesort",
    fields: [
      "id", "handle", "fullt_navn", "art.handle", "art.latinsk_navn",
      "bilder.url", "bilder.rolle", "bilder.status", "bilder.rekkefolge",
    ],
    filters: { handle: varer.map((vare) => vare.sort), status: "godkjent" },
  })
  for (const sort of funnet) {
    const bilder = sort.bilder
      .flatMap((bilde) => (bilde?.status === "godkjent" ? [bilde] : []))
      .sort((a, b) => a.rekkefolge - b.rekkefolge)
    const portrett = bilder.find((bilde) => bilde.rolle === "portrett")
    if (portrett) {
      sorter[sortnokkel({ art: sort.art.handle, sort: sort.handle })] = {
        id: sort.id,
        fullt_navn: sort.fullt_navn,
        latinsk_navn: sort.art.latinsk_navn,
        portrett: portrett.url,
        bilder: bilder.map((bilde) => bilde.url),
      }
    }
  }
  return sorter
}

const valg = { options: [{ title: "Form", values: ["Plugg"] }] }

// Adressen til produktet for en sort i et dropp: «<dropp>-<sort>». En medbonde kan ha samme sort som en annen bonde i
// droppet, og da må produktene hete forskjellig: hennes får adressen hennes bak, «<dropp>-<sort>-fra-<bonde>».
export const sortprodukthandle = (dropp: string, sort: string, eier?: string | null) =>
  `${dropp}-${sort}${eier ? `-fra-${eier}` : ""}`

// Produktet for en sort i et dropp: prisen per plugg, og lager som Medusa holder regnskap med.
// Brukes både når droppet lages og når en bonde legger til en sort etterpå. eier er medbonden som legger den inn:
// navnet på produktet får merket hennes bak, så bestillingen, kvitteringen og pakkelisten sier hvem sin plugg det er
// når samme sort står to ganger.
export const sortproduktFor = (
  dropp: string,
  vare: { sort: string; pris: number },
  sort: Sort,
  oppsett: { fraktprofil_id: string; salgskanal_id: string },
  eier?: { handle: string; merke: string } | null
) => ({
  title: eier ? `${sort.fullt_navn} · ${eier.merke}` : sort.fullt_navn,
  subtitle: sort.latinsk_navn,
  handle: sortprodukthandle(dropp, vare.sort, eier?.handle),
  status: ProductStatus.PUBLISHED,
  thumbnail: sort.portrett,
  images: sort.bilder.map((url) => ({ url })),
  shipping_profile_id: oppsett.fraktprofil_id,
  sales_channels: [{ id: oppsett.salgskanal_id }],
  ...valg,
  variants: [
    {
      title: "Plugg",
      options: { Form: "Plugg" },
      manage_inventory: true,
      prices: [{ amount: vare.pris, currency_code: VALUTA }],
    },
  ],
})

// Det i butikken som et dropp trenger: fraktprofilen og salgskanalen produktene legges i. Feilene er til
// administrator, på norsk.
export async function finnButikkoppsett(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: fraktprofiler } = await query.graph({ entity: "shipping_profile", fields: ["id"] })
  const { data: butikker } = await query.graph({ entity: "store", fields: ["default_sales_channel_id"] })
  const salgskanal_id = butikker[0]?.default_sales_channel_id
  if (!fraktprofiler[0] || !salgskanal_id) {
    throw ugyldig("Butikken mangler fraktprofil eller salgskanal")
  }
  return { fraktprofil_id: fraktprofiler[0].id, salgskanal_id }
}

type Grunnlag = {
  dropp: NyttDropp
  bonde_id: string
  lagersted_id: string
  fraktprofil_id: string
  salgskanal_id: string
  // Sortene i droppet, etter «art/sort».
  sorter: Record<string, Sort>
}

const ugyldig = (melding: string) => new MedusaError(MedusaError.Types.INVALID_DATA, melding)

// Kontrollerer at droppet kan opprettes, og finner det som trengs for å gjøre det. Endrer ingenting.
// Brukes også når bonden sender et utkast til godkjenning, så feilene kommer før administrator ser på det.
// Da kan utkastet inneholde sorter bonden selv har foreslått (venterPa): de trenger ikke være godkjent ennå.
// Når droppet legges ut, må alle være det. Det bonden kan rette selv, oversettes. Feil i oppsettet av butikken er
// til administrator, på norsk.
export async function finnGrunnlagForDropp(
  container: MedusaContainer,
  inn: DroppInn,
  venterPa: string[] = []
): Promise<Grunnlag> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const dropp = valider(droppSkjema, inn)

  const { data: bonder } = await query.graph({
    entity: "bonde",
    fields: ["id", "status", "stock_location.id"],
    filters: { handle: dropp.bonde },
  })
  const bonde = bonder[0]
  if (!bonde || bonde.status !== "godkjent") {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.ingenGodkjentBonde", { bonde: dropp.bonde })
  }
  if (!bonde.stock_location) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.ingenLagersted", { bonde: dropp.bonde })
  }

  const { data: finnes } = await query.graph({ entity: "dropp", fields: ["id"], filters: { handle: dropp.handle } })
  if (finnes.length) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.droppFinnes", { handle: dropp.handle })
  }

  const { data: regioner } = await query.graph({
    entity: "region",
    fields: ["id"],
    filters: { currency_code: VALUTA },
  })
  if (!regioner.length) {
    throw ugyldig(`Butikken har ingen region med ${VALUTA.toUpperCase()}. Kjør «medusa db:migrate».`)
  }

  const { fraktprofil_id, salgskanal_id } = await finnButikkoppsett(container)

  // Sortene må være godkjent i biblioteket og ha et godkjent portrett, for det er bildet som vises på brettet.
  const sorter = await lesSorterForDropp(container, dropp.varer)
  const mangler = dropp.varer.map(sortnokkel).filter((nokkel) => !sorter[nokkel] && !venterPa.includes(nokkel))
  if (mangler.length) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.sorterIkkeGodkjent", { sorter: mangler.join(", ") })
  }

  return {
    dropp,
    bonde_id: bonde.id,
    lagersted_id: bonde.stock_location.id,
    fraktprofil_id,
    salgskanal_id,
    sorter,
  }
}

const finnGrunnlagForDroppStep = createStep("finn-grunnlag-for-dropp", async (inn: DroppInn, { container }) => {
  return new StepResponse(await finnGrunnlagForDropp(container, inn))
})

type Trinn = { fra: number; prosent: number; kampanjekode: string }

// Kampanjen for et rabattrinn: prosent av sortene som er med i rabatten (produktene), med koden brettet får.
// Brukes når droppet lages, og når bonden legger til en sort i et dropp som ennå ikke har noen kampanjer.
export const kampanjeFor = (trinn: { prosent: number; kampanjekode: string }, produkter: string[]) => ({
  code: trinn.kampanjekode,
  type: "standard" as const,
  status: "active" as const,
  is_automatic: false,
  is_tax_inclusive: true,
  application_method: {
    type: "percentage" as const,
    target_type: "items" as const,
    allocation: "across" as const,
    value: trinn.prosent,
    currency_code: VALUTA,
    target_rules: [{ attribute: "items.product.id", operator: "in" as const, values: produkter }],
  },
})

const opprettDroppStep = createStep(
  "opprett-dropp",
  async ({ dropp, toppbilde_farge }: { dropp: NyttDropp; toppbilde_farge: string | null }, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const { bonde: _bonde, varer: _varer, pakker: _pakker, rabattrinn, toppbilde, ...felter } = dropp
    const opprettet = await droppene.createDropps({
      ...felter,
      toppbilde: toppbilde?.url,
      toppbilde_fokus: toppbilde?.fokus,
      toppbilde_speilet: toppbilde?.speilet,
      toppbilde_ki_generert: toppbilde?.ki_generert,
      toppbilde_farge,
    })
    try {
      // Koden kan ikke gjettes. Den som kjenner den, kunne ellers gitt seg selv rabatt uten å ha nok plugger.
      // Brettet kontrolleres uansett før kjøp (src/workflows/hooks/kontroller-brett.ts).
      const trinn: Trinn[] = rabattrinn.map((r) => ({
        ...r,
        kampanjekode: `DROPP-${dropp.handle}-${r.fra}-${randomBytes(6).toString("hex")}`.toUpperCase(),
      }))
      await droppene.createRabattrinns(trinn.map((t) => ({ ...t, dropp_id: opprettet.id })))
      return new StepResponse({ id: opprettet.id, rabattrinn: trinn }, opprettet.id)
    } catch (feil) {
      await droppene.deleteDropps(opprettet.id)
      throw feil
    }
  },
  async (id, { container }) => {
    if (id) {
      // Rabattrinnene slettes sammen med droppet.
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.deleteDropps(id)
    }
  }
)

// fra_rekkefolge: når bonden legger til sorter i et dropp som er lagt ut, kommer de etter dem som er der.
type NyeVarer = {
  dropp_id: string
  fra_rekkefolge?: number
  // eier_id: medbonden som legger inn sorten. Uten er den hovedbondens.
  sorter: {
    nokkel: string
    product_id: string
    sort_id: string
    med_i_rabatt: boolean
    eier_id?: string | null
    pluggstorrelse?: string | null
    // Uten: droppets salgsenhet.
    enhet?: number | null
  }[]
  pakker: { product_id: string; innhold: { nokkel: string; antall: number }[] }[]
}

export const opprettDroppvarerStep = createStep(
  "opprett-droppvarer",
  async (nye: NyeVarer, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const varer = await droppene.createDroppvares([
      ...nye.sorter.map((sort, i) => ({
        dropp_id: nye.dropp_id,
        type: "sort" as const,
        rekkefolge: (nye.fra_rekkefolge ?? 0) + i,
        med_i_rabatt: sort.med_i_rabatt,
        eier_id: sort.eier_id ?? null,
        pluggstorrelse: sort.pluggstorrelse ?? null,
        enhet: sort.enhet ?? null,
      })),
      // Pakker har fast pris og er aldri med i rabatten.
      ...nye.pakker.map((_pakke, i) => ({
        dropp_id: nye.dropp_id,
        type: "pakke" as const,
        rekkefolge: i,
        med_i_rabatt: false,
      })),
    ])
    const ids = varer.map((vare) => vare.id)
    try {
      const sortvarer = varer.slice(0, nye.sorter.length)
      const pakkevarer = varer.slice(nye.sorter.length)
      const vareFor = new Map(nye.sorter.map((sort, i) => [sort.nokkel, sortvarer[i].id]))
      await droppene.createPakkeinnholds(
        nye.pakker.flatMap((pakke, i) =>
          pakke.innhold.map((linje) => ({
            pakke_id: pakkevarer[i].id,
            vare_id: vareFor.get(linje.nokkel)!,
            antall: linje.antall,
          }))
        )
      )
      const lenker: LinkDefinition[] = [
        ...nye.sorter.flatMap((sort, i): LinkDefinition[] => [
          { [DROPP_MODULE]: { droppvare_id: sortvarer[i].id }, [Modules.PRODUCT]: { product_id: sort.product_id } },
          {
            [PLANTEBIBLIOTEK_MODULE]: { plantesort_id: sort.sort_id },
            [DROPP_MODULE]: { droppvare_id: sortvarer[i].id },
          },
        ]),
        ...nye.pakker.map((pakke, i): LinkDefinition => ({
          [DROPP_MODULE]: { droppvare_id: pakkevarer[i].id },
          [Modules.PRODUCT]: { product_id: pakke.product_id },
        })),
      ]
      return new StepResponse(lenker, ids)
    } catch (feil) {
      await droppene.deleteDroppvares(ids)
      throw feil
    }
  },
  async (ids, { container }) => {
    if (ids?.length) {
      // Pakkeinnholdet slettes sammen med varene.
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.deleteDroppvares(ids)
    }
  }
)

export const opprettDroppWorkflow = createWorkflow("opprett-dropp", function (inn: DroppInn) {
  const grunnlag = finnGrunnlagForDroppStep(inn)
  const toppbilde_farge = regnKortfargeStep(
    transform({ grunnlag }, ({ grunnlag: { dropp } }) =>
      dropp.toppbilde ? { url: dropp.toppbilde.url, fokus: dropp.toppbilde.fokus ?? null } : null
    )
  )
  const dropp = opprettDroppStep(
    transform({ grunnlag, toppbilde_farge }, ({ grunnlag, toppbilde_farge }) => ({
      dropp: grunnlag.dropp,
      toppbilde_farge,
    }))
  )

  const sortprodukter = createProductsWorkflow
    .runAsStep({
      input: transform({ grunnlag }, ({ grunnlag }) => ({
        products: grunnlag.dropp.varer.map((vare) =>
          sortproduktFor(grunnlag.dropp.handle, vare, grunnlag.sorter[sortnokkel(vare)], grunnlag)
        ),
      })),
    })
    .config({ name: "opprett-sortprodukter" })

  // Hvert sortprodukt har fått sin egen lagervare. Den får bondens antall på bondens lagersted.
  const { data: medLager } = useQueryGraphStep({
    entity: "product",
    fields: ["id", "handle", "variants.inventory_items.inventory_item_id"],
    filters: { id: transform({ sortprodukter }, ({ sortprodukter }) => sortprodukter.map((produkt) => produkt.id)) },
  }).config({ name: "finn-lagervarene" })

  // Sortene i droppet, etter «art/sort», med produktet og lagervaren som ble laget.
  const sorter = transform({ grunnlag, medLager }, ({ grunnlag, medLager }) =>
    grunnlag.dropp.varer.map((vare) => {
      const produkt = medLager.find((p) => p.handle === `${grunnlag.dropp.handle}-${vare.sort}`)
      const lagervare_id = produkt?.variants[0]?.inventory_items?.[0]?.inventory_item_id
      if (!produkt || !lagervare_id) {
        throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Produktet for ${vare.sort} mangler lagervare`)
      }
      const nokkel = sortnokkel(vare)
      return {
        nokkel,
        product_id: produkt.id,
        lagervare_id,
        antall: vare.antall,
        sort_id: grunnlag.sorter[nokkel].id,
        med_i_rabatt: vare.med_i_rabatt,
      }
    })
  )

  createInventoryLevelsWorkflow.runAsStep({
    input: transform({ grunnlag, sorter }, ({ grunnlag, sorter }) => ({
      inventory_levels: sorter.map((sort) => ({
        inventory_item_id: sort.lagervare_id,
        location_id: grunnlag.lagersted_id,
        stocked_quantity: sort.antall,
      })),
    })),
  })

  const pakkeprodukter = createProductsWorkflow
    .runAsStep({
      input: transform({ grunnlag, sorter }, ({ grunnlag, sorter }) => ({
        products: grunnlag.dropp.pakker.map((pakke) => ({
          title: pakke.navn,
          description: pakke.tekst,
          handle: `${grunnlag.dropp.handle}-pakke-${pakke.handle}`,
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: grunnlag.fraktprofil_id,
          sales_channels: [{ id: grunnlag.salgskanal_id }],
          ...valg,
          variants: [
            {
              title: "Pakke",
              options: { Form: "Plugg" },
              manage_inventory: true,
              prices: [{ amount: pakke.pris, currency_code: VALUTA }],
              inventory_items: pakke.innhold.map((linje) => ({
                inventory_item_id: sorter.find((sort) => sort.nokkel === sortnokkel(linje))!.lagervare_id,
                required_quantity: linje.antall,
              })),
            },
          ],
        })),
      })),
    })
    .config({ name: "opprett-pakkeprodukter" })

  const lenker = opprettDroppvarerStep(
    transform({ grunnlag, dropp, sorter, pakkeprodukter }, ({ grunnlag, dropp, sorter, pakkeprodukter }) => ({
      dropp_id: dropp.id,
      sorter,
      pakker: grunnlag.dropp.pakker.map((pakke) => ({
        product_id: pakkeprodukter.find((p) => p.handle === `${grunnlag.dropp.handle}-pakke-${pakke.handle}`)!.id,
        innhold: pakke.innhold.map((linje) => ({ nokkel: sortnokkel(linje), antall: linje.antall })),
      })),
    }))
  )

  createRemoteLinkStep(
    transform({ grunnlag, dropp, lenker }, ({ grunnlag, dropp, lenker }) => [
      { [BONDE_MODULE]: { bonde_id: grunnlag.bonde_id }, [DROPP_MODULE]: { dropp_id: dropp.id } },
      ...lenker,
    ])
  )

  // Kampanjene gjelder bare sortene som er med i rabatten. Pakker og sorter bonden har tatt ut, får ikke avslag.
  const kampanjer = transform({ dropp, sorter }, ({ dropp, sorter }) => {
    const medIRabatt = sorter.filter((sort) => sort.med_i_rabatt).map((sort) => sort.product_id)
    return medIRabatt.length ? dropp.rabattrinn.map((trinn) => kampanjeFor(trinn, medIRabatt)) : []
  })
  when({ kampanjer }, ({ kampanjer }) => kampanjer.length > 0).then(() => {
    createPromotionsWorkflow.runAsStep({
      input: transform({ kampanjer }, ({ kampanjer }) => ({ promotionsData: kampanjer })),
    })
  })

  return new WorkflowResponse(dropp)
})
