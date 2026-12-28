import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  backendadresse,
  betalteEposter,
  butikkadresse,
  iStilleTimer,
  innstillingslenke,
  lesMal,
  nesteMandag,
  nesteMorgen,
  osloDato,
  sisteDato,
  startPaDagen,
  type Malinfo,
} from "../../lib/folging"
import { tekst } from "../../lib/tekster"
import {
  droppApnetDel,
  folgingsepost,
  fristSnartDel,
  ingenSvarAdresse,
  locale,
  nyHendelseDel,
  velkommenDel,
  type Bondedata,
  type Droppdata,
  type Epostdel,
  type Folgingsepost,
  type Hendelsedata,
} from "../../lib/varsel"
import { lesBlomster } from "../../lib/epost/bilder"
import { ikkeSvar } from "../../lib/epost/oppsett"
import { lesSluttsalg, sluttsalgDel, sluttsalgTilFolger, type Sluttsalg } from "../../lib/epost/sluttsalg"
import { KOLLEKTIVET, lesBondetema } from "../../lib/epost/tema"
import { lesMedbonderI } from "../../lib/medbonde"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import type { Utsendingstype } from "../../modules/folging/models/felles"
import { folgingene, grunnerI, type Grunn } from "./felles"

// SENDINGEN (docs/folg-og-varsler.md, «Slik blir en hendelse til e-post»). Jobben src/jobs/send-varsler.ts kjører
// dette hvert femte minutt. Velkomsten sendes i tillegg med en gang hun følger. Reglene:
// - Valgene sjekkes når e-posten sendes. Har hun meldt seg av, tatt pause, stoppet alt eller blitt sperret siden
//   mottakeren ble laget, hoppes hun over, med grunnen i merknaden.
// - Høyst én e-post om dagen per bonde. Har hun fått en om samme bonde i dag, flyttes resten til neste morgen, og
//   det som venter da, samles i én e-post.
// - takt «uke» samler alt til mandag morgen.
// - Stille timer: ingen e-post mellom 21 og 08 norsk tid. Velkomsten går uansett, og teller ikke mot grensen.
// - En e-post som feiler, prøves tre ganger til, og blir så «feilet». Det stopper ikke de andre.
// - Mottakerens id er idempotensnøkkelen, både i Medusa og hos Resend, så et nytt forsøk gir ikke to e-poster.
// Bare én sending går om gangen (låsen), så to jobber ikke tar de samme mottakerne.

const LAS = "folging:sending"
const NYE_FORSOK = 3
const PER_RUNDE = 1000
const DOGN = 24 * 60 * 60 * 1000

// Det valget hos en bonde som må være på for at e-posten skal sendes.
const KREV: Partial<Record<Utsendingstype, string>> = {
  dropp_apnet: "dropp",
  frist_snart: "frist",
  ny_hendelse: "hendelser",
  sluttsalg: "dropp",
}

export type Sendeutfall = { sendt: number; samlet: number; hoppet_over: number; feilet: number }

type Droppinfo = {
  status: string
  bonde_id: string
  bonde: Bondedata
  // Bøndene som selger sammen med hovedbonden. Følgerne deres får også e-postene om droppet.
  medbonder: (Bondedata & { id: string })[]
  data: Droppdata
}
// siste: siste dag hendelsen skjer (datoen, eller gjentas_til).
type Hendelseinfo = { bonde: Bondedata; data: Hendelsedata; siste: string }

type Ferdig = {
  m: Mottakerrad
  primar: Grunn
  emne: string
  del: Omit<Epostdel, "av">
  avNavn: string
  // Det som står i «fra»-feltet foran adressen vår: «Blomster i Byen via Blomsterkollektivet».
  merke: string | null
  bonde_id: string | null
  // Rabattkoden i sluttsalget. Alene får den hele e-posten med kodeboksen og sortene (src/lib/epost/sluttsalg.ts).
  sluttsalg?: Sluttsalg
}

type Mottakerrad = Awaited<ReturnType<typeof lesMottakere>>[number]

async function lesMottakere(container: MedusaContainer, na: Date, ider?: string[]) {
  const tjeneste = folgingene(container)
  return tjeneste.listMottakers(
    ider
      ? { id: ider, status: ["venter", "samlet"] }
      : { status: ["venter", "samlet"], planlagt_at: { $lte: na } },
    { relations: ["utsending", "abonnent"], order: { planlagt_at: "ASC" }, take: PER_RUNDE }
  )
}

// Oppslagene en runde trenger, lest én gang per dropp, hendelse og språk.
function lagLeser(container: MedusaContainer, grunner: Grunn[]) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const dropp = new Map<string, Promise<Droppinfo | null>>()
  const hendelser = new Map<string, Promise<Hendelseinfo | null>>()
  const mal = new Map<string, Promise<(m: Grunn) => Malinfo | null>>()
  const bondedata = (b: { merke: string; navn: string; sted: string; handle: string }) => ({
    merke: b.merke,
    navn: b.navn,
    sted: b.sted,
    handle: b.handle,
  })
  const bestilt = new Map<string, Promise<Set<string>>>()
  const sluttsalg = new Map<string, Promise<Sluttsalg | null>>()
  const hent = <T>(lager: Map<string, Promise<T>>, nokkel: string, les: () => Promise<T>) => {
    if (!lager.has(nokkel)) {
      lager.set(nokkel, les())
    }
    return lager.get(nokkel)!
  }
  return {
    dropp: (id: string) =>
      hent(dropp, id, async () => {
        const { data } = await query.graph({
          entity: "dropp",
          fields: [
            "id", "handle", "navn", "ingress", "status", "frist_at", "stenger_at", "sendes", "frakt", "varer.type",
            "bonde.id", "bonde.handle", "bonde.merke", "bonde.navn", "bonde.sted", "medbonder.bonde_id",
          ],
          filters: { id },
        })
        const d = data[0]
        if (!d?.bonde) {
          return null
        }
        return {
          status: d.status,
          bonde_id: d.bonde.id,
          bonde: bondedata(d.bonde),
          medbonder: await lesMedbonderI(container, d.medbonder),
          data: {
            navn: d.navn,
            handle: d.handle,
            ingress: d.ingress,
            frist_at: d.frist_at ? new Date(d.frist_at) : null,
            stenger_at: d.stenger_at ? new Date(d.stenger_at) : null,
            sendes: d.sendes,
            frakt: Number(d.frakt),
            antall_sorter: (d.varer ?? []).filter((v) => v?.type === "sort").length,
            blomster: await lesBlomster(container, { dropp: d.id }),
          },
        }
      }),
    hendelse: (id: string) =>
      hent(hendelser, id, async () => {
        const [h] = await bonder.listHendelses({ id }, { take: 1 })
        if (!h) {
          return null
        }
        const { data } = await query.graph({
          entity: "bonde",
          fields: ["handle", "merke", "navn", "sted"],
          filters: { id: h.bonde_id },
        })
        return data[0]
          ? {
              bonde: bondedata(data[0]),
              siste: sisteDato(h),
              data: {
                type: h.type,
                tittel: h.tittel,
                tekst: h.tekst,
                dato: h.dato,
                fra: h.fra,
                til: h.til,
                sted: h.sted,
                sted_tekst: h.sted_tekst,
                pris: h.pris,
                plasser: h.plasser,
              },
            }
          : null
      }),
    mal: (sprak: string) => hent(mal, sprak, () => lesMal(container, grunner, locale(sprak))),
    bestilt: (dropp_id: string) => hent(bestilt, dropp_id, () => betalteEposter(container, dropp_id)),
    sluttsalg: (rabattkode_id: string) => hent(sluttsalg, rabattkode_id, () => lesSluttsalg(container, rabattkode_id)),
  }
}

type Leser = ReturnType<typeof lagLeser>

// Følgingene som fortsatt gir grunn til e-posten: ikke avsluttet, og med valget på hos en bonde.
function gjeldende(m: Mottakerrad, folginger: Map<string, { avsluttet_at: Date | null; mal_type: string; valg: unknown }>) {
  const krav = KREV[m.utsending.type]
  const grunner = grunnerI(m.grunn).filter((g) => {
    const f = folginger.get(g.id)
    return f && !f.avsluttet_at && (f.mal_type !== "bonde" || !krav || (f.valg as string[]).includes(krav))
  })
  // Bonden først: følger hun både bonden og planten, er e-posten om bonden.
  return grunner.sort((a, b) => Number(b.mal_type === "bonde") - Number(a.mal_type === "bonde"))
}

// Lager delen av e-posten for én mottaker, eller sier hvorfor den ikke skal sendes.
async function lagDel(
  m: Mottakerrad,
  grunner: Grunn[],
  leser: Leser,
  butikk: string,
  valgFor: (id: string) => string[],
  na: Date
): Promise<Ferdig | { hopp: string }> {
  const sprak = m.abonnent.sprak
  const primar = grunner[0]
  const navn = (await leser.mal(sprak))(primar)
  const avNavn = primar.mal_type === "nyhetsbrev" ? "" : navn?.navn ?? ""
  const felles = { m, primar, avNavn }
  switch (m.utsending.type) {
    case "velkommen": {
      if (!navn) {
        return { hopp: "Det hun fulgte, finnes ikke lenger" }
      }
      const { emne, del } = velkommenDel(sprak, navn, valgFor(primar.id), butikk)
      if (primar.mal_type !== "nyhetsbrev" && grunner.some((g) => g.mal_type === "nyhetsbrev")) {
        del.avsnitt.push(tekst(sprak, "epost.folg.velkommen.ogsaNyhetsbrev"))
      }
      return { ...felles, emne, del, merke: primar.mal_type === "bonde" ? navn.navn : null, bonde_id: null }
    }
    case "dropp_apnet":
    case "frist_snart": {
      const dropp = await leser.dropp(m.utsending.kilde_id)
      if (!dropp || dropp.status !== "apent") {
        return { hopp: "Droppet er ikke åpent lenger" }
      }
      // Følger hun en medbonde, er e-posten fra den bonden: navnet i «fra»-feltet, og grensen på én e-post om dagen.
      const fulgt = primar.mal_type === "bonde" ? dropp.medbonder.find((b) => b.id === primar.mal_id) : undefined
      const fra = { merke: fulgt?.merke ?? dropp.bonde.merke, bonde_id: fulgt?.id ?? dropp.bonde_id }
      const bondene = { bonde: dropp.bonde, medbonder: dropp.medbonder }
      if (m.utsending.type === "dropp_apnet") {
        const plante = primar.mal_type === "bonde" ? null : navn?.navn ?? null
        const { emne, del } = droppApnetDel(sprak, { dropp: dropp.data, ...bondene, plante }, butikk)
        return { ...felles, emne, del, ...fra }
      }
      const frist = dropp.data.frist_at
      if (!frist || frist <= na) {
        return { hopp: "Fristen er passert" }
      }
      // Har hun betalt for en bestilling i droppet siden utsendingen ble laget, trenger hun ikke påminnelsen.
      if ((await leser.bestilt(m.utsending.kilde_id)).has(m.abonnent.epost)) {
        return { hopp: "Har bestilt i droppet" }
      }
      const dager = Math.max(1, Math.ceil((frist.getTime() - na.getTime()) / DOGN))
      const { emne, del } = fristSnartDel(sprak, { dropp: dropp.data, ...bondene, dager }, butikk)
      return { ...felles, emne, del, ...fra }
    }
    case "sluttsalg": {
      // Koden er stoppet, eller sluttsalget er over, siden bonden sendte den: da virker den ikke lenger.
      const s = await leser.sluttsalg(m.utsending.kilde_id)
      const dropp = s ? await leser.dropp(s.dropp.id) : null
      if (!s || !dropp) {
        return { hopp: "Koden virker ikke lenger" }
      }
      // Har hun betalt for en bestilling siden, er hun kjøper. Kjøpernes e-post ble sendt da bonden trykket.
      if ((await leser.bestilt(s.dropp.id)).has(m.abonnent.epost)) {
        return { hopp: "Har bestilt i droppet" }
      }
      const fulgt = primar.mal_type === "bonde" ? dropp.medbonder.find((b) => b.id === primar.mal_id) : undefined
      const { emne, del } = sluttsalgDel(s, sprak, butikk)
      return {
        ...felles,
        emne,
        del,
        merke: fulgt?.merke ?? dropp.bonde.merke,
        bonde_id: fulgt?.id ?? dropp.bonde_id,
        sluttsalg: s,
      }
    }
    case "ny_hendelse": {
      const hendelse = await leser.hendelse(m.utsending.kilde_id)
      if (!hendelse) {
        return { hopp: "Hendelsen er tatt bort" }
      }
      // Utsatt til mandag eller neste morgen, og hendelsen har vært: ingen dager igjen å komme til.
      if (hendelse.siste < osloDato(na)) {
        return { hopp: "Hendelsen har vært" }
      }
      const { emne, del } = nyHendelseDel(sprak, { hendelse: hendelse.data, bonde: hendelse.bonde }, butikk)
      return { ...felles, emne, del, merke: hendelse.bonde.merke, bonde_id: m.utsending.bonde_id }
    }
    default:
      // Nyhetsbrevet skrives ikke i systemet ennå (docs/folg-og-varsler.md).
      return { hopp: "Nyhetsbrev sendes ikke herfra" }
  }
}

const avTekst = (sprak: string, f: Ferdig) =>
  f.primar.mal_type === "nyhetsbrev"
    ? tekst(sprak, "epost.folg.avNyhetsbrev")
    : tekst(sprak, "epost.folg.avOm", { navn: f.avNavn })

// Én e-post med én eller flere deler, til én abonnent. Gir id-en fra Resend, eller kaster feilen.
async function sendEn(container: MedusaContainer, ferdige: Ferdig[], uke: boolean) {
  const forste = ferdige[0]
  const abonnent = forste.m.abonnent
  const sprak = abonnent.sprak
  const butikk = butikkadresse(container)
  const navnene = new Set(ferdige.map((f) => `${f.primar.mal_type}:${f.avNavn}`))
  // En ukesamling om flere bønder og planter: «Meld av» stopper ukesamlingen, altså alt.
  const alt = navnene.size > 1 && uke
  const deler: Epostdel[] = ferdige.map((f) => ({
    ...f.del,
    av: { href: `${butikk}/varsler/av/${f.m.nokkel}`, tekst: avTekst(sprak, f) },
  }))
  const av = alt
    ? { href: `${butikk}/varsler/av/${forste.m.nokkel}?alt=1`, tekst: tekst(sprak, "epost.folg.avAlt") }
    : deler[0].av
  const velkommen = forste.m.utsending.type === "velkommen"
  const merker = new Set(ferdige.map((f) => f.merke))
  const merke = merker.size === 1 ? forste.merke : null
  const fordi = velkommen
    ? tekst(sprak, "epost.folg.fordiVelkommen", { epost: abonnent.epost, navn: forste.avNavn || "Blomsterkollektivet" })
    : alt
      ? tekst(sprak, "epost.folg.fordiUke")
      : forste.primar.mal_type === "nyhetsbrev"
        ? tekst(sprak, "epost.folg.fordiNyhetsbrev")
        : tekst(sprak, "epost.folg.fordi", { navn: forste.avNavn })
  // Er e-posten om én bonde, har den hennes tema og går i hennes navn: fra adressen som ikke tar imot svar, med lenken
  // til kontaktskjemaet hennes nederst. Velkomsten til en bonde har id-en hennes som målet hun følger.
  const bonde_id = merke ? forste.bonde_id ?? (forste.primar.mal_type === "bonde" ? forste.primar.mal_id : null) : null
  const bonde = bonde_id ? await lesBondetema(container, { id: bonde_id }) : null
  const enveis = merke ? ikkeSvar(sprak, merke, bonde?.kontakt ?? null) : null
  const epost: Folgingsepost = {
    sprak,
    tema: bonde?.tema ?? KOLLEKTIVET,
    emne:
      ferdige.length === 1
        ? forste.emne
        : merke && !uke
          ? tekst(sprak, "epost.folg.samlet.emne", { merke })
          : tekst(sprak, "epost.folg.samlet.emneUke"),
    innledning: ferdige.length > 1 ? tekst(sprak, "epost.folg.samlet.tekst") : null,
    deler,
    fordi,
    av,
    velg: `${butikk}/varsler/${innstillingslenke(container, abonnent)}`,
    ikkeDeg: velkommen ? { href: av.href, tekst: tekst(sprak, "epost.folg.velkommen.ikkeDeg") } : null,
    ikkeSvar: enveis,
  }
  // E-postprogrammets egen avmeldingsknapp (RFC 8058) går rett til Medusa, som melder av uten side.
  const headers = {
    "List-Unsubscribe": `<${backendadresse(container)}/varsler/av/${forste.m.nokkel}${alt ? "?alt=1" : ""}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  }
  // Rabattkoden alene: hele e-posten etter skissen. Samlet med noe annet: som en del, med koden i teksten.
  const { html, tekst: tekstutgave } =
    ferdige.length === 1 && forste.sluttsalg
      ? sluttsalgTilFolger(forste.sluttsalg, {
          sprak,
          tema: epost.tema,
          av,
          velg: { href: epost.velg, tekst: tekst(sprak, "epost.folg.velg") },
          fordi,
          ikkeSvar: enveis,
          butikk,
        })
      : folgingsepost(epost)
  const avsendernavn = merke ? tekst(sprak, "epost.folg.fra", { merke }) : null
  const fra = merke ? ingenSvarAdresse() : null
  // Lokalt finnes ingen Resend, og e-posten skrives i loggen (medusa-config.ts). Da er hele tekstutgaven med i data,
  // som er det loggen viser. I drift lagres bare det som trengs for å finne igjen utsendingen.
  const utvikling = (process.env.NODE_ENV || "development") === "development"
  const svar = await container.resolve(Modules.NOTIFICATION).createNotifications({
    to: abonnent.epost,
    channel: "email",
    template: `folging.${forste.m.utsending.type}`,
    ...(fra ? { from: fra } : {}),
    content: { subject: epost.emne, html, text: tekstutgave },
    provider_data: { headers, idempotency_key: forste.m.id, avsendernavn },
    idempotency_key: forste.m.id,
    resource_type: "mottaker",
    resource_id: forste.m.id,
    data: utvikling
      ? { emne: epost.emne, avsendernavn, svar: merke ? "ingen svar" : "oss", headers, tekst: tekstutgave }
      : { mottakere: ferdige.map((f) => f.m.id) },
  })
  // Var e-posten sendt fra før (samme nøkkel), gir Medusa ingenting tilbake.
  return svar?.external_id ?? null
}

// Kjører én runde. Med ider sendes bare de mottakerne (velkomsten, med en gang).
export async function sendVarsler(container: MedusaContainer, { na = new Date(), ider }: { na?: Date; ider?: string[] }) {
  const tjeneste = folgingene(container)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const utfall: Sendeutfall = { sendt: 0, samlet: 0, hoppet_over: 0, feilet: 0 }
  const mottakere = await lesMottakere(container, na, ider)
  if (!mottakere.length) {
    return utfall
  }
  const abonnentIder = [...new Set(mottakere.map((m) => m.abonnent_id))]
  const folginger = new Map(
    (await tjeneste.listFolgings({ abonnent_id: abonnentIder }, { take: null })).map((f) => [f.id, f])
  )
  const grunner = mottakere.flatMap((m) => grunnerI(m.grunn))
  const leser = lagLeser(container, grunner)
  const butikk = butikkadresse(container)
  const stille = iStilleTimer(na)

  const hopp = async (m: Mottakerrad, merknad: string) => {
    await tjeneste.updateMottakers({ id: m.id, status: "hoppet_over", merknad })
    utfall.hoppet_over++
  }
  const utsett = async (rader: Mottakerrad[], til: Date) => {
    if (rader.length) {
      await tjeneste.updateMottakers(rader.map((m) => ({ id: m.id, status: "samlet" as const, planlagt_at: til })))
      utfall.samlet += rader.length
    }
  }
  const send = async (ferdige: Ferdig[], uke: boolean) => {
    try {
      const resend_id = await sendEn(container, ferdige, uke)
      await tjeneste.updateMottakers(
        ferdige.map((f) => ({
          id: f.m.id,
          status: "sendt" as const,
          sendt_at: na,
          resend_id,
          folging_id: f.primar.id,
          merknad: null,
        }))
      )
      utfall.sendt += ferdige.length
    } catch (e) {
      const melding = e instanceof Error ? e.message : String(e)
      logger.warn(`Fikk ikke sendt varsel ${ferdige[0].m.id}: ${melding}`)
      await tjeneste.updateMottakers(
        ferdige.map((f) => {
          const forsok = f.m.forsok + 1
          const feilet = forsok > NYE_FORSOK
          if (feilet) {
            utfall.feilet++
          }
          return {
            id: f.m.id,
            forsok,
            merknad: melding.slice(0, 1000),
            ...(feilet
              ? { status: "feilet" as const }
              : { planlagt_at: new Date(na.getTime() + forsok * 15 * 60 * 1000) }),
          }
        })
      )
    }
  }

  const perAbonnent = new Map<string, Mottakerrad[]>()
  for (const m of mottakere) {
    perAbonnent.set(m.abonnent_id, [...(perAbonnent.get(m.abonnent_id) ?? []), m])
  }
  const valgFor = (id: string) => (folginger.get(id)?.valg as string[] | undefined) ?? []

  for (const rader of perAbonnent.values()) {
    const abonnent = rader[0].abonnent
    const stopp = abonnent.sperret_at
      ? "Adressen er sperret"
      : abonnent.stoppet_at
        ? "Hun har stoppet all e-post"
        : abonnent.pause_til && new Date(abonnent.pause_til) > na
          ? "Hun har pause"
          : null
    const klare: { m: Mottakerrad; grunner: Grunn[] }[] = []
    for (const m of rader) {
      // Stille timer: alt unntatt velkomsten venter til neste runde etter kl. 08.
      if (stille && m.utsending.type !== "velkommen") {
        continue
      }
      if (stopp) {
        await hopp(m, stopp)
        continue
      }
      const grunner = gjeldende(m, folginger)
      if (!grunner.length) {
        await hopp(m, "Hun følger ikke dette lenger, eller har slått av valget")
        continue
      }
      klare.push({ m, grunner })
    }

    const ferdige: Ferdig[] = []
    for (const { m, grunner } of klare) {
      const del = await lagDel(m, grunner, leser, butikk, valgFor, na)
      if ("hopp" in del) {
        await hopp(m, del.hopp)
      } else {
        ferdige.push(del)
      }
    }

    // Velkomsten går for seg, med en gang.
    for (const f of ferdige.filter((f) => f.m.utsending.type === "velkommen")) {
      await send([f], false)
    }
    const andre = ferdige.filter((f) => f.m.utsending.type !== "velkommen")
    if (!andre.length) {
      continue
    }
    if (abonnent.takt === "uke") {
      // Det nye venter til mandag. Det som allerede er samlet og har nådd mandag morgen, sendes samlet.
      await utsett(
        andre.filter((f) => f.m.status === "venter").map((f) => f.m),
        nesteMandag(na)
      )
      const samlet = andre.filter((f) => f.m.status === "samlet")
      if (samlet.length) {
        await send(samlet, true)
      }
      continue
    }
    const perBonde = new Map<string, Ferdig[]>()
    for (const f of andre) {
      const nokkel = f.bonde_id ?? ""
      perBonde.set(nokkel, [...(perBonde.get(nokkel) ?? []), f])
    }
    for (const [bonde_id, gruppe] of perBonde) {
      const [idag] = bonde_id
        ? await tjeneste.listMottakers(
            { abonnent_id: abonnent.id, bonde_id, status: "sendt", sendt_at: { $gte: startPaDagen(na) } },
            { take: 1, select: ["id"] }
          )
        : []
      if (idag) {
        await utsett(
          gruppe.map((f) => f.m),
          nesteMorgen(na)
        )
      } else {
        await send(gruppe, false)
      }
    }
  }
  return utfall
}

// Bare én runde om gangen. Kommer en ny mens en annen går, venter den litt, og gir så opp. Det den skulle sende,
// tas av neste runde.
async function medLas(container: MedusaContainer, ventetid: number, jobb: () => Promise<Sendeutfall>) {
  try {
    return await container.resolve(Modules.LOCKING).execute(LAS, jobb, { timeout: ventetid, expire: 15 * 60 })
  } catch (e) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .info(`Sendingen av varsler går allerede, eller feilet: ${e instanceof Error ? e.message : String(e)}`)
    return null
  }
}

// Velkomsten sendes med en gang. Går det ikke, ligger den igjen som «venter», og jobben prøver igjen.
export const sendVelkomstStep = createStep("send-velkomst", async (ider: string[], { container }) => {
  if (!ider.length) {
    return new StepResponse(null)
  }
  return new StepResponse(await medLas(container, 5, () => sendVarsler(container, { ider })))
})

const sendVarslerStep = createStep("send-varsler", async (_: void, { container }) => {
  return new StepResponse(await medLas(container, 1, () => sendVarsler(container, {})))
})

export const sendVarslerWorkflow = createWorkflow("send-varsler", function () {
  return new WorkflowResponse(sendVarslerStep())
})
