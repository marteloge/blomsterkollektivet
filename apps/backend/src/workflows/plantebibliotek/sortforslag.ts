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
import { lesFrilagt } from "../../lib/plantebibliotek-frilagt"
import { feil, norsk, type Nokkel as Tekstnokkel } from "../../lib/tekster"
import { valider } from "../../lib/valider"
import { BONDE_MODULE } from "../../modules/bonde"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"
import { PLANTEBIBLIOTEK_MODULE } from "../../modules/plantebibliotek"
import { BILDEROLLER, BRUK, LEVETIDER, LYS } from "../../modules/plantebibliotek/models/felles"
import type PlantebibliotekService from "../../modules/plantebibliotek/service"
import type { Utkast } from "../dropp/skjema"
import { cm, fargefelt, fargesatt, fraTil, handle, maaned, valgfri } from "./skjema"

// SORTER BØNDENE FORESLÅR. En bonde som ikke finner sorten sin i plantebiblioteket, legger den inn selv, med fakta
// og bilder. Den ligger som et forslag til administrator har rettet og godkjent den. Først da vises den i butikken
// og i søket. Arten kan være ny den også, og godkjennes da sammen med sorten.

const sortfakta = {
  fullt_navn: z.string().trim().min(2).max(80),
  // Navnet på serien, «Scoop». Finnes den ikke i arten, lages den.
  serie: valgfri(60),
  farge: z.string().trim().min(1).max(60),
  // Nyansene, eller fargegruppene fra et eldre skjema. Fargegruppene regnes ut av nyansene (fargesatt i skjema.ts).
  ...fargefelt,
  blomst_cm_min: cm.nullable(),
  blomst_cm_max: cm.nullable(),
  hoyde_cm_min: cm.nullable(),
  hoyde_cm_max: cm.nullable(),
  egenskaper: z.array(z.string().trim().min(1).max(40)).max(12),
  omtale: valgfri(1000),
}

const artfakta = {
  latinsk_navn: z.string().trim().min(3).max(80),
  navn: valgfri(80),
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
    .refine(fraTil("blomst_cm_min", "blomst_cm_max"), norsk("skjema.blomstMinMax"))
    .refine(fraTil("hoyde_cm_min", "hoyde_cm_max"), norsk("skjema.hoydeMinMax"))

const sortfaktaSkjema = fargesatt(riktigeMaal(z.object(sortfakta)), true)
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
  .refine((bilde) => bilde.rettighet !== "tillatelse" || !!bilde.kilde, norsk("skjema.skrivTillatelse"))
// Hver adresse én gang. Samme bilde to ganger ville stått to ganger i galleriet, og blitt lest to ganger.
const forslagsbilder = z
  .array(forslagsbildeSkjema)
  .min(1)
  .max(10)
  .refine((bilder) => new Set(bilder.map((bilde) => bilde.url)).size === bilder.length, norsk("skjema.sammeBilde"))

export const sortforslagSkjema = z
  .object({
    // Adressen til en art som finnes, eller fakta om en ny.
    art: handle.optional(),
    ny_art: artfaktaSkjema.optional(),
    sort: sortfaktaSkjema,
    bilder: forslagsbilder,
  })
  .refine((forslag) => !!forslag.art !== !!forslag.ny_art, norsk("skjema.velgArt"))

// Det administrator sender når hun godkjenner: fakta slik hun har rettet dem, med adressene.
const godkjenningSkjema = z.object({
  handling: z.literal("godkjenn"),
  sort: fargesatt(riktigeMaal(z.object({ ...sortfakta, handle, navn: z.string().trim().min(1).max(80) })), true),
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

// be_om_retting: forslaget går tilbake til bonden, som retter det og sender det på nytt. Beskjeden må sies.
export const sortbehandlingSkjema = z.discriminatedUnion("handling", [
  godkjenningSkjema,
  z.object({ handling: z.literal("avvis"), merknad: z.string().trim().max(1000).optional() }),
  z.object({
    handling: z.literal("be_om_retting"),
    merknad: z.string().trim().min(1, "Skriv hva bonden skal rette").max(1000),
  }),
])

type Forslag = z.infer<typeof sortforslagSkjema>
type Godkjenning = z.infer<typeof godkjenningSkjema>

// Feil når administrator behandler et forslag. De er til henne, på norsk. Feilene bonden får, er oversatt (feil).
const adminfeil = (type: string, melding: string) => new MedusaError(type, melding)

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

const FINNES: Record<string, Tekstnokkel> = {
  godkjent: "feil.sortFinnes.godkjent",
  foreslatt: "feil.sortFinnes.foreslatt",
  rettes: "feil.sortFinnes.foreslatt",
  avvist: "feil.sortFinnes.avvist",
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
      throw feil(MedusaError.Types.INVALID_DATA, "feil.bildeneNyttOpplasting")
    }
    const sorthandle = tilHandle(forslag.sort.fullt_navn)
    if (!sorthandle) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.sortnavnTegn")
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
        throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeArten")
      }
      art = funnet
    }
    const arthandle = forslag.ny_art ? tilHandle(forslag.ny_art.latinsk_navn) : null
    if (forslag.ny_art && !arthandle) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.latinskBokstaver")
    }
    if (arthandle && (await bibliotek.listPlantearts({ handle: arthandle }, { take: 1 })).length) {
      throw feil(MedusaError.Types.DUPLICATE_ERROR, "feil.artFinnes")
    }
    // Sortene i en slekt deler adresse, /blomst/<slekt>/<sort>, så sorten må være ny i hele slekten.
    const slekt_id = art ? art.slekt_id : forslag.ny_art ? (await finnSlekt(bibliotek, forslag.ny_art.latinsk_navn))?.id : null
    const finnes = slekt_id ? (await sorterISlekt(bibliotek, slekt_id)).find((sort) => sort.handle === sorthandle) : null
    if (finnes) {
      throw feil(MedusaError.Types.DUPLICATE_ERROR, FINNES[finnes.status])
    }
    const frilagt = await lesFrilagt(container, forslag.bilder.map((bilde) => bilde.url))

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
          frilagt: frilagt.get(bilde.url) ?? null,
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
    throw adminfeil(MedusaError.Types.NOT_FOUND, "Fant ikke forslaget")
  }
  if (sort.status !== "foreslatt") {
    throw adminfeil(MedusaError.Types.NOT_ALLOWED, "Forslaget er allerede behandlet")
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
      throw adminfeil(MedusaError.Types.INVALID_DATA, "Arten er ny og må godkjennes sammen med sorten")
    }
    const art = nyArt ? godkjenning.art! : null
    if (art && art.handle !== sort.art.handle && (await bibliotek.listPlantearts({ handle: art.handle }, { take: 1 })).length) {
      throw adminfeil(MedusaError.Types.DUPLICATE_ERROR, `Det finnes allerede en art med adressen ${art.handle}`)
    }
    // Slekten arten skal stå i. Retter administrator det latinske navnet, kan det være en annen enn bonden traff.
    const bytterSlekt = !!art && slektsnavnI(art.latinsk_navn) !== sort.art.slekt.latinsk_navn
    const slekten = bytterSlekt ? await finnSlekt(bibliotek, art!.latinsk_navn) : sort.art.slekt
    const iSlekten = [
      ...(slekten ? await sorterISlekt(bibliotek, slekten.id) : []),
      ...(await bibliotek.listPlantesorts({ art_id: sort.art.id })),
    ]
    if (iSlekten.some((annen) => annen.handle === godkjenning.sort.handle && annen.id !== sort.id)) {
      throw adminfeil(
        MedusaError.Types.DUPLICATE_ERROR,
        `Slekten har allerede en sort med adressen ${godkjenning.sort.handle}`
      )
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
        throw adminfeil(MedusaError.Types.DUPLICATE_ERROR, `Det finnes allerede en slekt med adressen ${slektvalg.handle}`)
      }
    }
    const rolle = new Map(godkjenning.bilder.map((bilde) => [bilde.id, bilde.rolle]))
    const bilder = sort.bilder.map((bilde) => ({ id: bilde.id, rolle: rolle.get(bilde.id) ?? bilde.rolle }))
    if (godkjenning.portrett && !erOpplastet(godkjenning.portrett.url)) {
      throw adminfeil(MedusaError.Types.INVALID_DATA, "Det frilagte blomsterhodet må lastes opp på nytt")
    }
    // Portrettet er bildet som vises på pluggbrettet når kunden handler.
    if (!godkjenning.portrett && !bilder.some((bilde) => bilde.rolle === "portrett")) {
      throw adminfeil(MedusaError.Types.INVALID_DATA, "En sort kan ikke godkjennes uten det frilagte blomsterhodet")
    }
    // Det som ikke kunne avgjøres da bonden lastet opp bildet, prøves på nytt nå, sammen med et nytt portrett.
    const frilagt = await lesFrilagt(container, [
      ...sort.bilder.flatMap((bilde) => (bilde.frilagt === null ? [bilde.url] : [])),
      ...(godkjenning.portrett ? [godkjenning.portrett.url] : []),
    ])

    const forrige: Forrige = {
      sort: {
        id: sort.id,
        handle: sort.handle,
        navn: sort.navn,
        fullt_navn: sort.fullt_navn,
        farge: sort.farge,
        fargegrupper: sort.fargegrupper,
        nyanser: sort.nyanser,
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
            navn: sort.art.navn,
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
        await bibliotek.updatePlantebildes(
          bilder.map((bilde, i) => ({
            ...bilde,
            frilagt: sort.bilder[i].frilagt ?? frilagt.get(sort.bilder[i].url) ?? null,
            status: "godkjent" as const,
          }))
        )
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
          frilagt: frilagt.get(godkjenning.portrett.url) ?? null,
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

// Administrator ber bonden rette forslaget. Arten står som den er til forslaget er godkjent eller avvist.
const beOmRettingAvSortforslagStep = createStep(
  "be-om-retting-av-sortforslag",
  async ({ id, merknad }: { id: string; merknad: string }, { container }) => {
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const sort = await lesForslag(container, id)
    await bibliotek.updatePlantesorts({ id: sort.id, status: "rettes", merknad })
    return new StepResponse(sort.id, { id: sort.id, merknad: sort.merknad })
  },
  async (forrige, { container }) => {
    if (forrige) {
      const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
      await bibliotek.updatePlantesorts({ id: forrige.id, status: "foreslatt", merknad: forrige.merknad })
    }
  }
)

type Behandling = z.infer<typeof sortbehandlingSkjema> & { id: string }

// Administrator godkjenner et forslag, med fakta slik hun har rettet dem, avviser det, eller ber bonden rette det.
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
  when("skal-rettes", { inn }, ({ inn }) => inn.handling === "be_om_retting").then(() => {
    beOmRettingAvSortforslagStep(
      transform({ inn }, ({ inn }) => ({ id: inn.id, merknad: inn.handling === "be_om_retting" ? inn.merknad : "" }))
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

// BONDEN TREKKER ELLER RETTER ET FORSLAG HUN HAR SENDT. Samme løp som en søknad om dropp: hun kan trekke det mens
// det venter, og rette det og sende det på nytt når administrator har bedt om endringer. Et forslag hun trekker,
// slettes, så navnet blir ledig hvis hun eller en annen vil foreslå sorten igjen.

// Det bonden kan rette. Arten kan ikke byttes, og det latinske navnet på en ny art retter administrator når hun
// godkjenner, for det bestemmer adressen og slekten.
const { latinsk_navn: _latinsk, ...artfaktaUtenNavn } = artfakta
export const forslagsrettingSkjema = z.object({
  sort: sortfaktaSkjema,
  // Bare når arten er ny og foreslått av henne. Ellers null.
  art: riktigeMaal(z.object(artfaktaUtenNavn)).nullable().optional(),
  bilder: forslagsbilder,
})

type Retting = z.infer<typeof forslagsrettingSkjema>

const FORSLAGSTATUSER = ["foreslatt", "godkjent", "avvist", "rettes"] as const

// Forslaget, bare hvis det er bondens. Andres forslag finnes ikke, sett fra henne.
async function lesEgetForslag(container: MedusaContainer, id: string, bonde_id: string, fra: string[]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
  const { data } = await query.graph({ entity: "plantesort", fields: ["id", "bonde.id"], filters: { id } })
  if (!data[0] || data[0].bonde?.id !== bonde_id) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeForslaget")
  }
  const sort = await bibliotek.retrievePlantesort(id, { relations: ["art", "art.slekt", "bilder", "serie"] })
  if (!fra.includes(sort.status)) {
    const status = FORSLAGSTATUSER.find((s) => s === sort.status) ?? "godkjent"
    throw feil(MedusaError.Types.NOT_ALLOWED, `feil.sortforslagKanIkkeEndres.${status}`)
  }
  return sort
}

type Slettet = { bilder: string[]; sort: string; serier: string[]; art: string | null; slekt: string | null }

const trekkSortforslagStep = createStep(
  "trekk-sortforslag",
  async ({ id, bonde_id }: { id: string; bonde_id: string }, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const sort = await lesEgetForslag(container, id, bonde_id, ["foreslatt", "rettes"])

    // Står sorten i en søknad eller et utkast hun holder på med, må den tas bort der først. Ellers peker de på en
    // sort som ikke finnes.
    const nokkel = { art: sort.art.handle, sort: sort.handle }
    const { data: bonder } = await query.graph({
      entity: "bonde",
      fields: ["droppsoknads.navn", "droppsoknads.status", "droppsoknads.sorter", "droppsoknads.utkast"],
      filters: { id: bonde_id },
    })
    const iBruk = (bonder[0]?.droppsoknads ?? []).find((soknad) => {
      if (!soknad || !["soknad", "rettes", "utkast", "til_godkjenning"].includes(soknad.status)) {
        return false
      }
      const utkast = soknad.utkast as Utkast | null
      return (
        ((soknad.sorter as Nokkel[] | null) ?? []).some((s) => samme(s, nokkel)) ||
        !!utkast?.varer.some((v) => samme(v, nokkel))
      )
    })
    if (iBruk) {
      const utkast = iBruk.utkast as Utkast | null
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.sortforslagIBruk", { soknad: utkast?.navn || iBruk.navn })
    }

    // En ny art som ikke har andre sorter, går med, og seriene i den. Slekten også, hvis den ikke har andre arter.
    const andreIArten = (await bibliotek.listPlantesorts({ art_id: sort.art.id })).filter((s) => s.id !== sort.id)
    const medArten = sort.art.status === "foreslatt" && andreIArten.length === 0
    const serier = medArten ? (await bibliotek.listPlanteseries({ art_id: sort.art.id })).map((serie) => serie.id) : []
    const andreISlekten = medArten
      ? (await bibliotek.listPlantearts({ slekt_id: sort.art.slekt.id })).filter((art) => art.id !== sort.art.id)
      : []
    const slettet: Slettet = {
      bilder: sort.bilder.map((bilde) => bilde.id),
      sort: sort.id,
      serier,
      art: medArten ? sort.art.id : null,
      slekt: medArten && andreISlekten.length === 0 ? sort.art.slekt.id : null,
    }
    // Barna først, så det de peker på.
    if (slettet.bilder.length) {
      await bibliotek.softDeletePlantebildes(slettet.bilder)
    }
    await bibliotek.softDeletePlantesorts([slettet.sort])
    if (slettet.serier.length) {
      await bibliotek.softDeletePlanteseries(slettet.serier)
    }
    if (slettet.art) {
      await bibliotek.softDeletePlantearts([slettet.art])
    }
    if (slettet.slekt) {
      await bibliotek.softDeletePlanteslekts([slettet.slekt])
    }
    return new StepResponse(sort.id, slettet)
  },
  async (slettet, { container }) => {
    if (!slettet) {
      return
    }
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    if (slettet.slekt) {
      await bibliotek.restorePlanteslekts([slettet.slekt])
    }
    if (slettet.art) {
      await bibliotek.restorePlantearts([slettet.art])
    }
    if (slettet.serier.length) {
      await bibliotek.restorePlanteseries(slettet.serier)
    }
    await bibliotek.restorePlantesorts([slettet.sort])
    if (slettet.bilder.length) {
      await bibliotek.restorePlantebildes(slettet.bilder)
    }
  }
)

export const trekkSortforslagWorkflow = createWorkflow(
  "trekk-sortforslag",
  function (inn: { id: string; bonde_id: string }) {
    return new WorkflowResponse(trekkSortforslagStep(inn))
  }
)

// Det som sto før bonden rettet forslaget, så alt kan settes tilbake hvis noe går galt.
type ForRetting = {
  sort: Record<string, unknown> & { id: string }
  art: (Record<string, unknown> & { id: string }) | null
  ny_serie_id: string | null
  // Bildene som ble slettet, endret og laget.
  slettede_bilder: string[]
  endrede_bilder: { id: string; rettighet: string; kilde: string | null; kreditering: string | null; ki_generert: boolean; rekkefolge: number }[]
  nye_bilder: string[]
  soknader: Forrige["soknader"]
}

async function tilbakeForRetting(container: MedusaContainer, forrige: ForRetting) {
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
  const droppene: DroppService = container.resolve(DROPP_MODULE)
  if (forrige.nye_bilder.length) {
    await bibliotek.deletePlantebildes(forrige.nye_bilder)
  }
  if (forrige.slettede_bilder.length) {
    await bibliotek.restorePlantebildes(forrige.slettede_bilder)
  }
  if (forrige.endrede_bilder.length) {
    await bibliotek.updatePlantebildes(
      forrige.endrede_bilder.map((bilde) => ({ ...bilde, rettighet: bilde.rettighet as "eget" | "tillatelse" }))
    )
  }
  await bibliotek.updatePlantesorts(forrige.sort)
  if (forrige.ny_serie_id) {
    await bibliotek.deletePlanteseries(forrige.ny_serie_id)
  }
  if (forrige.art) {
    await bibliotek.updatePlantearts(forrige.art)
  }
  for (const soknad of forrige.soknader) {
    await droppene.updateDroppsoknads(soknad)
  }
}

const SORTFELT = [
  "fullt_navn", "farge", "fargegrupper", "nyanser", "blomst_cm_min", "blomst_cm_max", "hoyde_cm_min", "hoyde_cm_max",
  "egenskaper", "omtale",
] as const
const ARTFELT = Object.keys(artfaktaUtenNavn) as (keyof typeof artfaktaUtenNavn)[]

const rettSortforslagStep = createStep(
  "rett-sortforslag",
  async ({ id, bonde_id, ...inn }: Retting & { id: string; bonde_id: string }, { container }) => {
    const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)
    const retting = valider(forslagsrettingSkjema, inn)
    const sort = await lesEgetForslag(container, id, bonde_id, ["rettes"])
    const nyArt = sort.art.status === "foreslatt"

    // Alt kontrolleres før noe endres.
    if (retting.bilder.some((bilde) => !erOpplastet(bilde.url))) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.bildeneNyttOpplasting")
    }
    const sorthandle = tilHandle(retting.sort.fullt_navn)
    if (!sorthandle) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.sortnavnTegn")
    }
    if (sorthandle !== sort.handle) {
      const iSlekten = [
        ...(await sorterISlekt(bibliotek, sort.art.slekt.id)),
        ...(await bibliotek.listPlantesorts({ art_id: sort.art.id })),
      ]
      const finnes = iSlekten.find((annen) => annen.handle === sorthandle && annen.id !== sort.id)
      if (finnes) {
        throw feil(MedusaError.Types.DUPLICATE_ERROR, FINNES[finnes.status])
      }
    }

    const bilder = [...sort.bilder].sort((a, b) => a.rekkefolge - b.rekkefolge)
    const kjente = new Set(bilder.map((bilde) => bilde.url))
    const frilagt = await lesFrilagt(
      container,
      retting.bilder.flatMap((bilde) => (kjente.has(bilde.url) ? [] : [bilde.url]))
    )
    const forrige: ForRetting = {
      sort: {
        id: sort.id,
        handle: sort.handle,
        navn: sort.navn,
        ...Object.fromEntries(SORTFELT.map((felt) => [felt, sort[felt]])),
        serie_id: sort.serie_id,
        status: sort.status,
        rettet_at: sort.rettet_at,
        forrige: sort.forrige,
      },
      art: nyArt ? { id: sort.art.id, ...Object.fromEntries(ARTFELT.map((felt) => [felt, sort.art[felt]])) } : null,
      ny_serie_id: null,
      slettede_bilder: [],
      endrede_bilder: [],
      nye_bilder: [],
      soknader: [],
    }
    // Forslaget slik det var, for administrator: hva bonden har endret.
    const slikDetVar = {
      sort: { ...Object.fromEntries(SORTFELT.map((felt) => [felt, sort[felt]])), serie: sort.serie?.navn ?? null },
      art: nyArt ? Object.fromEntries(ARTFELT.map((felt) => [felt, sort.art[felt]])) : null,
      bilder: bilder.map((bilde) => ({
        url: bilde.url,
        rettighet: bilde.rettighet,
        kilde: bilde.kilde,
        kreditering: bilde.kreditering,
        ki_generert: bilde.ki_generert,
      })),
    }

    // Setter selv alt tilbake hvis et av kallene under feiler, for da kjøres ikke kompenseringen til dette steget.
    try {
      if (nyArt && retting.art) {
        await bibliotek.updatePlantearts({ id: sort.art.id, ...retting.art })
      }
      const { serie: serienavn, ...fakta } = retting.sort
      const serie = await finnEllerLagSerie(bibliotek, sort.art, serienavn)
      forrige.ny_serie_id = serie.ny ? serie.id : null
      await bibliotek.updatePlantesorts({
        id: sort.id,
        ...fakta,
        handle: sorthandle,
        navn: utenSerie(fakta.fullt_navn, serienavn),
        serie_id: serie.id,
        status: "foreslatt",
        rettet_at: new Date(),
        forrige: slikDetVar,
      })

      // Bildene: de hun har tatt bort, slettes, de hun har beholdt, får det hun har skrevet om dem, og de nye lages.
      const nyeUrler = new Set(retting.bilder.map((bilde) => bilde.url))
      forrige.slettede_bilder = bilder.filter((bilde) => !nyeUrler.has(bilde.url)).map((bilde) => bilde.id)
      if (forrige.slettede_bilder.length) {
        await bibliotek.softDeletePlantebildes(forrige.slettede_bilder)
      }
      const beholdt = new Map(bilder.map((bilde) => [bilde.url, bilde]))
      for (const [i, bilde] of retting.bilder.entries()) {
        const gammelt = beholdt.get(bilde.url)
        if (gammelt) {
          forrige.endrede_bilder.push({
            id: gammelt.id,
            rettighet: gammelt.rettighet,
            kilde: gammelt.kilde,
            kreditering: gammelt.kreditering,
            ki_generert: gammelt.ki_generert,
            rekkefolge: gammelt.rekkefolge,
          })
          await bibliotek.updatePlantebildes({ id: gammelt.id, ...bilde, rekkefolge: i })
        } else {
          const nytt = await bibliotek.createPlantebildes({
            ...bilde,
            frilagt: frilagt.get(bilde.url) ?? null,
            rolle: "annet",
            status: "foreslatt",
            rekkefolge: i,
            sort_id: sort.id,
          })
          forrige.nye_bilder.push(nytt.id)
        }
      }

      // Har navnet endret seg, følger søknadene og utkastene hennes med til den nye adressen.
      if (sorthandle !== sort.handle) {
        forrige.soknader = await byttAdresse(
          container,
          { art: sort.art.handle, sort: sort.handle },
          { art: sort.art.handle, sort: sorthandle }
        )
      }
    } catch (e) {
      await tilbakeForRetting(container, forrige)
      throw e
    }
    return new StepResponse(sort.id, forrige)
  },
  async (forrige, { container }) => {
    if (forrige) {
      await tilbakeForRetting(container, forrige)
    }
  }
)

export const rettSortforslagWorkflow = createWorkflow(
  "rett-sortforslag",
  function (inn: Retting & { id: string; bonde_id: string }) {
    const id = rettSortforslagStep(inn)
    // Administrator får beskjed (src/subscribers/varsle-admin.ts).
    emitEventStep({ eventName: "sortforslag.rettet", data: transform({ id }, ({ id }) => ({ id })) })
    return new WorkflowResponse(id)
  }
)
