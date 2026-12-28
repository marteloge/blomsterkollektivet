import type { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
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
import type { EtterAvmelding, Valg } from "./skjema"

// AVMELDINGEN (docs/folg-og-varsler.md, «Avmeldingen, så vi ikke mister kunden», og
// design/blaatrykk/varsler-av-valg.html). Nøkkelen står på mottakerraden og virker for alltid. Krever ingen innlogging.
//
// HVA EN LENKE FÅR GJØRE. En lenke får bare endre det lenken gjelder, og bare angre det den selv har gjort.
// 1. Å åpne siden endrer ingenting (GET bare leser). Lenkeskannere henter lenkene i e-post (regel 5).
// 2. Hovedfølgingen er bonden eller planten, eller nyhetsbrevet når lenken bare gjelder det. Velkomsten kan i tillegg
//    gjelde nyhetsbrevet hun krysset av for i samme skjema.
// 3. Et mildt valg (bare dropp, uten fristen, samlet i uka, pause, sjelden) endrer bare hovedfølgingen og takt eller
//    pause. Bare hovedfølgingen kan få et ja. Det rører aldri stopp eller sperre, og avvises når adressen er stoppet
//    eller sperret, uansett hvem som gjorde det. Er stoppet satt med lenken, er «Angre» eneste vei tilbake.
// 4. Full avmelding avslutter alle følgingene lenken gjelder. Et nei skal alltid gå: også når adressen er stoppet
//    eller sperret. Da legges det oppå, så stoppet står.
// 5. «Meld av alt» setter stopp, oppå det gjeldende valget.
// 6. Hvert valg lagrer feltene det endret, med verdien før og verdien valget satte, som et lag (mottaker.for_valg).
//    «Angre» setter tilbake ett lag om gangen: laget for det siden viser. Bare felt som fortsatt har verdien lenken
//    satte, settes tilbake. For en følging sammenlignes bare om den er avsluttet, ikke når.
// 7. Et nytt valg er «Angre» for alle lagene og så det nye valget. Unntak: «Meld av alt», og full avmelding når
//    adressen er stoppet eller sperret, legges oppå som et nytt lag. Foran et mildt valg angres ikke det lenken gjorde
//    med andre følginger enn hovedfølgingen: et nei til nyhetsbrevet oppheves bare av «Angre» eller av henne selv i
//    innstillingene.
// 8. «Angre» går bare når siden viser valget i et lag lenken la, og laget fortsatt har satt det som kjennetegner valget.
//    Stoppet med lenken vises over en avmelding, så «Angre» tar stoppet først, og så avmeldingen, som da vises. Et nei
//    gitt med e-postprogrammets knapp oppheves bare når siden viser det. Aldri på en sperret adresse.
// 9. Siden viser hovedfølgingen: avsluttet er «av», uansett hvordan.
// 10. E-postprogrammets knapp (List-Unsubscribe-Post, RFC 8058) avslutter følgingene lenken gjelder med en gang, også
//    når adressen er stoppet eller sperret, og lagrer et nei. Den rører aldri takt, pause eller stopp. Bare ?alt=1
//    stopper.

const PAUSE_DAGER = 30
const DAG = 24 * 60 * 60 * 1000
const KILDE = "avmelding"
const MILDE: Valg[] = ["bare_dropp", "uten_frist", "uke", "pause", "sjelden"]

// STANDEN: det et valg kan endre, og sperren, som det aldri endrer. Datoene som ISO-tekst.
export type Stand = {
  abonnent: { takt: string; pause_til: string | null; stoppet_at: string | null; sperret_at: string | null }
  folginger: Record<string, { valg: string[]; avsluttet_at: string | null }>
}
type Verdi = string | string[] | null
// Ett felt et valg endret. folging_id er tom for abonnenten.
export type Feltendring = {
  folging_id: string | null
  felt: "takt" | "pause_til" | "stoppet_at" | "valg" | "avsluttet_at"
  for: Verdi
  etter: Verdi
}

const les = (stand: Stand, e: Pick<Feltendring, "folging_id" | "felt">): Verdi =>
  e.folging_id
    ? (stand.folginger[e.folging_id] as Record<string, Verdi> | undefined)?.[e.felt] ?? null
    : (stand.abonnent as Record<string, Verdi>)[e.felt] ?? null
// For en følging teller bare om den er avsluttet: en ny full avmelding av en avsluttet følging endrer ingenting.
const lik = (felt: Feltendring["felt"], a: Verdi, b: Verdi) =>
  felt === "avsluttet_at" ? Boolean(a) === Boolean(b) : JSON.stringify(a) === JSON.stringify(b)

// Endringene lagt på en stand. Gir en ny stand.
export function bruk(stand: Stand, endringer: Feltendring[]): Stand {
  const ny: Stand = {
    abonnent: { ...stand.abonnent },
    folginger: Object.fromEntries(Object.entries(stand.folginger).map(([id, f]) => [id, { ...f }])),
  }
  for (const e of endringer) {
    const rad = e.folging_id ? ny.folginger[e.folging_id] : ny.abonnent
    if (rad) {
      ;(rad as Record<string, Verdi>)[e.felt] = e.etter
    }
  }
  return ny
}

// ANGRE: endringene som setter tilbake det lenken gjorde. Et felt settes tilbake bare hvis det fortsatt har verdien
// valget satte. Er det endret siden (i innstillingene, med en annen lenke), står det. Baklengs, så et felt valget
// endret to ganger, får verdien fra før det første.
export function angring(endringer: Feltendring[], stand: Stand): Feltendring[] {
  const tilbake: Feltendring[] = []
  let na = stand
  for (const e of [...endringer].reverse()) {
    if (lik(e.felt, les(na, e), e.etter)) {
      const t = { ...e, for: e.etter, etter: e.for }
      tilbake.push(t)
      na = bruk(na, [t])
    }
  }
  return tilbake
}

// Feltene et valg endrer på en stand, bare de som faktisk får en ny verdi. gjelder er følgingene lenken gjelder, med
// hovedfølgingen først.
export function valgEndringer(
  valg: Valg,
  stand: Stand,
  gjelder: { id: string; mal_type: string }[],
  na: Date
): Feltendring[] {
  const ut: Feltendring[] = []
  const sett = (folging_id: string | null, felt: Feltendring["felt"], etter: Verdi) => {
    const for_ = les(stand, { folging_id, felt })
    if (!lik(felt, for_, etter)) {
      ut.push({ folging_id, felt, for: for_, etter })
    }
  }
  const tid = na.toISOString()
  if (valg === "alt") {
    if (!stand.abonnent.stoppet_at) {
      sett(null, "stoppet_at", tid)
    }
    return ut
  }
  if (valg === "av") {
    for (const f of gjelder) {
      if (stand.folginger[f.id] && !stand.folginger[f.id].avsluttet_at) {
        sett(f.id, "avsluttet_at", tid)
      }
    }
    return ut
  }
  // Et mildt valg: hun vil ha e-post om dette, bare mindre. Hovedfølgingen gjelder igjen.
  const [hoved] = gjelder
  const rad = hoved ? stand.folginger[hoved.id] : undefined
  if (!hoved || !rad) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.folg.fantIkkeFolging")
  }
  switch (valg) {
    case "bare_dropp":
    case "uten_frist": {
      if (hoved.mal_type !== "bonde") {
        throw feil(MedusaError.Types.INVALID_DATA, "feil.folg.ikkeBonde")
      }
      // Uten fristen: det hun hadde, uten fristen. Hadde hun bare fristen, får hun resten.
      const uten = BONDEVALG.filter((v) => v !== "frist" && rad.valg.includes(v))
      sett(hoved.id, "valg", valg === "bare_dropp" ? ["dropp"] : uten.length ? uten : BONDEVALG.filter((v) => v !== "frist"))
      break
    }
    case "sjelden":
      if (hoved.mal_type !== "nyhetsbrev") {
        throw feil(MedusaError.Types.INVALID_DATA, "feil.folg.fantIkkeFolging")
      }
      sett(hoved.id, "valg", ["sjelden"])
      break
    case "uke":
      sett(null, "takt", "uke")
      break
    case "pause":
      sett(null, "pause_til", new Date(na.getTime() + PAUSE_DAGER * DAG).toISOString())
      break
  }
  sett(hoved.id, "avsluttet_at", null)
  return ut
}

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

type Mottakerrad = Awaited<ReturnType<typeof finnMottaker>>

// Følgingene avmeldingen gjelder: alt i velkomsten, ellers den e-posten handlet om.
function gjelder(mottaker: Mottakerrad) {
  const grunner = grunnerI(mottaker.grunn)
  if (mottaker.utsending.type === "velkommen") {
    return grunner.map((g) => g.id)
  }
  return [mottaker.folging_id ?? grunner[0]?.id].filter((id): id is string => Boolean(id))
}

const iso = (tid: Date | string | null | undefined) => (tid ? new Date(tid).toISOString() : null)

// Nøkkelen, abonnenten og følgingene den gjelder, med bonden eller planten først og nyhetsbrevet sist, standen nå,
// og endringene lenken har gjort.
async function lesSak(container: MedusaContainer, nokkel: string) {
  const mottaker = await finnMottaker(container, nokkel)
  const abonnent = mottaker.abonnent
  const ider = gjelder(mottaker)
  const rader = ider.length ? await folgingene(container).listFolgings({ id: ider, abonnent_id: abonnent.id }) : []
  const folginger = rader.sort((a, b) => Number(a.mal_type === "nyhetsbrev") - Number(b.mal_type === "nyhetsbrev"))
  const stand: Stand = {
    abonnent: {
      takt: abonnent.takt,
      pause_til: iso(abonnent.pause_til),
      stoppet_at: iso(abonnent.stoppet_at),
      sperret_at: iso(abonnent.sperret_at),
    },
    folginger: Object.fromEntries(
      folginger.map((f) => [f.id, { valg: [...(f.valg as string[])], avsluttet_at: iso(f.avsluttet_at) }])
    ),
  }
  const lag = (mottaker.for_valg as { lag?: Lag[] } | null)?.lag ?? []
  return { mottaker, abonnent, folginger, stand, lag }
}

// Ett valg med lenken: feltene det endret. Lagene ligger i rekkefølge, det siste øverst.
type Lag = { valg: Valg; endringer: Feltendring[] }

type Sak = Awaited<ReturnType<typeof lesSak>>
type Logg = ReturnType<typeof endringslogg>

// Skriver forskjellen mellom det som gjelder nå og målet, med et samtykke for hvert ja og nei.
async function skriv(container: MedusaContainer, { abonnent, folginger }: Sak, mal: Stand, logg: Logg) {
  const sprak = abonnent.sprak
  const navn = await lesMal(container, folginger, locale(sprak))
  for (const f of folginger) {
    const m = mal.folginger[f.id]
    const aktiv = !m.avsluttet_at
    if (aktiv === !f.avsluttet_at && (f.valg as string[]).join() === m.valg.join()) {
      continue
    }
    await logg.folging(f, { avsluttet_at: m.avsluttet_at ? new Date(m.avsluttet_at) : null, valg: m.valg })
    if (aktiv) {
      await logg.samtykke({
        abonnent_id: abonnent.id,
        folging_id: f.id,
        ja: true,
        tekst: samtykketekst(sprak, f.mal_type, navn(f)?.navn ?? "", m.valg),
        kilde: KILDE,
      })
    } else if (!f.avsluttet_at) {
      await logg.samtykke({
        abonnent_id: abonnent.id,
        folging_id: f.id,
        ja: false,
        tekst:
          f.mal_type === "nyhetsbrev"
            ? tekst(sprak, "samtykke.avmeldtNyhetsbrev")
            : tekst(sprak, "samtykke.avmeldt", { navn: navn(f)?.navn ?? "" }),
        kilde: KILDE,
      })
    }
  }
  const a = mal.abonnent
  const stopp = Boolean(a.stoppet_at) !== Boolean(abonnent.stoppet_at)
  const endring = {
    ...(stopp ? { stoppet_at: a.stoppet_at ? new Date(a.stoppet_at) : null } : {}),
    ...(a.takt !== abonnent.takt ? { takt: a.takt as "straks" | "uke" } : {}),
    ...(a.pause_til !== iso(abonnent.pause_til) ? { pause_til: a.pause_til ? new Date(a.pause_til) : null } : {}),
  }
  if (Object.keys(endring).length) {
    await logg.abonnent(abonnent, endring)
  }
  if (stopp) {
    await logg.samtykke({
      abonnent_id: abonnent.id,
      ja: !a.stoppet_at,
      tekst: tekst(sprak, a.stoppet_at ? "samtykke.stopp" : "samtykke.stoppAv"),
      kilde: KILDE,
    })
  }
}

// HVORDAN DET STÅR NÅ. Sperret er «aldri». Stoppet med lenken er «alt». Ellers følger det hovedfølgingen: avsluttet er
// «av», og ellers det milde valget lenken tok, når det fortsatt stemmer, eller «klar». sperre sier om adressen er
// stoppet eller sperret, uansett av hvem (regel 3). «Angre» etter regel 8 over.
export type Tilstand = "klar" | "aldri" | Valg
export type Sperre = "stoppet" | "sperret" | null

const pauseTil = (stand: Stand, na: Date) =>
  stand.abonnent.pause_til && new Date(stand.abonnent.pause_til) > na ? stand.abonnent.pause_til : null

// Feltet som kjennetegner et valg. «Angre» vises bare når lenken fortsatt har satt det.
const kjennetegn = (valg: Valg, hoved: string | undefined) => (e: Feltendring) => {
  switch (valg) {
    case "alt":
      return e.felt === "stoppet_at"
    case "uke":
      return e.felt === "takt"
    case "pause":
      return e.felt === "pause_til"
    case "av":
      return e.folging_id === hoved && e.felt === "avsluttet_at"
    default:
      return e.folging_id === hoved
  }
}

function vurder(
  sak: Sak,
  na: Date
): { tilstand: Tilstand; angre: boolean; sperre: Sperre; avmeldt: boolean; angrelag: number } {
  const { stand, folginger, lag } = sak
  const hovedId = folginger[0]?.id
  const hoved = hovedId ? stand.folginger[hovedId] : undefined
  // Et lag virker når det fortsatt har satt det som kjennetegner valget.
  const virker = (l: Lag) => angring(l.endringer, stand).some(kjennetegn(l.valg, hovedId))
  const stoppetMedLenken = lag.some((l) => l.valg === "alt" && virker(l))
  const sperre: Sperre = stand.abonnent.sperret_at ? "sperret" : stand.abonnent.stoppet_at ? "stoppet" : null
  // Det milde valget lenken tok sist.
  const valgt = [...lag].reverse().find((l) => MILDE.includes(l.valg))?.valg
  let tilstand: Tilstand
  if (sperre === "sperret") {
    tilstand = "aldri"
  } else if (stoppetMedLenken || (sperre === "stoppet" && !hoved?.avsluttet_at)) {
    tilstand = "alt"
  } else if (hoved?.avsluttet_at) {
    tilstand = "av"
  } else {
    const valg = hoved?.valg ?? []
    const stemmer: Record<string, boolean> = {
      bare_dropp: valg.join() === "dropp",
      uten_frist: !valg.includes("frist"),
      sjelden: valg.includes("sjelden"),
      uke: stand.abonnent.takt === "uke",
      pause: pauseTil(stand, na) !== null,
    }
    tilstand = hoved && valgt && stemmer[valgt] ? (valgt as Valg) : "klar"
  }
  // Regel 8: laget for det siden viser, det øverste om det er flere.
  const angrelag =
    sperre === "sperret" ? -1 : lag.reduce((funnet, l, i) => (l.valg === tilstand && virker(l) ? i : funnet), -1)
  return { tilstand, angre: angrelag >= 0, sperre, avmeldt: Boolean(hoved?.avsluttet_at), angrelag }
}

type Nokkelstand = {
  id: string
  avmeldt_at: Date | null
  etter_valg: string | null
  for_valg: Record<string, unknown> | null
}
type Angre = { endringer: Endringer; mottaker: Nokkelstand }

// Nøkkelen slik den var, så arbeidsflyten kan angres om noe feiler etterpå.
const nokkelstand = (mottaker: Mottakerrad): Nokkelstand => ({
  id: mottaker.id,
  avmeldt_at: mottaker.avmeldt_at,
  etter_valg: mottaker.etter_valg,
  for_valg: (mottaker.for_valg as Record<string, unknown> | null) ?? null,
})

// Skriver målet, og lagene på nøkkelen. etter_valg er valget i det øverste laget.
async function lagre(container: MedusaContainer, sak: Sak, mal: Stand, logg: Logg, lag: Lag[]) {
  await skriv(container, sak, mal, logg)
  const etter_valg = lag.at(-1)?.valg ?? null
  await folgingene(container).updateMottakers({
    id: sak.mottaker.id,
    etter_valg,
    for_valg: lag.length ? { lag } : null,
    avmeldt_at: etter_valg === "av" || etter_valg === "alt" ? new Date() : null,
  })
}

// ETT TRYKK PÅ SIDEN: et valg, eller «angre». Grunnen kan komme med, eller for seg. Steget under kaller den, og testene.
export async function velgMedNokkel(
  container: MedusaContainer,
  nokkel: string,
  { valg, grunn, tekst: fritekst }: EtterAvmelding
): Promise<Angre> {
  const sak = await lesSak(container, nokkel)
  const { mottaker, abonnent, folginger, stand, lag } = sak
  const logg = endringslogg(folgingene(container))
  const angre: Angre = { endringer: logg.angre, mottaker: nokkelstand(mottaker) }
  const na = new Date()
  const forTilstand = vurder(sak, na)
  if (valg === "angre") {
    // Regel 8: laget for det siden viser, og aldri på en sperret adresse.
    if (!forTilstand.angre) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.folg.ikkeAngre")
    }
    const laget = lag[forTilstand.angrelag]
    await lagre(
      container,
      sak,
      bruk(stand, angring(laget.endringer, stand)),
      logg,
      lag.filter((_, i) => i !== forTilstand.angrelag)
    )
  } else if (valg && MILDE.includes(valg) && forTilstand.sperre) {
    // Regel 3: stoppet eller sperret, uansett av hvem.
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.folg.avStoppet")
  } else if (valg === "alt" || (valg === "av" && forTilstand.sperre)) {
    // Regel 5 og 4: et nytt lag oppå, så stoppet står.
    const nye = valgEndringer(valg, stand, folginger, na)
    if (nye.length) {
      await lagre(container, sak, bruk(stand, nye), logg, [...lag, { valg, endringer: nye }])
    }
  } else if (valg && !(valg === forTilstand.tilstand && forTilstand.angre)) {
    // Regel 7: alle lagene angres først. Foran et mildt valg blir det lenken gjorde med andre følginger enn
    // hovedfølgingen, stående (og husket i det nye laget, så «Angre» kan sette det tilbake).
    const mildt = MILDE.includes(valg)
    const hovedId = folginger[0]?.id
    const andre = (e: Feltendring) => mildt && e.folging_id !== null && e.folging_id !== hovedId
    const alle = lag.flatMap((l) => l.endringer)
    const utenLenken = bruk(stand, angring(alle.filter((e) => !andre(e)), stand))
    const nye = valgEndringer(valg, utenLenken, folginger, na)
    await lagre(container, sak, bruk(utenLenken, nye), logg, [{ valg, endringer: [...alle.filter(andre), ...nye] }])
  }
  // Hvorfor? «Jeg har aldri bedt om dette» sperrer adressen for all e-post, også om noen skriver den inn igjen.
  if (grunn) {
    const sprak = abonnent.sprak
    const aldri = grunn === "aldri_bedt"
    if (aldri && !abonnent.sperret_at) {
      await logg.abonnent(abonnent, { sperret_at: new Date(), sperregrunn: "aldri_bedt" })
    }
    await logg.samtykke({
      abonnent_id: abonnent.id,
      folging_id: folginger[0]?.id ?? null,
      ja: false,
      tekst: tekst(sprak, aldri ? "samtykke.aldriBedt" : "samtykke.grunn"),
      grunn: fritekst ? `${grunn}: ${fritekst}` : grunn,
      kilde: KILDE,
    })
  }
  return angre
}

// E-POSTPROGRAMMETS KNAPP: avslutter følgingene lenken gjelder, eller stopper all e-post fra en ukesamling (?alt=1).
// Legges oppå det hun har valgt med lenken, og rører ingenting annet. Er det gjort allerede, endres ingenting.
export async function meldAvMedNokkel(container: MedusaContainer, nokkel: string, alt: boolean): Promise<Angre> {
  const sak = await lesSak(container, nokkel)
  const { mottaker, folginger, stand, lag } = sak
  const logg = endringslogg(folgingene(container))
  const angre: Angre = { endringer: logg.angre, mottaker: nokkelstand(mottaker) }
  const valg = alt ? "alt" : "av"
  const nye = valgEndringer(valg, stand, folginger, new Date())
  if (nye.length) {
    await lagre(container, sak, bruk(stand, nye), logg, [...lag, { valg, endringer: nye }])
  }
  return angre
}

async function angreNokkel(container: MedusaContainer, angre: Angre | null | undefined) {
  if (!angre) {
    return
  }
  const tjeneste = folgingene(container)
  await angreEndringer(tjeneste, angre.endringer)
  await tjeneste.updateMottakers(angre.mottaker)
}

type Inn = { nokkel: string; alt?: boolean }

const meldAvStep = createStep(
  "meld-av",
  async ({ nokkel, alt }: Inn, { container }) => {
    const angre = await meldAvMedNokkel(container, nokkel, Boolean(alt))
    return new StepResponse(angre.mottaker.id, angre)
  },
  async (angre, { container }) => {
    await angreNokkel(container, angre)
  }
)

export const meldAvWorkflow = createWorkflow("meld-av", function (inn: Inn) {
  return new WorkflowResponse(meldAvStep(inn))
})

// SIDEN: hva lenken gjelder, hva adressen følger, hvordan det står nå, og valgene i rekkefølgen fra skissen.
export type Avmeldingstype = "bonde" | "frist" | "plante" | "nyhetsbrev"

export type Avmelding = {
  type: Avmeldingstype
  // Det e-posten gjaldt: «Blomster i Byen», «Skabiosa», eller tomt for nyhetsbrevet.
  navn: string
  // Velkomsten til en som også krysset av for nyhetsbrevet: full avmelding gjelder begge.
  ogsa_nyhetsbrev: boolean
  bilde: { url: string; fokus: string | null; zoom: number | null; portrett: boolean } | null
  // «k•••@gmail.com». Siden kan åpnes av hvem som helst med lenken.
  epost: string
  // /varsler/<lenke>: innstillingene, «Endre hver for seg».
  lenke: string
  pause_til: string | null
  // «Meld av alt»: det adressen følger nå, på språket hennes. annet er om hun følger noe mer enn det lenken gjelder.
  alt: { bonder: string[]; planter: string[]; nyhetsbrev: boolean; annet: boolean }
  // Kortene i rekkefølgen siden viser dem, med full avmelding sist.
  valg: Valg[]
  tilstand: Tilstand
  // Om «Angre» kan vises (regel 8).
  angre: boolean
  // Stoppet eller sperret, uansett av hvem. Stoppet: bare full avmelding kan velges. Sperret: ingenting.
  sperre: Sperre
  // Om hovedfølgingen er avsluttet. Kortet for full avmelding står da som valgt, også når adressen er stoppet.
  avmeldt: boolean
}

const VALGENE: Record<Avmeldingstype, Valg[]> = {
  bonde: ["bare_dropp", "uke", "pause", "av"],
  frist: ["uten_frist", "bare_dropp", "uke", "av"],
  plante: ["uke", "pause", "av"],
  nyhetsbrev: ["sjelden", "uke", "pause", "av"],
}

export async function lesAvmelding(container: MedusaContainer, nokkel: string): Promise<Avmelding> {
  const sak = await lesSak(container, nokkel)
  const { mottaker, abonnent, folginger } = sak
  const na = new Date()
  const [forste] = folginger
  const aktive = (
    await folgingene(container).listFolgings({ abonnent_id: abonnent.id, avsluttet_at: null }, { take: null })
  ).filter((f) => !f.avsluttet_at)
  const mal = await lesMal(container, [...folginger, ...aktive], locale(abonnent.sprak))
  const info = forste ? mal(forste) : null
  const type: Avmeldingstype =
    !forste || forste.mal_type === "nyhetsbrev"
      ? "nyhetsbrev"
      : forste.mal_type !== "bonde"
        ? "plante"
        : mottaker.utsending.type === "frist_snart"
          ? "frist"
          : "bonde"
  const navnene = (typer: string[]) =>
    aktive
      .filter((f) => typer.includes(f.mal_type))
      .flatMap((f) => mal(f)?.navn ?? [])
      .sort((a, b) => a.localeCompare(b, "nb"))
  const ider = new Set(folginger.map((f) => f.id))
  const pause = pauseTil(sak.stand, na)
  const vurdert = vurder(sak, na)
  return {
    type,
    navn: type === "nyhetsbrev" ? "" : info?.navn ?? "",
    ogsa_nyhetsbrev: type !== "nyhetsbrev" && folginger.some((f) => f.mal_type === "nyhetsbrev"),
    bilde: info?.bilde
      ? { url: info.bilde, fokus: info.bilde_fokus, zoom: info.bilde_zoom, portrett: info.mal_type === "bonde" }
      : null,
    epost: maskert(abonnent.epost),
    lenke: innstillingslenke(container, abonnent),
    pause_til: pause,
    alt: {
      bonder: navnene(["bonde"]),
      planter: navnene(["slekt", "sort"]),
      nyhetsbrev: aktive.some((f) => f.mal_type === "nyhetsbrev"),
      annet: aktive.some((f) => !ider.has(f.id) && (f.mal_type === "nyhetsbrev" || mal(f))),
    },
    valg: VALGENE[type],
    tilstand: vurdert.tilstand,
    angre: vurdert.angre,
    sperre: vurdert.sperre,
    avmeldt: vurdert.avmeldt,
  }
}

// VALGENE PÅ SIDEN, og hvorfor hun meldte seg av.
const etterAvmeldingStep = createStep(
  "etter-avmelding",
  async ({ nokkel, ...inn }: EtterAvmelding & { nokkel: string }, { container }) => {
    const angre = await velgMedNokkel(container, nokkel, inn)
    return new StepResponse(angre.mottaker.id, angre)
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
