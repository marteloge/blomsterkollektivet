import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { createRemoteLinkStep, emitEventStep } from "@medusajs/medusa/core-flows"
import { erOpplastet } from "../../lib/bilder"
import { tilHandle } from "../../lib/handle"
import { finnEllerLagSlekt, finnSlekt, slektsnavnI, sorterISlekt } from "../../lib/plantebibliotek"
import { valider } from "../../lib/valider"
import { BONDE_MODULE } from "../../modules/bonde"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"
import { PLANTEBIBLIOTEK_MODULE } from "../../modules/plantebibliotek"
import { BILDEROLLER, BRUK, FARGEGRUPPER, LEVETIDER, LYS } from "../../modules/plantebibliotek/models/felles"
import type PlantebibliotekService from "../../modules/plantebibliotek/service"
import type { Utkast } from "../dropp/skjema"
import { cm, fraTil, handle, maaned, valgfri } from "./skjema"

// SORTER BØNDENE FORESLÅR. En bonde som ikke finner sorten sin i plantebiblioteket, legger den inn selv, med fakta
// og bilder. Den ligger som et forslag til administrator har rettet og godkjent den. Først da vises den i butikken
// og i søket. Arten kan være ny den også, og godkjennes da sammen med sorten.

const sortfakta = {
  fullt_navn: z.string().trim().min(2).max(80),
  // Navnet på serien, «Scoop». Finnes den ikke i arten, lages den.
  serie: valgfri(60),
  farge: z.string().trim().min(1).max(60),
  fargegrupper: z.array(z.enum(FARGEGRUPPER)).min(1),
  blomst_cm_min: cm.nullable(),
  blomst_cm_max: cm.nullable(),
  hoyde_cm_min: cm.nullable(),
  hoyde_cm_max: cm.nullable(),
  egenskaper: z.array(z.string().trim().min(1).max(40)).max(12),
  omtale: valgfri(1000),
}

const artfakta = {
  latinsk_navn: z.string().trim().min(3).max(80),
  norsk_navn: valgfri(80),
  levetid: z.enum(LEVETIDER),
  bruk: z.array(z.enum(BRUK)),
  lys: z.array(z.enum(LYS)),
  hoyde_cm_min: cm.nullable(),
  hoyde_cm_max: cm.nullable(),
  planteavstand_cm: cm.nullable(),
  blomstring_fra: maaned.nullable(),
  blomstring_til: maaned.nullable(),
  herdighet: valgfri(10),
  omtale: valgfri(2000),
  dyrkerad: valgfri(2000),
}

const riktigeMaal = <S extends z.ZodType<Record<string, unknown>>>(skjema: S) =>
  skjema
    .refine(fraTil("blomst_cm_min", "blomst_cm_max"), "Minste blomst er større enn største")
    .refine(fraTil("hoyde_cm_min", "hoyde_cm_max"), "Laveste høyde er større enn høyeste")

const sortfaktaSkjema = riktigeMaal(z.object(sortfakta))
const artfaktaSkjema = riktigeMaal(z.object(artfakta))

// Bonden må si hvor retten til bildet kommer fra, og hvem som skal krediteres. Andre bønder kan bruke bildet
// i sine dropp når sorten er godkjent.
const forslagsbildeSkjema = z
  .object({
    url: z.string().min(1).max(500),
    rettighet: z.enum(["eget", "tillatelse"]),
    kilde: valgfri(200),
    kreditering: z.string().trim().min(1).max(80),
    ki_generert: z.boolean(),
  })
  .refine((bilde) => bilde.rettighet !== "tillatelse" || !!bilde.kilde, "Skriv hvem som har gitt tillatelsen")

export const sortforslagSkjema = z
  .object({
    // Adressen til en art som finnes, eller fakta om en ny.
    art: handle.optional(),
    ny_art: artfaktaSkjema.optional(),
    sort: sortfaktaSkjema,
    bilder: z.array(forslagsbildeSkjema).min(1).max(10),
  })
  .refine((forslag) => !!forslag.art !== !!forslag.ny_art, "Velg en art, eller legg til en ny")

// Det administrator sender når hun godkjenner: fakta slik hun har rettet dem, med adressene.
const godkjenningSkjema = z.object({
  handling: z.literal("godkjenn"),
  sort: riktigeMaal(z.object({ ...sortfakta, handle, navn: z.string().trim().min(1).max(80) })),
  // Bare når arten er ny. Er slekten også ny, velger administrator navnet og adressen den får (Marte 2026-12-19).
  art: riktigeMaal(
    z.object({
      ...artfakta,
      handle,
      slekt: z.object({ handle, navn: z.string().trim().min(1).max(60) }).optional(),
    })
  ).optional(),
  // Hva hvert av bildene viser.
  bilder: z.array(z.object({ id: z.string(), rolle: z.enum(BILDEROLLER) })),
  // Et nytt frilagt blomsterhode, laget av et av bildene bonden lastet opp.
  portrett: z.object({ url: z.string().min(1).max(500) }).optional(),
})

export const sortbehandlingSkjema = z.discriminatedUnion("handling", [
  godkjenningSkjema,
  z.object({ handling: z.literal("avvis"), merknad: z.string().trim().max(1000).optional() }),
])

type Forslag = z.infer<typeof sortforslagSkjema>
type Godkjenning = z.infer<typeof godkjenningSkjema>

const feil = (type: string, melding: string) => new MedusaError(type, melding)

// Sortsnavnet uten serien: «Banana Scoop» i serien «Scoop» blir «Banana».
function utenSerie(fullt_navn: string, serie: string | null) {
  if (!serie) {
    return fullt_navn
  }
  const kort = fullt_navn
    .replace(new RegExp(`\\s*${serie.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*`, "i"), " ")
    .trim()
  return kort || fullt_navn
}

// Serien bonden har skrevet, finnes kanskje i arten fra før. Ellers lages den. Gir id-en, og om den er ny.
async function finnEllerLagSerie(
  bibliotek: PlantebibliotekService,
  art: { id: string; handle: string },
  navn: string | null
) {
  if (!navn) {
    return { id: null, ny: false }
  }
  const iArten = await bibliotek.listPlanteseries({ art_id: art.id })
  const funnet = iArten.find((serie) => serie.navn.toLowerCase() === navn.toLowerCase())
  if (funnet) {
    return { id: funnet.id, ny: false }
  }
  // Adressen til en serie er entydig i hele biblioteket. Er den opptatt av en annen art, får den arten foran.
  const kort = tilHandle(navn)
  const opptatt = (await bibliotek.listPlanteseries({ handle: kort }, { take: 1 })).length > 0
  const serie = await bibliotek.createPlanteseries({
    handle: opptatt ? `${art.handle}-${kort}` : kort,
    navn,
    art_id: art.id,
  })
  return { id: serie.id, ny: true }
}

const FINNES: Record<string, string> = {
  godkjent: "Sorten finnes allerede i plantebiblioteket. Søk den opp.",
  foreslatt: "Sorten er allerede foreslått og venter på godkjenning.",
  avvist: "Sorten er foreslått før, og ble ikke godkjent.",
}

type Laget = {
  slekt_id: string | null
  art_id: string | null
  serie_id: string | null
  sort_id: string | null
  bilde_ids: string[]
}

// Barna først, så det de peker på.
async function ryddForslag(bibliotek: PlantebibliotekService, laget: Laget) {
  if (laget.bilde_ids.length) {
    await bibliotek.deletePlantebildes(laget.bilde_ids)
  }
  if (laget.sort_id) {
    await bibliotek.deletePlantesorts(laget.sort_id)
  }
  if (laget.serie_id) {
    await bibliotek.deletePlanteseries(laget.serie_id)
  }
  if (laget.art_id) {
    await bibliotek.deletePlantearts(laget.art_id)
  }
  if (laget.slekt_id) {
    await bibliotek.deletePlanteslekts(laget.slekt_id)
  }
}

const opprettSortforslagStep = createStep(
  "opprett-sortforslag",
  async ({ bonde_id, ...inn }: Forslag & { bonde_id: string }, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const forslag = valider(sortforslagSkjema, inn)
    if (forslag.bilder.some((bilde) => !erOpplastet(bilde.url))) {
      throw feil(MedusaError.Types.INVALID_DATA, "Bildene må lastes opp på nytt.")
    }
    const sorthandle = tilHandle(forslag.sort.fullt_navn)
    if (!sorthandle) {
      throw feil(MedusaError.Types.INVALID_DATA, "Navnet på sorten må ha bokstaver eller tall.")
    }

    // Alt kontrolleres før noe lages.
    let art: { id: string; handle: string; slekt_id: string } | null = null
    if (forslag.art) {
      const [funnet] = await bibliotek.listPlantearts({ handle: forslag.art }, { take: 1 })
      // En art som ikke er godkjent, kan bare brukes av bonden som selv har foreslått den.
      const { data: sorter } = funnet
        ? await query.graph({ entity: "plantesort", fields: ["handle", "status", "bonde.id"], filters: { art_id: funnet.id } })
        : { data: [] }
      const egen =
        funnet?.status === "foreslatt" && sorter.some((sort) => sort.bonde?.id === bonde_id && sort.status !== "avvist")
      if (!funnet || !(funnet.status === "godkjent" || egen)) {
        throw feil(MedusaError.Types.NOT_FOUND, "Fant ikke arten i plantebiblioteket.")
      }
      art = funnet
    }
    const arthandle = forslag.ny_art ? tilHandle(forslag.ny_art.latinsk_navn) : null
    if (forslag.ny_art && !arthandle) {
      throw feil(MedusaError.Types.INVALID_DATA, "Det latinske navnet må ha bokstaver.")
    }
    if (arthandle && (await bibliotek.listPlantearts({ handle: arthandle }, { take: 1 })).length) {
      throw feil(
        MedusaError.Types.DUPLICATE_ERROR,
        "Arten finnes allerede i plantebiblioteket, eller er foreslått av en annen. Velg den i listen hvis den står der."
      )
    }
    // Sortene i en slekt deler adresse, /blomst/<slekt>/<sort>, så sorten må være ny i hele slekten.
    const slekt_id = art ? art.slekt_id : forslag.ny_art ? (await finnSlekt(bibliotek, forslag.ny_art.latinsk_navn))?.id : null
    const finnes = slekt_id ? (await sorterISlekt(bibliotek, slekt_id)).find((sort) => sort.handle === sorthandle) : null
    if (finnes) {
      throw feil(MedusaError.Types.DUPLICATE_ERROR, FINNES[finnes.status])
    }

    const laget: Laget = { slekt_id: null, art_id: null, serie_id: null, sort_id: null, bilde_ids: [] }
    // Rydder selv hvis et av kallene under feiler, for da kjøres ikke kompenseringen til dette steget.
    try {
      if (forslag.ny_art && arthandle) {
        const slekt = await finnEllerLagSlekt(bibliotek, forslag.ny_art.latinsk_navn)
        laget.slekt_id = slekt.ny ? slekt.id : null
        // Latinske navn har stor forbokstav i slektsnavnet. Bønder skriver det ofte med små.
        const latinsk = forslag.ny_art.latinsk_navn
        art = await bibliotek.createPlantearts({
          ...forslag.ny_art,
          latinsk_navn: latinsk.charAt(0).toUpperCase() + latinsk.slice(1),
          handle: arthandle,
          slekt_id: slekt.id,
          status: "foreslatt",
        })
        laget.art_id = art.id
      }
      const serie = await finnEllerLagSerie(bibliotek, art!, forslag.sort.serie)
      laget.serie_id = serie.ny ? serie.id : null

      const { serie: serienavn, ...fakta } = forslag.sort
      const sort = await bibliotek.createPlantesorts({
        ...fakta,
        handle: sorthandle,
        navn: utenSerie(fakta.fullt_navn, serienavn),
        status: "foreslatt",
        art_id: art!.id,
        serie_id: serie.id,
      })
      laget.sort_id = sort.id

      // Administrator sier hva hvert bilde viser når hun godkjenner.
      const bilder = await bibliotek.createPlantebildes(
        forslag.bilder.map((bilde, i) => ({
          ...bilde,
          rolle: "annet" as const,
          status: "foreslatt" as const,
          rekkefolge: i,
          sort_id: sort.id,
        }))
      )
      laget.bilde_ids = bilder.map((bilde) => bilde.id)
    } catch (e) {
      await ryddForslag(bibliotek, laget)
      throw e
    }
    return new StepResponse(laget.sort_id!, laget)
  },
  async (laget, { container }) => {
    if (laget) {
      await ryddForslag(container.resolve(PLANTEBIBLIOTEK_MODULE), laget)
    }
  }
)

// Bonden foreslår en sort. Den er lenket til henne, så hun ser forslaget og svaret, og kan bruke sorten i sine
// egne utkast mens den venter.
export const foreslaSortWorkflow = createWorkflow("foresla-sort", function (inn: Forslag & { bonde_id: string }) {
  const sort_id = opprettSortforslagStep(inn)
  createRemoteLinkStep(
    transform({ inn, sort_id }, ({ inn, sort_id }) => [
      { [BONDE_MODULE]: { bonde_id: inn.bonde_id }, [PLANTEBIBLIOTEK_MODULE]: { plantesort_id: sort_id } },
    ])
  )
  // Administrator får beskjed (src/subscribers/varsle-admin.ts).
  emitEventStep({ eventName: "sortforslag.sendt", data: transform({ sort_id }, ({ sort_id }) => ({ id: sort_id })) })
  return new WorkflowResponse(sort_id)
})

type Nokkel = { art: string; sort: string }
const samme = (a: Nokkel, b: Nokkel) => a.art === b.art && a.sort === b.sort

// Søknader og utkast peker på sorten med adressene. Retter administrator en adresse før hun godkjenner,
// må de som alt har sorten i en søknad eller et utkast, følge med.
async function byttAdresse(container: MedusaContainer, fra: Nokkel, til: Nokkel) {
  const droppene: DroppService = container.resolve(DROPP_MODULE)
  const bytt = <T extends Nokkel>(linje: T): T => (samme(linje, fra) ? { ...linje, ...til } : linje)
  const forrige: Forrige["soknader"] = []
  for (const soknad of await droppene.listDroppsoknads({})) {
    const sorter = (soknad.sorter as Nokkel[] | null) ?? []
    const utkast = soknad.utkast as Utkast | null
    const berort =
      sorter.some((s) => samme(s, fra)) ||
      !!utkast?.varer.some((v) => samme(v, fra)) ||
      !!utkast?.pakker.some((p) => p.innhold.some((i) => samme(i, fra)))
    if (!berort) {
      continue
    }
    forrige.push({ id: soknad.id, sorter: soknad.sorter, utkast: soknad.utkast })
    await droppene.updateDroppsoknads({
      id: soknad.id,
      // JSON-kolonnen er typet som et objekt, men en liste lagres like fullt.
      sorter: sorter.map(bytt) as unknown as Record<string, unknown>,
      utkast: utkast && {
        ...utkast,
        varer: utkast.varer.map(bytt),
        pakker: utkast.pakker.map((pakke) => ({ ...pakke, innhold: pakke.innhold.map(bytt) })),
      },
    })
  }
  return forrige
}

// Det som sto før administrator behandlet forslaget, så alt kan settes tilbake.
type Forrige = {
  sort: Record<string, unknown> & { id: string }
  art: (Record<string, unknown> & { id: string }) | null
  bilder: { id: string; rolle: (typeof BILDEROLLER)[number]; status: "foreslatt" | "godkjent" | "avvist" }[]
  nytt_bilde_id: string | null
  ny_serie_id: string | null
  // Slekten slik den sto, hvis administrator ga den nytt navn eller ny adresse. Og slekten som ble laget, hvis
  // hun rettet det latinske navnet til en slekt som ikke fantes.
  slekt: { id: string; handle: string; navn: string } | null
  ny_slekt_id: string | null
  soknader: { id: string; sorter: Record<string, unknown> | null; utkast: Record<string, unknown> | null }[]
}

async function settTilbake(container: MedusaContainer, forrige: Forrige) {
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
  const droppene: DroppService = container.resolve(DROPP_MODULE)
  await bibliotek.updatePlantesorts(forrige.sort)
  if (forrige.art) {
    await bibliotek.updatePlantearts(forrige.art)
  }
  if (forrige.bilder.length) {
    await bibliotek.updatePlantebildes(forrige.bilder)
  }
  if (forrige.nytt_bilde_id) {
    await bibliotek.deletePlantebildes(forrige.nytt_bilde_id)
  }
  if (forrige.ny_serie_id) {
    await bibliotek.deletePlanteseries(forrige.ny_serie_id)
  }
  if (forrige.slekt) {
    await bibliotek.updatePlanteslekts(forrige.slekt)
  }
  if (forrige.ny_slekt_id) {
    await bibliotek.deletePlanteslekts(forrige.ny_slekt_id)
  }
  for (const soknad of forrige.soknader) {
    await droppene.updateDroppsoknads(soknad)
  }
}

async function lesForslag(container: MedusaContainer, id: string) {
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
  const sort = await bibliotek.retrievePlantesort(id, { relations: ["art", "art.slekt", "bilder"] }).catch(() => null)
  if (!sort) {
    throw feil(MedusaError.Types.NOT_FOUND, "Fant ikke forslaget")
  }
  if (sort.status !== "foreslatt") {
    throw feil(MedusaError.Types.NOT_ALLOWED, "Forslaget er allerede behandlet")
  }
  return sort
}

const godkjennSortforslagStep = createStep(
  "godkjenn-sortforslag",
  async ({ id, ...inn }: Godkjenning & { id: string }, { container }) => {
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const godkjenning = valider(godkjenningSkjema, inn)
    const sort = await lesForslag(container, id)
    const nyArt = sort.art.status === "foreslatt"

    // Alt kontrolleres før noe endres.
    if (nyArt && !godkjenning.art) {
      throw feil(MedusaError.Types.INVALID_DATA, "Arten er ny og må godkjennes sammen med sorten")
    }
    const art = nyArt ? godkjenning.art! : null
    if (art && art.handle !== sort.art.handle && (await bibliotek.listPlantearts({ handle: art.handle }, { take: 1 })).length) {
      throw feil(MedusaError.Types.DUPLICATE_ERROR, `Det finnes allerede en art med adressen ${art.handle}`)
    }
    // Slekten arten skal stå i. Retter administrator det latinske navnet, kan det være en annen enn bonden traff.
    const bytterSlekt = !!art && slektsnavnI(art.latinsk_navn) !== sort.art.slekt.latinsk_navn
    const slekten = bytterSlekt ? await finnSlekt(bibliotek, art!.latinsk_navn) : sort.art.slekt
    const iSlekten = [
      ...(slekten ? await sorterISlekt(bibliotek, slekten.id) : []),
      ...(await bibliotek.listPlantesorts({ art_id: sort.art.id })),
    ]
    if (iSlekten.some((annen) => annen.handle === godkjenning.sort.handle && annen.id !== sort.id)) {
      throw feil(MedusaError.Types.DUPLICATE_ERROR, `Slekten har allerede en sort med adressen ${godkjenning.sort.handle}`)
    }
    // Navnet og adressen til slekten kan bare velges her mens slekten er ny, altså uten andre godkjente arter.
    // Etterpå rettes de på siden Slekter, der det sies fra om at adressene til sortene endres.
    const andreArter = slekten
      ? (await bibliotek.listPlantearts({ slekt_id: slekten.id, status: "godkjent" })).filter((a) => a.id !== sort.art.id)
      : []
    const slektvalg = art?.slekt && andreArter.length === 0 ? art.slekt : null
    if (slektvalg) {
      const [tatt] = await bibliotek.listPlanteslekts({ handle: slektvalg.handle }, { take: 1 })
      if (tatt && tatt.id !== slekten?.id) {
        throw feil(MedusaError.Types.DUPLICATE_ERROR, `Det finnes allerede en slekt med adressen ${slektvalg.handle}`)
      }
    }
    const rolle = new Map(godkjenning.bilder.map((bilde) => [bilde.id, bilde.rolle]))
    const bilder = sort.bilder.map((bilde) => ({ id: bilde.id, rolle: rolle.get(bilde.id) ?? bilde.rolle }))
    if (godkjenning.portrett && !erOpplastet(godkjenning.portrett.url)) {
      throw feil(MedusaError.Types.INVALID_DATA, "Det frilagte blomsterhodet må lastes opp på nytt")
    }
    // Portrettet er bildet som vises på pluggbrettet når kunden handler.
    if (!godkjenning.portrett && !bilder.some((bilde) => bilde.rolle === "portrett")) {
      throw feil(MedusaError.Types.INVALID_DATA, "En sort kan ikke godkjennes uten det frilagte blomsterhodet")
    }

    const forrige: Forrige = {
      sort: {
        id: sort.id,
        handle: sort.handle,
        navn: sort.navn,
        fullt_navn: sort.fullt_navn,
        farge: sort.farge,
        fargegrupper: sort.fargegrupper,
        blomst_cm_min: sort.blomst_cm_min,
        blomst_cm_max: sort.blomst_cm_max,
        hoyde_cm_min: sort.hoyde_cm_min,
        hoyde_cm_max: sort.hoyde_cm_max,
        egenskaper: sort.egenskaper,
        omtale: sort.omtale,
        status: sort.status,
        merknad: sort.merknad,
        serie_id: sort.serie_id,
      },
      art: nyArt
        ? {
            id: sort.art.id,
            handle: sort.art.handle,
            latinsk_navn: sort.art.latinsk_navn,
            norsk_navn: sort.art.norsk_navn,
            slekt_id: sort.art.slekt.id,
            levetid: sort.art.levetid,
            bruk: sort.art.bruk,
            lys: sort.art.lys,
            hoyde_cm_min: sort.art.hoyde_cm_min,
            hoyde_cm_max: sort.art.hoyde_cm_max,
            planteavstand_cm: sort.art.planteavstand_cm,
            blomstring_fra: sort.art.blomstring_fra,
            blomstring_til: sort.art.blomstring_til,
            herdighet: sort.art.herdighet,
            omtale: sort.art.omtale,
            dyrkerad: sort.art.dyrkerad,
            status: sort.art.status,
          }
        : null,
      bilder: sort.bilder.map((bilde) => ({ id: bilde.id, rolle: bilde.rolle, status: bilde.status })),
      nytt_bilde_id: null,
      ny_serie_id: null,
      slekt: slektvalg && slekten ? { id: slekten.id, handle: slekten.handle, navn: slekten.navn } : null,
      ny_slekt_id: null,
      soknader: [],
    }
    // Setter selv alt tilbake hvis et av kallene under feiler, for da kjøres ikke kompenseringen til dette steget.
    try {
      const arthandle = art?.handle ?? sort.art.handle
      if (art) {
        const { slekt: _slekt, ...artfelt } = art
        let slekt_id = slekten?.id
        if (!slekt_id) {
          slekt_id = (await finnEllerLagSlekt(bibliotek, art.latinsk_navn)).id
          forrige.ny_slekt_id = slekt_id
        }
        if (slektvalg) {
          await bibliotek.updatePlanteslekts({ id: slekt_id, ...slektvalg })
        }
        await bibliotek.updatePlantearts({ id: sort.art.id, ...artfelt, slekt_id, status: "godkjent" })
      }
      const { serie: serienavn, ...fakta } = godkjenning.sort
      const serie = await finnEllerLagSerie(bibliotek, { id: sort.art.id, handle: arthandle }, serienavn)
      forrige.ny_serie_id = serie.ny ? serie.id : null
      await bibliotek.updatePlantesorts({ id: sort.id, ...fakta, serie_id: serie.id, status: "godkjent", merknad: null })

      if (bilder.length) {
        await bibliotek.updatePlantebildes(bilder.map((bilde) => ({ ...bilde, status: "godkjent" as const })))
      }
      if (godkjenning.portrett) {
        // Hodet er laget av et av bildene bonden lastet opp, så retten og krediteringen følger det første av dem.
        const kilde = [...sort.bilder].sort((a, b) => a.rekkefolge - b.rekkefolge)[0]
        const portrett = await bibliotek.createPlantebildes({
          url: godkjenning.portrett.url,
          rolle: "portrett",
          rettighet: kilde?.rettighet ?? "uavklart",
          kilde: kilde?.kilde ?? null,
          kreditering: kilde?.kreditering ?? null,
          ki_generert: kilde?.ki_generert ?? false,
          rekkefolge: 0,
          status: "godkjent",
          sort_id: sort.id,
        })
        forrige.nytt_bilde_id = portrett.id
      }
      const fra = { art: sort.art.handle, sort: sort.handle }
      const til = { art: arthandle, sort: fakta.handle }
      if (!samme(fra, til)) {
        forrige.soknader = await byttAdresse(container, fra, til)
      }
    } catch (e) {
      await settTilbake(container, forrige)
      throw e
    }
    return new StepResponse(sort.id, forrige)
  },
  async (forrige, { container }) => {
    if (forrige) {
      await settTilbake(container, forrige)
    }
  }
)

const avvisSortforslagStep = createStep(
  "avvis-sortforslag",
  async ({ id, merknad }: { id: string; merknad?: string }, { container }) => {
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const sort = await lesForslag(container, id)
    await bibliotek.updatePlantesorts({ id: sort.id, status: "avvist", merknad: merknad || null })
    // En ny art som ikke har andre forslag igjen, avvises sammen med sorten.
    const andre = await bibliotek.listPlantesorts({ art_id: sort.art.id })
    const avvisArt = sort.art.status === "foreslatt" && andre.every((s) => s.id === sort.id || s.status === "avvist")
    if (avvisArt) {
      await bibliotek.updatePlantearts({ id: sort.art.id, status: "avvist" })
    }
    return new StepResponse(sort.id, { id: sort.id, merknad: sort.merknad, art_id: avvisArt ? sort.art.id : null })
  },
  async (forrige, { container }) => {
    if (forrige) {
      const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
      await bibliotek.updatePlantesorts({ id: forrige.id, status: "foreslatt", merknad: forrige.merknad })
      if (forrige.art_id) {
        await bibliotek.updatePlantearts({ id: forrige.art_id, status: "foreslatt" })
      }
    }
  }
)

type Behandling = z.infer<typeof sortbehandlingSkjema> & { id: string }

// Administrator godkjenner et forslag, med fakta slik hun har rettet dem, eller avviser det.
// En godkjent sort kommer inn i søket (src/search/plantesort.ts lytter på hendelsen).
export const behandleSortforslagWorkflow = createWorkflow("behandle-sortforslag", function (inn: Behandling) {
  when("skal-godkjennes", { inn }, ({ inn }) => inn.handling === "godkjenn").then(() => {
    const id = godkjennSortforslagStep(transform({ inn }, ({ inn }) => inn as Godkjenning & { id: string }))
    emitEventStep({ eventName: "plantesort.updated", data: transform({ id }, ({ id }) => [{ id }]) })
  })
  when("skal-avvises", { inn }, ({ inn }) => inn.handling === "avvis").then(() => {
    avvisSortforslagStep(
      transform({ inn }, ({ inn }) => ({ id: inn.id, merknad: inn.handling === "avvis" ? inn.merknad : undefined }))
    )
  })
  // Bonden som foreslo sorten, får svaret (src/subscribers/varsle-bonde.ts). Steget har eget navn fordi
  // plantesort.updated over også sendes med emitEventStep.
  emitEventStep({
    eventName: "sortforslag.behandlet",
    data: transform({ inn }, ({ inn }) => ({ id: inn.id, handling: inn.handling })),
  }).config({ name: "varsle-sortforslag-behandlet" })
  return new WorkflowResponse(transform({ inn }, ({ inn }) => inn.id))
})
