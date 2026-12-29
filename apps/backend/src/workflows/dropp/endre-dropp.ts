import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  acquireLockStep,
  createInventoryLevelsWorkflow,
  createProductsWorkflow,
  createRemoteLinkStep,
  emitEventStep,
  releaseLockStep,
  updateInventoryLevelsWorkflow,
  updateProductVariantsWorkflow,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"
import { erOpplastet } from "../../lib/bilder"
import { VALUTA } from "../../lib/butikk"
import { lesDroppForEndring } from "../../lib/droppendring"
import { type Del, feil, feilAv } from "../../lib/tekster"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"
import { lagerlas } from "../kasse/fullfor-brett"
import { regnKortfargeStep } from "./kortfarge"
import {
  finnButikkoppsett,
  kampanjeFor,
  lesSorterForDropp,
  opprettDroppvarerStep,
  Sort,
  sortproduktFor,
  sortprodukthandle,
} from "./opprett-dropp"
import { Droppendring, sluttenAvDagen, sortnokkel } from "./skjema"

// BONDEN ENDRER ET DROPP SOM ER LAGT UT. Kundene har kanskje bestilt, så reglene er strengere enn for et utkast:
//
//   Tekst, sendetid, merkelapper og bildet i toppen med utsnittet: fritt. Kortfargen regnes ut på nytt når bildet
//              eller utsnittet endres.
//   Fristen:   bare senere, og ikke en dag som er passert. Kunder kan ha planlagt etter fristen.
//   Lukker for pakking (stenger_at): begge veier, men aldri før fristen og ikke en dag som er passert. Tom (null)
//              betyr at droppet stenger på fristen. Flyttes fristen forbi den, må den flyttes også.
//   Antall:    kan økes, og senkes ned til det som er bestilt. Settes det lik det bestilte, er sorten utsolgt,
//              og slik tas en sort ut av salg.
//   Pris:      bare mens droppet ikke er åpent for bestilling, og bare for en sort ingen har på brettet eller har
//              bestilt. Medusa regner prisene på et brett på nytt fra produktet, så en ny pris ville ellers endret det
//              kunden alt har lagt på brettet. Bestillinger beholder alltid prisen de ble gjort med.
//   Nye sorter: kan legges til med pris og antall, også når droppet er åpent. De må være godkjent i
//              plantebiblioteket, med portrett, som når droppet lages.
//   Pluggstørrelsen: fritt, som teksten om droppet. Den står på kortet i butikken.
//   Fast:      frakt, salgsenhet, levering, rabattrinn, pakker, og om en sort som er der, er med i rabatten.
//              Det er penger kunden har regnet med. Nye sorter i rabatten kommer med i rabattrinnene og rabattkoden.
//
// HVEM: hovedbonden, og medbøndene i droppet (src/modules/dropp/models/medbonde.ts). Hver bonde endrer bare sine egne
// sorter (min i src/lib/droppendring.ts): hovedbonden sine egne og de felles, en medbonde dem hun selv har lagt inn.
// Alt som gjelder droppet (tekst, frister, bilde), er hovedbondens alene. En sort bonden sender som ikke er blant
// hennes egne, er ny for henne, også når en annen bonde i droppet har den samme sorten: da får droppet sorten to
// ganger, én per bonde, med hver sin pris og sitt lager. Slik kan ingen endre en annen bondes vare ved å sende den.
// Sorten en medbonde legger inn, er hennes (droppvare.eier_id), men ligger på hovedbondens lagersted, for alt pakkes der.
//
// Alt kontrolleres før noe endres, og alle feilene kommer samlet, skrevet for bonden. Går noe galt underveis,
// settes alt tilbake. Kontrollen og endringene skjer under den samme låsen som kassen tar når et brett blir en
// ordre (lagerlas i src/workflows/kasse/fullfor-brett.ts). Ellers kunne en bestilling komme mellom kontrollen
// av hvor mange som er bestilt og lagringen av det nye antallet, eller mellom kontrollen av prisen og den nye prisen.

type EndreInn = Droppendring & { handle: string; bonde_id: string }

type Plan = Awaited<ReturnType<typeof planlegg>>

// Det som gjelder hele droppet, og som bare hovedbonden endrer.
const DROPPFELT = ["navn", "ingress", "sendes", "tagger", "frist", "stenger", "toppbilde"] as const

async function planlegg(container: MedusaContainer, inn: EndreInn, naa: Date) {
  const dropp = await lesDroppForEndring(container, inn.handle, inn.bonde_id, "bonder")
  if (dropp.rolle === "medbonde" && DROPPFELT.some((felt) => inn[felt] !== undefined)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.droppendring.bareHovedbonde", { bonde: dropp.hovedbonde.merke })
  }
  if (!dropp.kan_endres) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.droppendring.status")
  }
  const mangler: Del[] = []
  // Sortene den innloggede bonden kan endre. En medbonde som legger inn en sort, eier den.
  const mine = dropp.sorter.filter((sort) => sort.min)
  const eier = dropp.rolle === "medbonde" ? dropp.meg : null

  // Feltene på droppet som faktisk endres.
  const felter: {
    navn?: string
    ingress?: string
    sendes?: string
    tagger?: string[]
    frist_at?: Date
    stenger_at?: Date | null
    toppbilde?: string | null
    toppbilde_fokus?: string | null
    toppbilde_speilet?: boolean
    toppbilde_ki_generert?: boolean
    toppbilde_farge?: string | null
  } = {}
  // Bildet kortfargen skal regnes ut av, når bildet eller fokuset endres (src/workflows/dropp/kortfarge.ts).
  let kortfarge: { url: string; fokus: string | null } | null = null
  for (const felt of ["navn", "ingress", "sendes"] as const) {
    const verdi = inn[felt]
    if (verdi !== undefined && verdi !== dropp[felt]) {
      felter[felt] = verdi
    }
  }
  if (inn.tagger && inn.tagger.join("\n") !== dropp.tagger.join("\n")) {
    felter.tagger = inn.tagger
  }

  if (inn.frist && inn.frist !== dropp.frist) {
    const ny = sluttenAvDagen(inn.frist)
    if (ny <= naa) {
      mangler.push({ nokkel: "feil.utkast.fristPassert" })
    } else if (dropp.frist_at && ny < new Date(dropp.frist_at)) {
      mangler.push({ nokkel: "feil.droppendring.fristTidligere", verdier: { frist: dropp.frist ?? "" } })
    } else {
      felter.frist_at = ny
    }
  }

  // Lukker for pakking: kontrolleres mot fristen slik den blir etter endringen.
  const frist = felter.frist_at ?? (dropp.frist_at ? new Date(dropp.frist_at) : null)
  if (inn.stenger !== undefined && inn.stenger !== dropp.stenger) {
    if (inn.stenger === null) {
      felter.stenger_at = null
    } else {
      const ny = sluttenAvDagen(inn.stenger)
      if (!frist) {
        mangler.push({ nokkel: "feil.utkast.stengerUtenFrist" })
      } else if (ny < frist) {
        mangler.push({ nokkel: "feil.utkast.stengerForFrist" })
      } else if (ny <= naa) {
        mangler.push({ nokkel: "feil.droppendring.stengerPassert" })
      } else {
        felter.stenger_at = ny
      }
    }
  } else if (felter.frist_at && dropp.stenger_at && new Date(dropp.stenger_at) < felter.frist_at) {
    mangler.push({ nokkel: "feil.utkast.stengerForFrist" })
  }

  if (inn.toppbilde === null && dropp.toppbilde) {
    Object.assign(felter, {
      toppbilde: null,
      toppbilde_fokus: null,
      toppbilde_speilet: false,
      toppbilde_ki_generert: false,
      toppbilde_farge: null,
    })
  } else if (inn.toppbilde) {
    if (inn.toppbilde.url !== dropp.toppbilde?.url) {
      // Bare bilder som er lastet opp i butikken. Et bilde et annet sted kunne byttet innhold etterpå.
      if (!erOpplastet(inn.toppbilde.url)) {
        mangler.push({ nokkel: "feil.toppbildet" })
      }
      // Et nytt bilde begynner på midten, med mindre utsnittet følger med.
      const fokus = inn.toppbilde.fokus ?? null
      Object.assign(felter, { toppbilde: inn.toppbilde.url, toppbilde_fokus: fokus, toppbilde_ki_generert: false })
      kortfarge = { url: inn.toppbilde.url, fokus }
    } else if (inn.toppbilde.fokus !== undefined && inn.toppbilde.fokus !== dropp.toppbilde?.fokus) {
      felter.toppbilde_fokus = inn.toppbilde.fokus
      kortfarge = { url: inn.toppbilde.url, fokus: inn.toppbilde.fokus }
    }
    if (inn.toppbilde.speilet !== (dropp.toppbilde?.speilet ?? false)) {
      felter.toppbilde_speilet = inn.toppbilde.speilet
    }
  }

  // Sortene kundene ikke kunne kjøpe før endringen: de som er nye, og de som var utsolgt og er fylt på.
  const fyltPa: string[] = []
  const lager: { inventory_item_id: string; location_id: string; stocked_quantity: number }[] = []
  const priser: { id: string; prices: { amount: number; currency_code: string }[] }[] = []
  const nyeVarer: {
    art: string
    sort: string
    pris: number
    antall: number
    med_i_rabatt: boolean
    pluggstorrelse: string | null
    enhet: number
  }[] = []
  const varefelter: { id: string; pluggstorrelse?: string | null; enhet?: number }[] = []

  // Sortene bonden ikke har i droppet ennå, slått opp i plantebiblioteket. De som ikke kan selges, er ikke med.
  const harFraFor = new Set(mine.map(sortnokkel))
  const biblioteket = await lesSorterForDropp(
    container,
    (inn.varer ?? []).filter((vare) => !harFraFor.has(sortnokkel(vare)))
  )

  for (const vare of inn.varer ?? []) {
    const sort = mine.find((s) => sortnokkel(s) === sortnokkel(vare))
    // Tom tekst tar pluggstørrelsen bort.
    const pluggstorrelse = vare.pluggstorrelse || null
    if (!sort) {
      const navn = biblioteket[sortnokkel(vare)]?.fullt_navn ?? sortnokkel(vare)
      // En ny sort følger droppets salgsenhet når bonden ikke har valgt en annen.
      const enhet = vare.enhet ?? dropp.enhet
      if (!vare.pris) {
        mangler.push({ nokkel: "feil.droppendring.nyUtenPris", verdier: { sort: navn } })
      } else if (vare.antall < enhet) {
        mangler.push({ nokkel: "feil.droppendring.nyForFa", verdier: { sort: navn, enhet } })
      } else {
        nyeVarer.push({ ...vare, pris: vare.pris, med_i_rabatt: vare.med_i_rabatt ?? true, pluggstorrelse, enhet })
      }
      continue
    }
    const felter_: (typeof varefelter)[number] = { id: sort.vare_id }
    if (vare.pluggstorrelse !== undefined && pluggstorrelse !== sort.pluggstorrelse) {
      felter_.pluggstorrelse = pluggstorrelse
    }
    // Salgsenheten står fast når noen har sorten på brettet eller har bestilt den: antallet deres ville ikke gått opp.
    if (vare.enhet !== undefined && vare.enhet !== sort.enhet) {
      if (sort.pa_brett || sort.solgt > 0) {
        mangler.push({ nokkel: "feil.droppendring.enhetFast", verdier: { sort: sort.navn } })
      } else {
        felter_.enhet = vare.enhet
      }
    }
    if (Object.keys(felter_).length > 1) {
      varefelter.push(felter_)
    }
    if (vare.antall < sort.solgt) {
      mangler.push({ nokkel: "feil.droppendring.underSolgt", verdier: { sort: sort.navn, solgt: sort.solgt } })
    } else if (vare.antall !== sort.antall) {
      lager.push({ inventory_item_id: sort.lagervare_id, location_id: dropp.lagersted_id, stocked_quantity: vare.antall })
      if (sort.antall <= sort.solgt && vare.antall > sort.solgt) {
        fyltPa.push(sort.navn)
      }
    }
    if (vare.med_i_rabatt !== undefined && vare.med_i_rabatt !== sort.med_i_rabatt) {
      mangler.push({ nokkel: "feil.droppendring.rabattFast", verdier: { sort: sort.navn } })
    }
    if (vare.pris !== undefined && vare.pris !== sort.pris) {
      if (vare.pris <= 0) {
        mangler.push({ nokkel: "feil.droppendring.utenPris", verdier: { sort: sort.navn } })
      } else if (dropp.status === "apent") {
        mangler.push({ nokkel: "feil.droppendring.prisApent", verdier: { sort: sort.navn } })
      } else if (sort.pa_brett || sort.solgt > 0) {
        mangler.push({ nokkel: "feil.droppendring.prisPaBrett", verdier: { sort: sort.navn } })
      } else {
        priser.push({ id: sort.variant_id, prices: [{ amount: vare.pris, currency_code: VALUTA }] })
      }
    }
  }

  // Nye sorter må kunne selges: godkjent i plantebiblioteket, med portrett.
  const ikkeGodkjent = nyeVarer.map(sortnokkel).filter((nokkel) => !biblioteket[nokkel])
  if (ikkeGodkjent.length) {
    mangler.push({ nokkel: "feil.sorterIkkeGodkjent", verdier: { sorter: ikkeGodkjent.join(", ") } })
  }

  if (mangler.length) {
    throw feilAv(MedusaError.Types.INVALID_DATA, mangler)
  }

  return {
    dropp_id: dropp.id,
    handle: dropp.handle,
    felter,
    kortfarge,
    lager,
    priser,
    varefelter,
    eier,
    droppenhet: dropp.enhet,
    nye: nyeVarer.map((vare) => ({ vare, sort: biblioteket[sortnokkel(vare)] as Sort })),
    // Bare et åpent dropp har kunder som kan legge til på bestillingen sin.
    fylt_pa:
      dropp.status === "apent" ? [...nyeVarer.map((vare) => (biblioteket[sortnokkel(vare)] as Sort).fullt_navn), ...fyltPa] : [],
    lagersted_id: dropp.lagersted_id,
    oppsett: nyeVarer.length ? await finnButikkoppsett(container) : null,
    fra_rekkefolge: Math.max(-1, ...dropp.sorter.map((sort) => sort.rekkefolge)) + 1,
    rabattrinn: dropp.rabattrinn,
    rabattkode: dropp.rabattkode?.kode ?? null,
    i_rabatt: dropp.sorter.filter((sort) => sort.med_i_rabatt).map((sort) => sort.product_id),
  }
}

const planleggDroppendringStep = createStep("planlegg-droppendring", async (inn: EndreInn, { container }) => {
  return new StepResponse(await planlegg(container, inn, new Date()))
})

// Id-en til droppet, til låsen, og toppbildet og utsnittet slik de er nå, så kortfargen bare regnes ut når bonden
// sender et nytt bilde eller et nytt utsnitt.
// Om droppet er bondens, kontrolleres når endringen planlegges, under låsen.
const finnDroppetSomEndresStep = createStep("finn-droppet-som-endres", async ({ handle }: EndreInn, { container }) => {
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "dropp", fields: ["id", "toppbilde", "toppbilde_fokus"], filters: { handle } })
  if (!data[0]) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppet")
  }
  return new StepResponse({ id: data[0].id, toppbilde: data[0].toppbilde, toppbilde_fokus: data[0].toppbilde_fokus })
})

const oppdaterDroppStep = createStep(
  "oppdater-dropp",
  async ({ dropp_id, felter }: Pick<Plan, "dropp_id" | "felter">, { container }) => {
    const nokler = Object.keys(felter) as (keyof typeof felter)[]
    if (!nokler.length) {
      return new StepResponse(null)
    }
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const for_ = await droppene.retrieveDropp(dropp_id)
    await droppene.updateDropps({ id: dropp_id, ...felter })
    return new StepResponse(null, { id: dropp_id, ...Object.fromEntries(nokler.map((nokkel) => [nokkel, for_[nokkel]])) })
  },
  async (forrige, { container }) => {
    if (forrige) {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.updateDropps(forrige)
    }
  }
)

// Pluggstørrelsen og salgsenheten på sorter som er i droppet.
const oppdaterDroppvarerStep = createStep(
  "oppdater-droppvarer",
  async (varefelter: Plan["varefelter"], { container }) => {
    if (!varefelter.length) {
      return new StepResponse(null)
    }
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const for_ = await droppene.listDroppvares({ id: varefelter.map((vare) => vare.id) })
    await droppene.updateDroppvares(varefelter)
    return new StepResponse(
      null,
      for_.map((vare) => ({ id: vare.id, pluggstorrelse: vare.pluggstorrelse, enhet: vare.enhet }))
    )
  },
  async (forrige, { container }) => {
    if (forrige) {
      const droppene: DroppService = container.resolve(DROPP_MODULE)
      await droppene.updateDroppvares(forrige)
    }
  }
)

type Rabattinn = { rabattrinn: Plan["rabattrinn"]; rabattkode: string | null; i_rabatt: string[]; nye: string[] }

// Nye sorter som er med i rabatten, legges til i kampanjene for rabattrinnene og for rabattkoden som er i bruk. Har
// droppet rabattrinn uten kampanjer, fordi ingen sort var med i rabatten da det ble laget, lages kampanjene nå.
// En rabattkode lages bare når droppet har sorter i rabatten (src/workflows/dropp/rabattkode.ts), så den har alltid
// sin kampanje.
const leggNyeIRabattenStep = createStep(
  "legg-nye-i-rabatten",
  async ({ rabattrinn, rabattkode, i_rabatt, nye }: Rabattinn, { container }) => {
    const koder = [...rabattrinn.map((trinn) => trinn.kampanjekode), ...(rabattkode ? [rabattkode] : [])]
    if (!nye.length || !koder.length) {
      return new StepResponse(null)
    }
    const kampanjene = container.resolve(Modules.PROMOTION)
    const funnet = await kampanjene.listPromotions(
      { code: koder },
      { relations: ["application_method", "application_method.target_rules", "application_method.target_rules.values"] }
    )
    const regler: { id: string; values: string[] }[] = []
    const forrige: { id: string; values: string[] }[] = []
    const nyeKampanjer: ReturnType<typeof kampanjeFor>[] = []
    for (const trinn of [...rabattrinn, ...(rabattkode ? [{ kampanjekode: rabattkode, prosent: 0 }] : [])]) {
      const kampanje = funnet.find((k) => k.code?.toUpperCase() === trinn.kampanjekode.toUpperCase())
      if (!kampanje) {
        if (trinn.prosent > 0) {
          nyeKampanjer.push(kampanjeFor(trinn, [...i_rabatt, ...nye]))
        }
        continue
      }
      const regel = kampanje.application_method?.target_rules?.find((r) => r.attribute === "items.product.id")
      if (regel) {
        const verdier = regel.values.map((verdi) => verdi.value as string)
        regler.push({ id: regel.id, values: [...verdier, ...nye] })
        forrige.push({ id: regel.id, values: verdier })
      }
    }
    if (regler.length) {
      await kampanjene.updatePromotionRules(regler)
    }
    const laget = nyeKampanjer.length ? await kampanjene.createPromotions(nyeKampanjer) : []
    return new StepResponse(null, { regler: forrige, laget: laget.map((kampanje) => kampanje.id) })
  },
  async (forrige, { container }) => {
    if (!forrige) {
      return
    }
    const kampanjene = container.resolve(Modules.PROMOTION)
    if (forrige.regler.length) {
      await kampanjene.updatePromotionRules(forrige.regler)
    }
    if (forrige.laget.length) {
      await kampanjene.deletePromotions(forrige.laget)
    }
  }
)

export const endreDroppWorkflow = createWorkflow("endre-dropp", function (inn: EndreInn) {
  const droppet = finnDroppetSomEndresStep(inn)
  const las = transform({ droppet }, ({ droppet }) => lagerlas(droppet.id))
  // Kortfargen regnes ut før låsen tas, av bildet og utsnittet bonden sender. Ellers ville kassen ventet mens tjeneren
  // henter og pakker ut bildet (src/lib/kortfarge.ts). Reglene er de samme som i planlegg.
  const nyttBilde = transform({ inn, droppet }, ({ inn, droppet }) => {
    const bilde = inn.toppbilde
    if (!bilde) {
      return null
    }
    if (bilde.url !== droppet.toppbilde) {
      return { url: bilde.url, fokus: bilde.fokus ?? null }
    }
    return bilde.fokus !== undefined && bilde.fokus !== droppet.toppbilde_fokus
      ? { url: bilde.url, fokus: bilde.fokus }
      : null
  })
  const kortfarge = regnKortfargeStep(nyttBilde)
  // Medusa hopper over låsen når workflowen kjøres inne i en annen, med mindre executeOnSubWorkflow er satt.
  acquireLockStep({ key: las, timeout: 30, ttl: 120, executeOnSubWorkflow: true }).config({ name: "las-droppets-lager" })
  const plan = planleggDroppendringStep(inn)
  // Fargen lagres bare når den er regnet ut av det samme bildet og fokuset som lagres nå. Ble bildet eller utsnittet
  // byttet av noen andre mellom oppslaget og låsen, er fargen ukjent (null) heller enn feil.
  oppdaterDroppStep(
    transform({ plan, nyttBilde, kortfarge }, ({ plan, nyttBilde, kortfarge }) => ({
      dropp_id: plan.dropp_id,
      felter: plan.kortfarge
        ? {
            ...plan.felter,
            toppbilde_farge:
              nyttBilde?.url === plan.kortfarge.url && nyttBilde.fokus === plan.kortfarge.fokus ? kortfarge : null,
          }
        : plan.felter,
    }))
  )

  oppdaterDroppvarerStep(transform({ plan }, ({ plan }) => plan.varefelter))

  when({ plan }, ({ plan }) => plan.lager.length > 0).then(() => {
    updateInventoryLevelsWorkflow.runAsStep({ input: transform({ plan }, ({ plan }) => ({ updates: plan.lager })) })
  })

  when({ plan }, ({ plan }) => plan.priser.length > 0).then(() => {
    updateProductVariantsWorkflow.runAsStep({
      input: transform({ plan }, ({ plan }) => ({ product_variants: plan.priser })),
    })
  })

  when({ plan }, ({ plan }) => plan.nye.length > 0).then(() => {
    const produkter = createProductsWorkflow
      .runAsStep({
        input: transform({ plan }, ({ plan }) => ({
          products: plan.nye.map(({ vare, sort }) => sortproduktFor(plan.handle, vare, sort, plan.oppsett!, plan.eier)),
        })),
      })
      .config({ name: "opprett-nye-sortprodukter" })

    const { data: medLager } = useQueryGraphStep({
      entity: "product",
      fields: ["id", "handle", "variants.inventory_items.inventory_item_id"],
      filters: { id: transform({ produkter }, ({ produkter }) => produkter.map((produkt) => produkt.id)) },
    }).config({ name: "finn-nye-lagervarer" })

    const nye = transform({ plan, medLager }, ({ plan, medLager }) =>
      plan.nye.map(({ vare, sort }) => {
        const produkt = medLager.find((p) => p.handle === sortprodukthandle(plan.handle, vare.sort, plan.eier?.handle))
        const lagervare_id = produkt?.variants[0]?.inventory_items?.[0]?.inventory_item_id
        if (!produkt || !lagervare_id) {
          throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Produktet for ${vare.sort} mangler lagervare`)
        }
        return {
          nokkel: sortnokkel(vare),
          product_id: produkt.id,
          lagervare_id,
          antall: vare.antall,
          sort_id: sort.id,
          med_i_rabatt: vare.med_i_rabatt,
          eier_id: plan.eier?.id ?? null,
          pluggstorrelse: vare.pluggstorrelse,
          // Lik droppets lagres ikke: da følger sorten droppet.
          enhet: vare.enhet === plan.droppenhet ? null : vare.enhet,
        }
      })
    )

    createInventoryLevelsWorkflow
      .runAsStep({
        input: transform({ plan, nye }, ({ plan, nye }) => ({
          inventory_levels: nye.map((sort) => ({
            inventory_item_id: sort.lagervare_id,
            location_id: plan.lagersted_id,
            stocked_quantity: sort.antall,
          })),
        })),
      })
      .config({ name: "opprett-lager-for-nye-sorter" })

    const lenker = opprettDroppvarerStep(
      transform({ plan, nye }, ({ plan, nye }) => ({
        dropp_id: plan.dropp_id,
        fra_rekkefolge: plan.fra_rekkefolge,
        sorter: nye,
        pakker: [],
      }))
    )
    createRemoteLinkStep(lenker)

    leggNyeIRabattenStep(
      transform({ plan, nye }, ({ plan, nye }) => ({
        rabattrinn: plan.rabattrinn,
        rabattkode: plan.rabattkode,
        i_rabatt: plan.i_rabatt,
        nye: nye.filter((sort) => sort.med_i_rabatt).map((sort) => sort.product_id),
      }))
    )
  })

  releaseLockStep({ key: las, executeOnSubWorkflow: true }).config({ name: "slipp-droppets-lager" })
  // Kassen: kundene som har bestilt, får e-post når sendetiden endres (src/subscribers/sendetid-endret.ts).
  emitEventStep({ eventName: "dropp.sendetid_endret", data: transform({ plan }, ({ plan }) => ({ dropp_id: plan.dropp_id, sendes: plan.felter.sendes ?? null })) })
  // De som har bestilt, får e-post når det er kommet mer de kan legge til (src/subscribers/dropp-fylt-pa.ts).
  when({ plan }, ({ plan }) => plan.fylt_pa.length > 0).then(() => {
    emitEventStep({
      eventName: "dropp.fylt_pa",
      data: transform({ plan }, ({ plan }) => ({ dropp_id: plan.dropp_id, sorter: plan.fylt_pa })),
    }).config({ name: "meld-fylt-pa" })
  })
  return new WorkflowResponse(transform({ plan }, ({ plan }) => plan.handle))
})
