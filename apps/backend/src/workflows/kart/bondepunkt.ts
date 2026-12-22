import type { InferTypeOf, MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { avstandKm } from "../../lib/kart"
import { feil } from "../../lib/tekster"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { KART_MODULE } from "../../modules/kart"
import type Bondepunkt from "../../modules/kart/models/bondepunkt"
import type { Presisjon } from "../../modules/kart/models/bondepunkt"
import { bareSifre } from "../../modules/kart/service"
import type KartService from "../../modules/kart/service"
import { adressepunkt, adressetall, kommunepunkt } from "./kilder"

// NÅLEN TIL BONDEN (docs/kart.md, «Personvern: området, ikke adressen»):
//   Bare området (standard): midt i postnummerområdet. Har postnummeret færre enn 50 adresser i Kartverkets
//     adresseregister, midt i kommunen i stedet, så midten av området ikke peker ut et hus.
//   Hele adressen: i Norge adressen slått opp hos Kartverket. Finnes den ikke, og i Sverige og Danmark, starter nålen
//     midt i postnummerområdet, og bonden drar den på plass i admin (flyttBondepunktWorkflow).
//   Uten postnummer: ingen nål. Hun står i listen, men ikke på kartet.

type Bondepunktrad = InferTypeOf<typeof Bondepunkt>
type Nytt = { lat: number; lon: number; presisjon: Presisjon; kilde: string }
export type Visning = "omrade" | "hele"

// Under så mange adresser settes nålen midt i kommunen.
const FAA_ADRESSER = 50
// Så langt fra postnummerområdet kan bonden dra nålen.
const MAKS_KM = 50

type Grunnlag = { land: string; postnummer: string; adresse: string; visning: Visning; grunnlag: string }

// Det punktet regnes ut fra: landet, postnummeret, visningen under Besøk og adressen når hele adressen vises.
async function lesGrunnlag(container: MedusaContainer, bonde_id: string): Promise<Grunnlag> {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const [[bonde], [side]] = await Promise.all([
    bonder.listBondes({ id: bonde_id }, { take: 1, select: ["id", "land", "postnummer", "adresse"] }),
    bonder.listBondesides({ bonde_id }, { take: 1, select: ["besok"] }),
  ])
  if (!bonde) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.ikkeBonde")
  }
  const visning: Visning = (side?.besok as { adresse?: string } | null)?.adresse === "hele" ? "hele" : "omrade"
  const land = bonde.land || "NO"
  const postnummer = bonde.postnummer ? bareSifre(bonde.postnummer) : ""
  const adresse = visning === "hele" ? (bonde.adresse ?? "").trim() : ""
  return { land, postnummer, adresse, visning, grunnlag: [land, postnummer, visning, adresse].join("|") }
}

// Punktet når bonden viser bare området. Antallet adresser hentes første gang og huskes på postnummeret.
async function omradepunkt(kart: KartService, land: string, postnummer: string): Promise<Nytt | null> {
  const [rad] = await kart.listPostnummerpunkts({ land, postnummer }, { take: 1 })
  if (!rad) {
    return null
  }
  if (land === "NO" && rad.kommune) {
    const adresser = rad.adresser ?? (await adressetall(postnummer))
    if (rad.adresser === null) {
      await kart.updatePostnummerpunkts({ id: rad.id, adresser })
    }
    if (adresser < FAA_ADRESSER) {
      return { ...(await kommunepunkt(rad.kommune)), presisjon: "kommune", kilde: "kartverket-kommune" }
    }
  }
  return { lat: rad.lat, lon: rad.lon, presisjon: "omrade", kilde: rad.kilde }
}

async function nyttPunkt(kart: KartService, g: Grunnlag): Promise<Nytt | null> {
  if (!g.postnummer) {
    return null
  }
  if (g.visning === "omrade") {
    return omradepunkt(kart, g.land, g.postnummer)
  }
  const adresse = g.land === "NO" && g.adresse ? await adressepunkt(g.adresse, g.postnummer) : null
  if (adresse) {
    return { ...adresse, presisjon: "adresse", kilde: "kartverket-adresse" }
  }
  const start = await kart.finnPostnummer(g.land, g.postnummer)
  return start ? { lat: start.lat, lon: start.lon, presisjon: "omrade", kilde: g.land === "NO" ? "kartverket" : "geonames" } : null
}

// Skriver punktet, eller sletter det når det ikke finnes noe. Gir raden som var der før, til angringen.
async function skriv(kart: KartService, bonde_id: string, forrige: Bondepunktrad | undefined, ny: Nytt | null, grunnlag: string) {
  if (!ny) {
    if (forrige) {
      await kart.deleteBondepunkts(forrige.id)
    }
    return
  }
  const verdier = { ...ny, grunnlag, oppdatert: new Date() }
  if (forrige) {
    await kart.updateBondepunkts({ id: forrige.id, ...verdier })
    return
  }
  try {
    await kart.createBondepunkts({ bonde_id, ...verdier })
  } catch (feil) {
    // Lagringen av Besøk og visningen i admin kan regne ut nålen samtidig. Da finnes raden nå, og den oppdateres.
    const [na] = await kart.listBondepunkts({ bonde_id }, { take: 1 })
    if (!na) {
      throw feil
    }
    await kart.updateBondepunkts({ id: na.id, ...verdier })
  }
}

type Angring = { bonde_id: string; forrige: Bondepunktrad | null } | undefined

async function angre(angring: Angring, { container }: { container: MedusaContainer }) {
  if (!angring) {
    return
  }
  const kart: KartService = container.resolve(KART_MODULE)
  const [na] = await kart.listBondepunkts({ bonde_id: angring.bonde_id }, { take: 1 })
  if (na) {
    await kart.deleteBondepunkts(na.id)
  }
  const forrige = angring.forrige
  if (forrige) {
    await kart.createBondepunkts({
      bonde_id: forrige.bonde_id,
      lat: forrige.lat,
      lon: forrige.lon,
      presisjon: forrige.presisjon,
      kilde: forrige.kilde,
      grunnlag: forrige.grunnlag,
      oppdatert: forrige.oppdatert,
    })
  }
}

const vis = (punkt: Pick<Bondepunktrad, "lat" | "lon" | "presisjon" | "kilde"> | Nytt | null) =>
  punkt ? { lat: punkt.lat, lon: punkt.lon, presisjon: punkt.presisjon, dratt: punkt.kilde === "bonde" } : null

// Regner ut nålen på nytt når grunnlaget er endret. tving: også når det er det samme (postnumrene er lastet på
// nytt), men ikke når bonden har dratt nålen selv. Gir nålen slik kundene ser den, og hvor den står med «Bare
// området», så admin kan vise begge.
export async function oppdaterBondepunkt(container: MedusaContainer, bonde_id: string, tving = false) {
  const kart: KartService = container.resolve(KART_MODULE)
  const g = await lesGrunnlag(container, bonde_id)
  const [forrige] = await kart.listBondepunkts({ bonde_id }, { take: 1 })
  const uendret = forrige && forrige.grunnlag === g.grunnlag && (!tving || forrige.kilde === "bonde")
  const ny = uendret ? null : await nyttPunkt(kart, g)
  if (!uendret) {
    await skriv(kart, bonde_id, forrige, ny, g.grunnlag)
  }
  const punkt = uendret ? forrige : ny
  return {
    resultat: { punkt: vis(punkt), visning: g.visning, postnummer: !!g.postnummer },
    angring: uendret ? undefined : { bonde_id, forrige: forrige ?? null },
    omrade: async () =>
      g.visning === "omrade" ? vis(punkt) : g.postnummer ? vis(await omradepunkt(kart, g.land, g.postnummer)) : null,
  }
}

type BeregnInn = { bonde_id: string; tving?: boolean; med_omrade?: boolean }

const beregnBondepunktStep = createStep(
  "beregn-bondepunkt",
  async ({ bonde_id, tving, med_omrade }: BeregnInn, { container }) => {
    const { resultat, angring, omrade } = await oppdaterBondepunkt(container, bonde_id, tving)
    return new StepResponse({ ...resultat, omrade: med_omrade ? await omrade() : null }, angring)
  },
  angre
)

// Når bonden lagrer profilen eller Besøk (src/subscribers/kart-bondepunkt.ts), og når admin viser nålen.
// med_omrade: gi også punktet for «Bare området», til kartet i admin.
export const beregnBondepunktWorkflow = createWorkflow("beregn-bondepunkt", function (inn: BeregnInn) {
  return new WorkflowResponse(beregnBondepunktStep(inn))
})

type FlyttInn = { bonde_id: string; lat: number; lon: number }

const flyttBondepunktStep = createStep(
  "flytt-bondepunkt",
  async ({ bonde_id, lat, lon }: FlyttInn, { container }) => {
    const kart: KartService = container.resolve(KART_MODULE)
    const g = await lesGrunnlag(container, bonde_id)
    if (g.visning !== "hele") {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kart.bareHele")
    }
    const start = g.postnummer ? await kart.finnPostnummer(g.land, g.postnummer) : null
    if (!start) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kart.utenPostnummer")
    }
    if (avstandKm(start, { lat, lon }) > MAKS_KM) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.kart.forLangt", { km: MAKS_KM })
    }
    const [forrige] = await kart.listBondepunkts({ bonde_id }, { take: 1 })
    const ny: Nytt = { lat, lon, presisjon: "adresse", kilde: "bonde" }
    await skriv(kart, bonde_id, forrige, ny, g.grunnlag)
    return new StepResponse(vis(ny)!, { bonde_id, forrige: forrige ?? null })
  },
  angre
)

// Bonden drar nålen på kartet i admin. Bare når hun viser hele adressen, og høyst 50 km fra postnummerområdet.
// Nålen står til hun endrer postnummeret, adressen eller visningen.
export const flyttBondepunktWorkflow = createWorkflow("flytt-bondepunkt", function (inn: FlyttInn) {
  return new WorkflowResponse(flyttBondepunktStep(inn))
})
