import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { fase } from "../../lib/fase"
import { lesMedbonderI } from "../../lib/medbonde"
import { betalteEposter, nyNokkel, osloDato, sisteDato } from "../../lib/folging"
import { folgingDekkerSluttsalg, type Folgerkandidat } from "../../lib/kjopervarsel"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { BONDEAPI_MODULE } from "../../modules/bondeapi"
import type BondeapiService from "../../modules/bondeapi/service"
import { DROPP_MODULE } from "../../modules/dropp"
import type DroppService from "../../modules/dropp/service"
import type { Utsendingstype } from "../../modules/folging/models/felles"
import { eposterMedPlanlagtBrett } from "../brett/planlagt-brett"
import { folgingene, type Grunn } from "./felles"

// UTSENDINGENE: en hendelse (dropp.apnet, dropp.frist_snart, hendelse.lagt_ut) blir én utsending, med én mottaker per
// abonnent som lytter. Selve sendingen gjøres av jobben (src/workflows/folging/send.ts).
// - dropp_apnet: de som følger bonden med «dropp» på, en av sortene i droppet, eller slekten til en av sortene.
// - frist_snart: de som følger bonden med «frist» på. (Når kassen finnes, skal de som har bestilt, tas bort.)
// «Bonden» i et dropp er hovedbonden og medbøndene (src/modules/dropp/models/medbonde.ts): følgerne til alle får
// e-posten (Marte 2026-12-23).
// - ny_hendelse: de som følger bonden med «hendelser» på.
// - sluttsalg: rabattkoden bonden sender i sluttsalget (src/workflows/dropp/send-rabattkode.ts). De som følger bonden
//   eller en medbonde med «dropp» på, og har sagt ja til teksten som nevner det som er igjen. Ikke de som har betalt
//   for en bestilling i droppet: de får kjøpernes e-post, eller ingen (src/lib/kjopervarsel.ts).
// Den som er med flere ganger, får én mottakerrad med alle grunnene. Sperrede, stoppede og de med pause får en rad
// som «hoppet_over», så det kan ses hvorfor de ikke fikk noe.

export type Utsendingsinn = { type: Exclude<Utsendingstype, "velkommen" | "nyhetsbrev">; kilde_id: string }

const KILDETYPE = { dropp_apnet: "dropp", frist_snart: "dropp", ny_hendelse: "hendelse", sluttsalg: "rabattkode" } as const
const DAGER_FOR_FRIST = 3
const DOGN = 24 * 60 * 60 * 1000

type Treff = { bonde_id: string; folginger: (Grunn & { abonnent_id: string })[]; bestilt?: Set<string> } | null

export type Sluttsalgsfolger = Folgerkandidat & { abonnent_id: string; grunner: (Grunn & { abonnent_id: string })[] }

// FØLGERNE SOM KAN FÅ RABATTKODEN, én per abonnent, med følgingene som dekker sluttsalget (valget og samtykket).
// Null når koden ikke skal til følgerne: stoppet, eller bare for kjøperne. Om droppet er i sluttsalget nå (frister), og
// om abonnenten er stoppet eller har bestilt, avgjøres av den som bruker svaret (lagUtsending og velgMottakere).
export async function lesSluttsalgsfolgere(container: MedusaContainer, rabattkode_id: string) {
  const tjeneste = folgingene(container)
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "rabattkode",
    fields: [
      "hvem", "stoppet_at", "dropp.id", "dropp.status", "dropp.frist_at", "dropp.stenger_at", "dropp.bonde.id",
      "dropp.medbonder.bonde_id",
    ],
    filters: { id: rabattkode_id },
  })
  const kode = data[0]
  const dropp = kode?.dropp
  if (!kode || !dropp?.bonde || kode.stoppet_at || kode.hvem !== "alle") {
    return null
  }
  // Hovedbonden først, som for «åpnet».
  const bondene = [dropp.bonde.id, ...(await lesMedbonderI(container, dropp.medbonder)).map((b) => b.id)]
  const folginger = (
    await Promise.all(
      bondene.map((mal_id) => tjeneste.listFolgings({ mal_type: "bonde", mal_id, avsluttet_at: null }, { take: null }))
    )
  ).flat()
  const samtykker = folginger.length
    ? await tjeneste.listSamtykkes(
        { folging_id: folginger.map((f) => f.id) },
        { select: ["folging_id", "ja", "tekst", "created_at"], order: { created_at: "DESC" }, take: null }
      )
    : []
  const siste = new Map<string, { ja: boolean; tekst: string }>()
  for (const s of samtykker) {
    if (s.folging_id && !siste.has(s.folging_id)) {
      siste.set(s.folging_id, { ja: s.ja, tekst: s.tekst })
    }
  }
  const dekket = folginger
    .map((f) => ({ f, kandidat: { avsluttet_at: f.avsluttet_at, valg: f.valg as string[], samtykke: siste.get(f.id) ?? null } }))
    .filter(({ kandidat }) => folgingDekkerSluttsalg(kandidat))
  const abonnenter = dekket.length
    ? await tjeneste.listAbonnents({ id: [...new Set(dekket.map(({ f }) => f.abonnent_id))] }, { take: null })
    : []
  const folgere: Sluttsalgsfolger[] = abonnenter.map((a) => {
    const egne = dekket.filter(({ f }) => f.abonnent_id === a.id)
    return {
      abonnent_id: a.id,
      epost: a.epost,
      sperret_at: a.sperret_at,
      stoppet_at: a.stoppet_at,
      pause_til: a.pause_til,
      folginger: egne.map(({ kandidat }) => kandidat),
      grunner: egne.map(({ f }) => ({ id: f.id, mal_type: f.mal_type, mal_id: f.mal_id, abonnent_id: f.abonnent_id })),
    }
  })
  return {
    bonde_id: dropp.bonde.id,
    dropp_id: dropp.id,
    frister: { status: dropp.status, frist_at: dropp.frist_at, stenger_at: dropp.stenger_at },
    folgere,
  }
}

async function finnLyttere(container: MedusaContainer, { type, kilde_id }: Utsendingsinn): Promise<Treff> {
  const tjeneste = folgingene(container)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bondefolgere = async (bonde_id: string, valg: string) =>
    (await tjeneste.listFolgings({ mal_type: "bonde", mal_id: bonde_id, avsluttet_at: null }, { take: null })).filter(
      (f) => (f.valg as string[]).includes(valg)
    )
  const somGrunn = (f: { id: string; mal_type: Grunn["mal_type"]; mal_id: string | null; abonnent_id: string }) => ({
    id: f.id,
    mal_type: f.mal_type,
    mal_id: f.mal_id,
    abonnent_id: f.abonnent_id,
  })

  if (type === "sluttsalg") {
    const sluttsalg = await lesSluttsalgsfolgere(container, kilde_id)
    return sluttsalg && fase(sluttsalg.frister) === "sluttsalg"
      ? {
          bonde_id: sluttsalg.bonde_id,
          folginger: sluttsalg.folgere.flatMap((f) => f.grunner),
          bestilt: await betalteEposter(container, sluttsalg.dropp_id),
        }
      : null
  }

  if (type === "ny_hendelse") {
    const [[hendelse], [venter]] = await Promise.all([
      (container.resolve(BONDE_MODULE) as BondeService).listHendelses({ id: kilde_id }, { take: 1 }),
      (container.resolve(BONDEAPI_MODULE) as BondeapiService).listVenterBekreftelses(
        { hendelse_id: kilde_id, bekreftet_at: null },
        { take: 1, select: ["id"] }
      ),
    ])
    // Bare hendelser som fortsatt skal skje. En hendelse lagt inn med API eller MCP venter til bonden har bekreftet
    // den (docs/api-og-mcp.md, prinsipp 3). Da sendes hendelse.lagt_ut på nytt.
    if (!hendelse || venter || sisteDato(hendelse) < osloDato()) {
      return null
    }
    return { bonde_id: hendelse.bonde_id, folginger: (await bondefolgere(hendelse.bonde_id, "hendelser")).map(somGrunn) }
  }

  const { data } = await query.graph({
    entity: "dropp",
    fields: [
      "id", "status", "frist_at", "bonde.id", "medbonder.bonde_id",
      "varer.plantesort.id", "varer.plantesort.art.slekt.id",
    ],
    filters: { id: kilde_id },
  })
  const dropp = data[0]
  if (!dropp?.bonde || dropp.status !== "apent") {
    return null
  }
  // Hovedbonden først: den som følger både hovedbonden og en medbonde, får e-posten fra hovedbonden.
  const bondene = [dropp.bonde.id, ...(await lesMedbonderI(container, dropp.medbonder)).map((b) => b.id)]
  const folgereAvBondene = async (valg: string) =>
    (await Promise.all(bondene.map((bonde_id) => bondefolgere(bonde_id, valg)))).flat()
  if (type === "frist_snart") {
    const frist = dropp.frist_at ? new Date(dropp.frist_at).getTime() : 0
    if (!frist || frist <= Date.now() || frist - Date.now() > DAGER_FOR_FRIST * DOGN) {
      return null
    }
    return {
      bonde_id: dropp.bonde.id,
      folginger: (await folgereAvBondene("frist")).map(somGrunn),
      // Den som har betalt for en bestilling i droppet, trenger ikke påminnelsen.
      bestilt: await betalteEposter(container, dropp.id),
    }
  }
  const sorter = (dropp.varer ?? []).flatMap((v) => (v?.plantesort ? [v.plantesort] : []))
  const sortIder = [...new Set(sorter.map((s) => s.id))]
  const slektIder = [...new Set(sorter.flatMap((s) => (s.art?.slekt?.id ? [s.art.slekt.id] : [])))]
  const [bonde, sort, slekt] = await Promise.all([
    folgereAvBondene("dropp"),
    sortIder.length
      ? tjeneste.listFolgings({ mal_type: "sort", mal_id: sortIder, avsluttet_at: null }, { take: null })
      : [],
    slektIder.length
      ? tjeneste.listFolgings({ mal_type: "slekt", mal_id: slektIder, avsluttet_at: null }, { take: null })
      : [],
  ])
  return { bonde_id: dropp.bonde.id, folginger: [...bonde, ...sort, ...slekt].map(somGrunn) }
}

// Lager utsendingen og mottakerne. Finnes den, eller er det ingen grunn til den lenger, skjer ingenting.
// Gir id-en til den nye utsendingen.
export async function lagUtsending(container: MedusaContainer, inn: Utsendingsinn) {
  const tjeneste = folgingene(container)
  const kilde = { type: inn.type, kilde_type: KILDETYPE[inn.type], kilde_id: inn.kilde_id }
  const [finnes] = await tjeneste.listUtsendings(kilde, { take: 1, select: ["id"] })
  if (finnes) {
    return null
  }
  const treff = await finnLyttere(container, inn)
  if (!treff) {
    return null
  }
  const perAbonnent = new Map<string, Grunn[]>()
  for (const { abonnent_id, ...grunn } of treff.folginger) {
    perAbonnent.set(abonnent_id, [...(perAbonnent.get(abonnent_id) ?? []), grunn])
  }
  const abonnenter = perAbonnent.size
    ? await tjeneste.listAbonnents({ id: [...perAbonnent.keys()] }, { take: null })
    : []
  let utsending
  try {
    utsending = await tjeneste.createUtsendings({ ...kilde, bonde_id: treff.bonde_id })
  } catch (e) {
    // Lytteren og nattjobben kan lage den samtidig. Den som kom først, vinner.
    const [kom] = await tjeneste.listUtsendings(kilde, { take: 1, select: ["id"] })
    if (kom) {
      return null
    }
    throw e
  }
  const na = new Date()
  // Har hun lagret et brett i droppet, får hun e-posten om brettet (src/workflows/brett/planlagt-brett.ts), ikke
  // denne i tillegg: høyst én e-post om at droppet åpnet.
  const planlagt =
    inn.type === "dropp_apnet" && abonnenter.length ? await eposterMedPlanlagtBrett(container, inn.kilde_id) : null
  if (abonnenter.length) {
    await tjeneste.createMottakers(
      abonnenter.map((a) => {
        const stopp = a.sperret_at
          ? "Adressen er sperret"
          : a.stoppet_at
            ? "Hun har stoppet all e-post"
            : a.pause_til && new Date(a.pause_til) > na
              ? "Hun har pause"
              : treff.bestilt?.has(a.epost)
                ? "Har bestilt i droppet"
                : planlagt?.has(a.epost.toLowerCase())
                  ? "Får e-posten om brettet hun lagret"
                  : null
        const grunner = perAbonnent.get(a.id)!.sort(
          (x, y) => Number(y.mal_type === "bonde") - Number(x.mal_type === "bonde")
        )
        return {
          utsending_id: utsending.id,
          abonnent_id: a.id,
          grunn: { folginger: grunner },
          folging_id: grunner[0].id,
          // Bonden e-posten er fra: den hun følger (hovedbonden eller en medbonde), ellers bonden som eier kilden.
          // Grensen på én e-post om dagen per bonde regnes av denne (src/workflows/folging/send.ts).
          bonde_id: (grunner[0].mal_type === "bonde" && grunner[0].mal_id) || treff.bonde_id,
          status: stopp ? ("hoppet_over" as const) : ("venter" as const),
          merknad: stopp,
          planlagt_at: na,
          nokkel: nyNokkel(),
        }
      })
    )
  }
  return utsending.id
}

const lagUtsendingStep = createStep(
  "lag-utsending",
  async (inn: Utsendingsinn, { container }) => {
    const id = await lagUtsending(container, inn)
    return new StepResponse(id, id)
  },
  async (id, { container }) => {
    if (id) {
      await folgingene(container).deleteUtsendings(id)
    }
  }
)

export const lagUtsendingWorkflow = createWorkflow("lag-utsending", function (inn: Utsendingsinn) {
  return new WorkflowResponse(lagUtsendingStep(inn))
})

// NATTJOBBEN (regel 1 i docs/folg-og-varsler.md): meldingskøen er bare i minnet lokalt, og en lytter kan feile.
// Her lages det som mangler. Utsendingen er unik, så det gjør ingenting om lytteren også lager den.
// Bare det som har skjedd de siste to døgnene tas med, så et dropp som har vært åpent lenge, eller en hendelse lagt
// inn før varslene fantes, ikke gir e-post om noe gammelt. «Åpnet» er apnet_at (satt når droppet går til åpent), ikke
// updated_at, som endres av enhver redigering. Dropp som var åpne før apnet_at fantes, får aldri «åpnet» herfra.
const finnManglendeStep = createStep(
  "finn-manglende",
  async (_: void, { container }) => {
    const droppene: DroppService = container.resolve(DROPP_MODULE)
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const na = Date.now()
    const siden = new Date(na - 2 * DOGN)
    const [nyligApnet, medFrist, hendelser] = await Promise.all([
      droppene.listDropps({ status: "apent", apnet_at: { $gte: siden } }, { select: ["id"], take: null }),
      droppene.listDropps(
        { status: "apent", frist_at: { $gt: new Date(na), $lte: new Date(na + DAGER_FOR_FRIST * DOGN) } },
        { select: ["id"], take: null }
      ),
      // Om datoene er passert, og om hendelsen venter på bekreftelse, avgjør finnLyttere.
      bonder.listHendelses({ created_at: { $gte: siden } }, { select: ["id"], take: null }),
    ])
    const laget: string[] = []
    const kandidater: Utsendingsinn[] = [
      ...nyligApnet.map((d) => ({ type: "dropp_apnet" as const, kilde_id: d.id })),
      ...medFrist.map((d) => ({ type: "frist_snart" as const, kilde_id: d.id })),
      ...hendelser.map((h) => ({ type: "ny_hendelse" as const, kilde_id: h.id })),
    ]
    for (const inn of kandidater) {
      const id = await lagUtsending(container, inn)
      if (id) {
        laget.push(id)
      }
    }
    return new StepResponse(laget, laget)
  },
  async (laget, { container }) => {
    if (laget?.length) {
      await folgingene(container).deleteUtsendings(laget)
    }
  }
)

export const finnManglendeUtsendingerWorkflow = createWorkflow("finn-manglende-utsendinger", function () {
  return new WorkflowResponse(finnManglendeStep())
})
