import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { innstillingslenke, lesMal, maskert } from "../../lib/folging"
import { feil, tekst } from "../../lib/tekster"
import { locale } from "../../lib/varsel"
import { BONDEVALG } from "../../modules/folging/models/felles"
import {
  angreEndringer,
  endringslogg,
  folgingene,
  grunnerI,
  samtykketekst,
  type Endringer,
} from "./felles"
import type { EtterAvmelding } from "./skjema"

// AVMELDING MED ETT TRYKK (docs/folg-og-varsler.md, «Avmeldingen, så vi ikke mister kunden», og
// design/blaatrykk/varsler-av.html). Nøkkelen står på mottakerraden og virker for alltid.
// - Ett trykk melder av det hun forventer: alt om bonden, planten eller nyhetsbrevet e-posten gjaldt. Velkomsten
//   melder av alt hun fulgte i det trykket. En ukesamling om flere ting (?alt=1) stopper all e-post.
// - Krever ingen innlogging. Bare POST melder av: e-postprogrammets egen knapp (List-Unsubscribe-Post, RFC 8058) og
//   «Meld av»-knappen på siden. GET bare leser, for lenkeskannere (som Defender SafeLinks) henter lenkene i e-post og
//   ville ellers meldt folk av. Avmeldingen skjer bare første gang for en nøkkel (mottaker.avmeldt_at). Senere kall
//   endrer ingenting, så et valg hun tok etterpå («Bare når hun åpner et dropp») blir stående når lenken åpnes igjen.
// - Etterpå kan hun velge noe mindre, med ett trykk per valg, og si hvorfor.

const PAUSE_DAGER = 30
const DAG = 24 * 60 * 60 * 1000

type Inn = { nokkel: string; alt?: boolean }

async function finnMottaker(container: MedusaContainer, nokkel: string) {
  const [mottaker] = await folgingene(container).listMottakers(
    { nokkel },
    { relations: ["utsending", "abonnent"], take: 1 }
  )
  if (!mottaker) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.folg.fantIkkeAvmelding")
  }
  return mottaker
}

// Følgingene avmeldingen gjelder: alt i velkomsten, ellers den e-posten handlet om.
function gjelder(mottaker: Awaited<ReturnType<typeof finnMottaker>>) {
  const grunner = grunnerI(mottaker.grunn)
  if (mottaker.utsending.type === "velkommen") {
    return grunner.map((g) => g.id)
  }
  return [mottaker.folging_id ?? grunner[0]?.id].filter((id): id is string => Boolean(id))
}

type Nokkelstand = { id: string; avmeldt_at: Date | null; etter_valg: string | null }
type Angre = { endringer: Endringer; mottaker: Nokkelstand }

async function angreNokkel(container: MedusaContainer, angre: Angre | null | undefined) {
  if (!angre) {
    return
  }
  const tjeneste = folgingene(container)
  await angreEndringer(tjeneste, angre.endringer)
  await tjeneste.updateMottakers(angre.mottaker)
}

const meldAvStep = createStep(
  "meld-av",
  async ({ nokkel, alt }: Inn, { container }) => {
    const tjeneste = folgingene(container)
    const mottaker = await finnMottaker(container, nokkel)
    if (mottaker.avmeldt_at) {
      return new StepResponse(mottaker.id, null as Angre | null)
    }
    const abonnent = mottaker.abonnent
    const sprak = abonnent.sprak
    const logg = endringslogg(tjeneste)
    const angre: Angre = {
      endringer: logg.angre,
      mottaker: { id: mottaker.id, avmeldt_at: null, etter_valg: mottaker.etter_valg },
    }
    await tjeneste.updateMottakers({ id: mottaker.id, avmeldt_at: new Date(), etter_valg: alt ? "alt" : null })
    if (alt) {
      if (!abonnent.stoppet_at) {
        await logg.abonnent(abonnent, { stoppet_at: new Date() })
        await logg.samtykke({ abonnent_id: abonnent.id, ja: false, tekst: tekst(sprak, "samtykke.stopp"), kilde: "avmelding" })
      }
      return new StepResponse(mottaker.id, angre as Angre | null)
    }
    const ider = gjelder(mottaker)
    const folginger = ider.length ? await tjeneste.listFolgings({ id: ider, abonnent_id: abonnent.id }) : []
    const navn = await lesMal(container, folginger, locale(sprak))
    for (const f of folginger.filter((f) => !f.avsluttet_at)) {
      await logg.folging(f, { avsluttet_at: new Date() })
      await logg.samtykke({
        abonnent_id: abonnent.id,
        folging_id: f.id,
        ja: false,
        tekst: tekst(sprak, "samtykke.avmeldt", {
          navn: f.mal_type === "nyhetsbrev" ? tekst(sprak, "epost.folg.avNyhetsbrev") : navn(f)?.navn ?? "",
        }),
        kilde: "avmelding",
      })
    }
    return new StepResponse(mottaker.id, angre as Angre | null)
  },
  async (angre, { container }) => {
    await angreNokkel(container, angre)
  }
)

export const meldAvWorkflow = createWorkflow("meld-av", function (inn: Inn) {
  return new WorkflowResponse(meldAvStep(inn))
})

// SIDEN ETTER AVMELDINGEN: hva hun meldte av, hvordan det står nå, og valgene i rekkefølgen fra skissen.
export type Avmeldingstype = "bonde" | "frist" | "plante" | "nyhetsbrev"

export type Avmelding = {
  type: Avmeldingstype
  // Det hun meldte av: «Blomster i Byen», «Skabiosa», eller tomt for nyhetsbrevet.
  navn: string
  bilde: { url: string; fokus: string | null; zoom: number | null; portrett: boolean } | null
  // «k•••@gmail.com». Siden kan åpnes av hvem som helst med lenken.
  epost: string
  // /varsler/<lenke>: «Velg nøyaktig hva du får».
  lenke: string
  status: {
    folger: boolean
    valg: string[]
    takt: "straks" | "uke"
    stoppet: boolean
    pause_til: string | null
    sperret: boolean
  }
  // «Bare én sort»: en sort fra droppet e-posten var om, i slekten hun meldte av.
  sort: { id: string; navn: string } | null
  valg: string[]
  // Det siden skal vise øverst nå: «av» rett etter avmeldingen, ellers det hun valgte sist med denne lenken, så
  // lenken kan åpnes på nytt. «igjen» er følgingen tilbake (Angre, eller slått på et annet sted), «alt» er stopp
  // all e-post, og «aldri» er sperret. Et valg som ikke stemmer med det som står nå, vises ikke.
  tilstand: Tilstand
}

// «klar»: lenken er ikke brukt ennå. Siden viser «Meld av»-knappen (GET melder aldri av, se over).
export type Tilstand =
  | "klar"
  | "av"
  | "igjen"
  | "alt"
  | "aldri"
  | "bare_dropp"
  | "uten_frist"
  | "uke"
  | "pause"
  | "bare_sort"
  | "sjelden"

function tilstandNa(
  avmeldt: boolean,
  etter_valg: string | null,
  s: { folger: boolean; stoppet: boolean; sperret: boolean; takt: string; pause_til: string | null }
): Tilstand {
  if (s.sperret) {
    return "aldri"
  }
  if (s.stoppet) {
    return "alt"
  }
  if (!avmeldt) {
    return "klar"
  }
  if (etter_valg === "bare_sort") {
    return "bare_sort"
  }
  if (!s.folger) {
    return "av"
  }
  if (etter_valg === "bare_dropp" || etter_valg === "uten_frist" || etter_valg === "sjelden") {
    return etter_valg
  }
  if (etter_valg === "uke" && s.takt === "uke") {
    return "uke"
  }
  if (etter_valg === "pause" && s.pause_til) {
    return "pause"
  }
  return "igjen"
}

export async function lesAvmelding(container: MedusaContainer, nokkel: string): Promise<Avmelding> {
  const tjeneste = folgingene(container)
  const mottaker = await finnMottaker(container, nokkel)
  const abonnent = mottaker.abonnent
  const sprak = abonnent.sprak
  const [folging] = await tjeneste.listFolgings({ id: gjelder(mottaker).slice(0, 1), abonnent_id: abonnent.id }, { take: 1 })
  const info = folging ? (await lesMal(container, [folging], locale(sprak)))(folging) : null
  const type: Avmeldingstype =
    !folging || folging.mal_type === "nyhetsbrev"
      ? "nyhetsbrev"
      : folging.mal_type !== "bonde"
        ? "plante"
        : mottaker.utsending.type === "frist_snart"
          ? "frist"
          : "bonde"

  let sort: Avmelding["sort"] = null
  if (folging?.mal_type === "slekt" && mottaker.utsending.kilde_type === "dropp") {
    const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "dropp",
      fields: ["varer.rekkefolge", "varer.plantesort.id", "varer.plantesort.fullt_navn", "varer.plantesort.art.slekt.id"],
      filters: { id: mottaker.utsending.kilde_id },
    })
    const funnet = (data[0]?.varer ?? [])
      .filter((v) => v?.plantesort?.art?.slekt?.id === folging.mal_id)
      .sort((a, b) => (a?.rekkefolge ?? 0) - (b?.rekkefolge ?? 0))[0]?.plantesort
    sort = funnet ? { id: funnet.id, navn: funnet.fullt_navn } : null
  }
  const pause = abonnent.pause_til && new Date(abonnent.pause_til) > new Date() ? abonnent.pause_til : null
  const status = {
    folger: Boolean(folging && !folging.avsluttet_at),
    valg: (folging?.valg as string[] | undefined) ?? [],
    takt: abonnent.takt,
    stoppet: Boolean(abonnent.stoppet_at),
    pause_til: pause ? new Date(pause).toISOString() : null,
    sperret: Boolean(abonnent.sperret_at),
  }
  return {
    type,
    navn: type === "nyhetsbrev" ? "" : info?.navn ?? "",
    bilde: info?.bilde
      ? { url: info.bilde, fokus: info.bilde_fokus, zoom: info.bilde_zoom, portrett: info.mal_type === "bonde" }
      : null,
    epost: maskert(abonnent.epost),
    lenke: innstillingslenke(container, abonnent),
    status,
    sort,
    tilstand: tilstandNa(Boolean(mottaker.avmeldt_at), mottaker.etter_valg, status),
    valg: {
      bonde: ["bare_dropp", "uke", "pause"],
      frist: ["uten_frist", "bare_dropp", "uke", "pause"],
      plante: [...(sort ? ["bare_sort"] : []), "uke", "pause"],
      nyhetsbrev: ["sjelden", "uke", "pause"],
    }[type],
  }
}

// ETT TRYKK ETTERPÅ. Hvert valg gjør følgingen gjeldende igjen, med mindre enn før, eller gjelder hele adressen.
const etterAvmeldingStep = createStep(
  "etter-avmelding",
  async ({ nokkel, valg, sort_id, grunn, tekst: fritekst }: EtterAvmelding & { nokkel: string }, { container }) => {
    const tjeneste = folgingene(container)
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const mottaker = await finnMottaker(container, nokkel)
    const abonnent = mottaker.abonnent
    const sprak = abonnent.sprak
    const logg = endringslogg(tjeneste)
    const ider = gjelder(mottaker)
    const folginger = ider.length ? await tjeneste.listFolgings({ id: ider, abonnent_id: abonnent.id }) : []
    const navn = await lesMal(container, folginger, locale(sprak))
    const kilde = "avmelding"

    // Følgingen tilbake, med valgene den skal ha. Et ja lagres med teksten for valgene.
    const gjenapne = async (f: (typeof folginger)[number], nyeValg?: string[]) => {
      const valgene = nyeValg ?? (f.valg as string[])
      if (!f.avsluttet_at && (f.valg as string[]).join() === valgene.join()) {
        return
      }
      await logg.folging(f, { avsluttet_at: null, valg: valgene })
      await logg.samtykke({
        abonnent_id: abonnent.id,
        folging_id: f.id,
        ja: true,
        tekst: samtykketekst(sprak, f.mal_type, navn(f)?.navn ?? "", valgene),
        kilde,
      })
    }
    const [forste] = folginger

    switch (valg) {
      case "angre":
        if (abonnent.stoppet_at) {
          await logg.abonnent(abonnent, { stoppet_at: null })
          await logg.samtykke({ abonnent_id: abonnent.id, ja: true, tekst: tekst(sprak, "samtykke.stoppAv"), kilde })
        }
        for (const f of folginger) {
          await gjenapne(f)
        }
        break
      case "bare_dropp":
      case "uten_frist":
        if (forste?.mal_type !== "bonde") {
          throw feil(MedusaError.Types.INVALID_DATA, "feil.folg.ikkeBonde")
        }
        if (valg === "bare_dropp") {
          await gjenapne(forste, ["dropp"])
        } else {
          // Det hun hadde, uten fristen. Hadde hun bare fristen, får hun resten.
          const uten = BONDEVALG.filter((v) => v !== "frist" && (forste.valg as string[]).includes(v))
          await gjenapne(forste, uten.length ? uten : BONDEVALG.filter((v) => v !== "frist"))
        }
        break
      case "uke":
        for (const f of folginger) {
          await gjenapne(f)
        }
        if (abonnent.takt !== "uke") {
          await logg.abonnent(abonnent, { takt: "uke" })
        }
        break
      case "pause":
        for (const f of folginger) {
          await gjenapne(f)
        }
        await logg.abonnent(abonnent, { pause_til: new Date(Date.now() + PAUSE_DAGER * DAG) })
        break
      case "alt":
        if (!abonnent.stoppet_at) {
          await logg.abonnent(abonnent, { stoppet_at: new Date() })
          await logg.samtykke({ abonnent_id: abonnent.id, ja: false, tekst: tekst(sprak, "samtykke.stopp"), kilde })
        }
        break
      case "sjelden":
        if (forste?.mal_type !== "nyhetsbrev") {
          throw feil(MedusaError.Types.INVALID_DATA, "feil.folg.fantIkkeFolging")
        }
        await gjenapne(forste, ["sjelden"])
        break
      case "bare_sort": {
        // Sorten må høre til slekten hun meldte av.
        const { data } = await query.graph({
          entity: "plantesort",
          fields: ["id", "fullt_navn", "art.slekt.id"],
          filters: { id: sort_id!, status: "godkjent" },
        })
        const sort = data[0]
        if (forste?.mal_type !== "slekt" || !sort || sort.art?.slekt?.id !== forste.mal_id) {
          throw feil(MedusaError.Types.INVALID_DATA, "feil.folg.sort")
        }
        const [finnes] = await tjeneste.listFolgings(
          { abonnent_id: abonnent.id, mal_type: "sort", mal_id: sort.id },
          { take: 1 }
        )
        if (finnes) {
          await gjenapne(finnes, [])
        } else {
          const ny = await logg.nyFolging({ abonnent_id: abonnent.id, mal_type: "sort", mal_id: sort.id, valg: [], kilde })
          await logg.samtykke({
            abonnent_id: abonnent.id,
            folging_id: ny.id,
            ja: true,
            tekst: samtykketekst(sprak, "sort", sort.fullt_navn, []),
            kilde,
          })
        }
        break
      }
    }

    // Hvorfor? «Jeg har aldri bedt om dette» sperrer adressen for all e-post, også om noen skriver den inn igjen.
    if (grunn) {
      const aldri = grunn === "aldri_bedt"
      if (aldri && !abonnent.sperret_at) {
        await logg.abonnent(abonnent, { sperret_at: new Date(), sperregrunn: "aldri_bedt" })
      }
      await logg.samtykke({
        abonnent_id: abonnent.id,
        folging_id: forste?.id ?? null,
        ja: false,
        tekst: tekst(sprak, aldri ? "samtykke.aldriBedt" : "samtykke.grunn"),
        grunn: fritekst ? `${grunn}: ${fritekst}` : grunn,
        kilde,
      })
    }
    // Valget huskes på nøkkelen, så siden viser det igjen når lenken åpnes på nytt.
    const angre: Angre = {
      endringer: logg.angre,
      mottaker: { id: mottaker.id, avmeldt_at: mottaker.avmeldt_at, etter_valg: mottaker.etter_valg },
    }
    if (valg) {
      await tjeneste.updateMottakers({ id: mottaker.id, avmeldt_at: mottaker.avmeldt_at ?? new Date(), etter_valg: valg })
    }
    return new StepResponse(mottaker.id, angre)
  },
  async (angre, { container }) => {
    await angreNokkel(container, angre)
  }
)

export const etterAvmeldingWorkflow = createWorkflow(
  "etter-avmelding",
  function (inn: EtterAvmelding & { nokkel: string }) {
    return new WorkflowResponse(etterAvmeldingStep(inn))
  }
)
