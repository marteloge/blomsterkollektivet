import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getVariantAvailability, MathBN, QueryContext } from "@medusajs/framework/utils"
import { VALUTA } from "../../lib/butikk"
import { lesBlomster } from "../../lib/epost/bilder"
import { ikkeSvar } from "../../lib/epost/oppsett"
import { brettepost } from "../../lib/epost/planlagt-brett"
import { sluttsalgDel, sluttsalgTilFolger, sluttsalgTilKjoper, type Sluttsalg } from "../../lib/epost/sluttsalg"
import { fraBonden, KOLLEKTIVET, lesBondetema } from "../../lib/epost/tema"
import { backendadresse, butikkadresse, innstillingslenke, lesMal } from "../../lib/folging"
import { avmeldingForKjoper, lesKjopereISluttsalg } from "../../lib/kjopervarsel"
import { lesMedbonderI } from "../../lib/medbonde"
import { sluttpris } from "../../lib/rabattkode"
import { tekst } from "../../lib/tekster"
import {
  droppApnetDel,
  droppsti,
  folgingsepost,
  fristSnartDel,
  locale,
  nyHendelseDel,
  sendEpost,
  velkommenDel,
  type Bondedata,
  type Droppdata,
  type Epostdel,
  type Folgingsepost,
  type Hendelsedata,
} from "../../lib/varsel"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import type { Utsendingstype } from "../../modules/folging/models/felles"
import { grunnerI, type Grunn } from "../../workflows/folging/felles"
import type { Hjelp, Scene } from "./felles"

// Følgerne og kjøperne: e-postene om dropp, hendelser og sluttsalg, og «Brettet ditt venter».
//
// E-postene til følgerne sendes av src/workflows/folging/send.ts, som leser mottakere som venter og skriver tilbake
// at de er sendt. Det kan oversikten ikke gjøre, så scenene speiler lagDel og sendEn derfra: samme byggeklosser, samme
// avsender, bunn og List-Unsubscribe, med mottakerne som finnes i testdataene. Der det ikke finnes noen
// mottaker (fristen, samlingene, sluttsalget), bygges den i minnet av ekte abonnenter, følginger, dropp og hendelser.

const DOGN = 24 * 60 * 60 * 1000
const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

type Abonnent = { id: string; epost: string; sprak: string; hemmelighet: string; takt: string }

// En mottaker i utsendingen, med abonnenten. nokkel er avmeldingslenken. Bygget i minnet har den «eksempel».
type Mottaker = { nokkel: string; type: Utsendingstype; kilde_id: string; grunner: Grunn[]; abonnent: Abonnent }

type Mottakerrad = {
  nokkel: string
  grunn: unknown
  type: Utsendingstype
  kilde_id: string
  id: string
  epost: string
  sprak: string
  hemmelighet: string
  takt: string
}

// Mottakerne i testdataene, eldst først, så samme rad velges hver gang.
async function lesMottakere(h: Hjelp, type: Utsendingstype): Promise<Mottaker[]> {
  const rader = await h.sql<Mottakerrad>(
    `select m.nokkel, m.grunn, u.type, u.kilde_id, a.id, a.epost, a.sprak, a.hemmelighet, a.takt
       from mottaker m join utsending u on u.id = m.utsending_id join abonnent a on a.id = m.abonnent_id
      where u.type = ? and m.deleted_at is null and a.deleted_at is null
      order by m.created_at, m.id`,
    [type]
  )
  return rader.map((r) => ({
    nokkel: r.nokkel,
    type: r.type,
    kilde_id: r.kilde_id,
    // Bonden først, som gjeldende() i send.ts.
    grunner: grunnerI(r.grunn).sort((a, b) => Number(b.mal_type === "bonde") - Number(a.mal_type === "bonde")),
    abonnent: { id: r.id, epost: r.epost, sprak: r.sprak, hemmelighet: r.hemmelighet, takt: r.takt },
  }))
}

const finn = <T>(liste: T[], hva: string, sjekk: (t: T) => boolean) => {
  const funnet = liste.find(sjekk)
  if (!funnet) {
    throw new Error(`Fant ikke ${hva} i testdataene.`)
  }
  return funnet
}

// En del av e-posten, som Ferdig i send.ts.
type Bit = {
  m: Mottaker
  primar: Grunn
  emne: string
  del: Omit<Epostdel, "av">
  avNavn: string
  merke: string | null
  bonde_id: string | null
  sluttsalg?: Sluttsalg
}

// Det hun følger, med navnet på hennes språk (leser.mal i send.ts).
async function maletFor(container: MedusaContainer, m: Mottaker) {
  const primar = m.grunner[0]
  const navn = (await lesMal(container, m.grunner, locale(m.abonnent.sprak)))(primar)
  return { primar, navn, avNavn: primar.mal_type === "nyhetsbrev" ? "" : navn?.navn ?? "" }
}

type Droppinfo = { bonde_id: string; bonde: Bondedata; medbonder: (Bondedata & { id: string })[]; data: Droppdata }

// Som leser.dropp i send.ts.
async function lesDropp(container: MedusaContainer, id: string): Promise<Droppinfo> {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "dropp",
    fields: [
      "id", "handle", "navn", "ingress", "status", "frist_at", "stenger_at", "sendes", "frakt", "varer.type",
      "bonde.id", "bonde.handle", "bonde.merke", "bonde.navn", "bonde.sted", "medbonder.bonde_id",
    ],
    filters: { id },
  })
  const d = data[0]
  if (!d?.bonde) {
    throw new Error(`Droppet ${id} har ingen bonde.`)
  }
  return {
    bonde_id: d.bonde.id,
    bonde: { merke: d.bonde.merke, navn: d.bonde.navn, sted: d.bonde.sted, handle: d.bonde.handle },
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
}

// lagDel i send.ts, uten sjekkene som hopper over: her er det e-posten som skal vises.
async function velkommenBit(container: MedusaContainer, m: Mottaker, h: Hjelp): Promise<Bit> {
  const sprak = m.abonnent.sprak
  const { primar, navn, avNavn } = await maletFor(container, m)
  if (!navn) {
    throw new Error("Det hun følger, finnes ikke.")
  }
  const [folging] = await h.sql<{ valg: string[] | null }>("select valg from folging where id = ?", [primar.id])
  const { emne, del } = velkommenDel(sprak, navn, folging?.valg ?? [], butikkadresse(container))
  if (primar.mal_type !== "nyhetsbrev" && m.grunner.some((g) => g.mal_type === "nyhetsbrev")) {
    del.avsnitt.push(tekst(sprak, "epost.folg.velkommen.ogsaNyhetsbrev"))
  }
  return { m, primar, avNavn, emne, del, merke: primar.mal_type === "bonde" ? navn.navn : null, bonde_id: null }
}

// stenger_at: sluttsalget bonden har satt opp, for dropp som ikke har det i testdataene.
async function droppBit(container: MedusaContainer, m: Mottaker, na = new Date(), stenger_at?: Date): Promise<Bit> {
  const sprak = m.abonnent.sprak
  const { primar, navn, avNavn } = await maletFor(container, m)
  const dropp = await lesDropp(container, m.kilde_id)
  if (stenger_at) {
    dropp.data.stenger_at = stenger_at
  }
  const fulgt = primar.mal_type === "bonde" ? dropp.medbonder.find((b) => b.id === primar.mal_id) : undefined
  const fra = { merke: fulgt?.merke ?? dropp.bonde.merke, bonde_id: fulgt?.id ?? dropp.bonde_id }
  const bondene = { bonde: dropp.bonde, medbonder: dropp.medbonder }
  const butikk = butikkadresse(container)
  if (m.type === "dropp_apnet") {
    const plante = primar.mal_type === "bonde" ? null : navn?.navn ?? null
    return { m, primar, avNavn, ...droppApnetDel(sprak, { dropp: dropp.data, ...bondene, plante }, butikk), ...fra }
  }
  const frist = dropp.data.frist_at
  if (!frist) {
    throw new Error("Droppet har ingen frist.")
  }
  const dager = Math.max(1, Math.ceil((frist.getTime() - na.getTime()) / DOGN))
  return { m, primar, avNavn, ...fristSnartDel(sprak, { dropp: dropp.data, ...bondene, dager }, butikk), ...fra }
}

async function hendelseBit(container: MedusaContainer, m: Mottaker): Promise<Bit> {
  const { primar, avNavn } = await maletFor(container, m)
  // Som leser.hendelse i send.ts.
  const [h] = await (container.resolve(BONDE_MODULE) as BondeService).listHendelses({ id: m.kilde_id }, { take: 1 })
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["handle", "merke", "navn", "sted"],
    filters: { id: h.bonde_id },
  })
  const bonde: Bondedata = { merke: data[0].merke, navn: data[0].navn, sted: data[0].sted, handle: data[0].handle }
  const hendelse: Hendelsedata = {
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
  }
  const { emne, del } = nyHendelseDel(m.abonnent.sprak, { hendelse, bonde }, butikkadresse(container))
  return { m, primar, avNavn, emne, del, merke: bonde.merke, bonde_id: h.bonde_id }
}

async function sluttsalgBit(container: MedusaContainer, m: Mottaker, s: Sluttsalg): Promise<Bit> {
  const { primar, avNavn } = await maletFor(container, m)
  const dropp = await lesDropp(container, s.dropp.id)
  const fulgt = primar.mal_type === "bonde" ? dropp.medbonder.find((b) => b.id === primar.mal_id) : undefined
  const { emne, del } = sluttsalgDel(s, m.abonnent.sprak, butikkadresse(container))
  return {
    m,
    primar,
    avNavn,
    emne,
    del,
    merke: fulgt?.merke ?? dropp.bonde.merke,
    bonde_id: fulgt?.id ?? dropp.bonde_id,
    sluttsalg: s,
  }
}

// SPEILER sendEn i src/workflows/folging/send.ts: samme emne, tema, avsender, bunn og List-Unsubscribe,
// og malen «folging.<type>». Gis til sendEpost, som gir de samme feltene videre til varslene.
async function sendFolging(container: MedusaContainer, biter: Bit[], uke: boolean) {
  const forste = biter[0]
  const abonnent = forste.m.abonnent
  const sprak = abonnent.sprak
  const butikk = butikkadresse(container)
  const navnene = new Set(biter.map((b) => `${b.primar.mal_type}:${b.avNavn}`))
  const alt = navnene.size > 1 && uke
  const deler: Epostdel[] = biter.map((b) => ({
    ...b.del,
    av: {
      href: `${butikk}/varsler/av/${b.m.nokkel}`,
      tekst:
        b.primar.mal_type === "nyhetsbrev"
          ? tekst(sprak, "epost.folg.avNyhetsbrev")
          : tekst(sprak, "epost.folg.avOm", { navn: b.avNavn }),
    },
  }))
  const av = alt
    ? { href: `${butikk}/varsler/av/${forste.m.nokkel}?alt=1`, tekst: tekst(sprak, "epost.folg.avAlt") }
    : deler[0].av
  const velkommen = forste.m.type === "velkommen"
  const merker = new Set(biter.map((b) => b.merke))
  const merke = merker.size === 1 ? forste.merke : null
  const fordi = velkommen
    ? tekst(sprak, "epost.folg.fordiVelkommen", { epost: abonnent.epost, navn: forste.avNavn || "Blomsterkollektivet" })
    : alt
      ? tekst(sprak, "epost.folg.fordiUke")
      : forste.primar.mal_type === "nyhetsbrev"
        ? tekst(sprak, "epost.folg.fordiNyhetsbrev")
        : tekst(sprak, "epost.folg.fordi", { navn: forste.avNavn })
  const bonde_id = merke ? forste.bonde_id ?? (forste.primar.mal_type === "bonde" ? forste.primar.mal_id : null) : null
  const bonde = bonde_id ? await lesBondetema(container, { id: bonde_id }) : null
  const enveis = merke ? ikkeSvar(sprak, merke, bonde?.kontakt ?? null) : null
  const epost: Folgingsepost = {
    sprak,
    tema: bonde?.tema ?? KOLLEKTIVET,
    emne:
      biter.length === 1
        ? forste.emne
        : merke && !uke
          ? tekst(sprak, "epost.folg.samlet.emne", { merke })
          : tekst(sprak, "epost.folg.samlet.emneUke"),
    innledning: biter.length > 1 ? tekst(sprak, "epost.folg.samlet.tekst") : null,
    deler,
    fordi,
    av,
    velg: `${butikk}/varsler/${innstillingslenke(container, abonnent)}`,
    ikkeDeg: velkommen ? { href: av.href, tekst: tekst(sprak, "epost.folg.velkommen.ikkeDeg") } : null,
    ikkeSvar: enveis,
  }
  const headers = {
    "List-Unsubscribe": `<${backendadresse(container)}/varsler/av/${forste.m.nokkel}${alt ? "?alt=1" : ""}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  }
  const { html, tekst: tekstutgave } =
    biter.length === 1 && forste.sluttsalg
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
  await sendEpost(container, `folging.${forste.m.type}`, {
    til: [abonnent.epost],
    emne: epost.emne,
    html,
    tekst: tekstutgave,
    ...(merke ? fraBonden(sprak, { merke }) : {}),
    headers,
  })
}

// SLUTTSALGET. lesSluttsalg i src/lib/epost/sluttsalg.ts gir null når koden er stoppet eller droppet ikke er i
// sluttsalget nå, og ingen dropp i testdataene har sluttsalg (stenger_at). Dette er samme lesing uten de to sjekkene,
// med stenger_at fem dager etter fristen, som et sluttsalg bonden har satt opp.
async function lagSluttsalg(container: MedusaContainer, kode_id: string): Promise<Sluttsalg> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: koder } = await query.graph({
    entity: "rabattkode",
    fields: ["id", "kode", "prosent", "hvem", "dropp.id"],
    filters: { id: kode_id },
  })
  const kode = koder[0]
  const { data: droppene } = await query.graph({
    entity: "dropp",
    fields: [
      "id", "handle", "navn", "frist_at", "frakt", "bonde.id", "bonde.handle", "bonde.merke",
      "varer.id", "varer.type", "varer.rekkefolge", "varer.med_i_rabatt", "varer.product.id", "varer.product.title",
      "varer.product.variants.id", "varer.product.sales_channels.id",
    ],
    filters: { id: kode.dropp!.id },
  })
  const dropp = droppene[0]
  if (!dropp?.bonde || !dropp.frist_at) {
    throw new Error("Droppet med koden har ingen bonde eller frist.")
  }
  const varer = dropp.varer
    .flatMap((v) => {
      const variant = v?.product?.variants?.[0]
      return v?.product && variant && v.type === "sort" && v.med_i_rabatt
        ? [{ id: v.id, rekkefolge: v.rekkefolge, produkt: v.product.id, navn: v.product.title, variant: variant.id, kanal: v.product.sales_channels?.[0]?.id ?? null }]
        : []
    })
    .sort((a, b) => a.rekkefolge - b.rekkefolge)
  const { data: produkter } = varer.length
    ? await query.graph({
        entity: "product",
        fields: ["id", "variants.calculated_price.calculated_amount"],
        filters: { id: varer.map((v) => v.produkt) },
        context: { variants: { calculated_price: QueryContext({ currency_code: VALUTA }) } },
      })
    : { data: [] }
  type Variant = { calculated_price?: { calculated_amount: BigNumberInput | null } | null }
  const pris = new Map(produkter.map((p) => [p.id, tall((p.variants[0] as Variant | undefined)?.calculated_price?.calculated_amount)]))
  const igjen = new Map<string, number>()
  for (const kanal of new Set(varer.flatMap((v) => (v.kanal ? [v.kanal] : [])))) {
    const tilgjengelig = await getVariantAvailability(query, {
      variant_ids: varer.filter((v) => v.kanal === kanal).map((v) => v.variant),
      sales_channel_id: kanal,
    })
    for (const [id, a] of Object.entries(tilgjengelig)) {
      igjen.set(id, a?.availability ?? 0)
    }
  }
  const medIgjen = varer.filter((v) => (igjen.get(v.variant) ?? 0) > 0 && (pris.get(v.produkt) ?? 0) > 0)
  return {
    blomster: await lesBlomster(container, { varer: medIgjen.map((v) => v.id) }),
    kode: { id: kode.id, kode: kode.kode, prosent: kode.prosent, hvem: kode.hvem },
    dropp: {
      id: dropp.id,
      navn: dropp.navn,
      handle: dropp.handle,
      stenger_at: new Date(new Date(dropp.frist_at).getTime() + 5 * DOGN),
      frakt: tall(dropp.frakt),
    },
    bonde: { id: dropp.bonde.id, handle: dropp.bonde.handle, merke: dropp.bonde.merke },
    sorter: medIgjen.map((v) => {
      const listepris = pris.get(v.produkt) ?? 0
      return { navn: v.navn, igjen: igjen.get(v.variant) ?? 0, pris: listepris, med_kode: sluttpris(listepris, 0, kode.prosent) }
    }),
  }
}

// Koden bonden har laget i et dropp, de som ikke er stoppet først. hvem «alle» går også til følgerne.
async function kodeId(h: Hjelp, hvem: string, utenom = "") {
  const [k] = await h.sql<{ id: string }>(
    "select id from rabattkode where hvem = ? and dropp_id <> ? and deleted_at is null order by stoppet_at is not null, created_at limit 1",
    [hvem, utenom]
  )
  if (!k) {
    throw new Error(`Fant ingen rabattkode for ${hvem}.`)
  }
  return k.id
}

// Den første som følger en bonde med valget på, får e-post med en gang og ikke har stoppet den, på norsk.
async function folgerMedValg(h: Hjelp, valg: string) {
  const [f] = await h.sql<{ abonnent_id: string; id: string; bonde_id: string }>(
    `select f.abonnent_id, f.id, f.mal_id as bonde_id from folging f join abonnent a on a.id = f.abonnent_id
      where f.mal_type = 'bonde' and ? = any(f.valg) and f.avsluttet_at is null and f.deleted_at is null
        and a.sprak = 'nb' and a.takt = 'straks' and a.stoppet_at is null and a.sperret_at is null
        and (a.pause_til is null or a.pause_til < now())
      order by f.created_at limit 1`,
    [valg]
  )
  if (!f) {
    throw new Error("Fant ingen som følger bonden med det valget.")
  }
  return f
}

const iMinnet = async (h: Hjelp, abonnent_id: string, type: Utsendingstype, kilde_id: string, grunner: Grunn[]) => ({
  nokkel: "eksempel",
  type,
  kilde_id,
  grunner,
  abonnent: (await h.sql<Abonnent>("select id, epost, sprak, hemmelighet, takt from abonnent where id = ?", [abonnent_id]))[0],
})

const harBonde = (m: Mottaker) => m.grunner[0]?.mal_type === "bonde"

// Hendelsen med lengst beskrivelse som ikke har vært, så e-posten viser alt den kan.
async function hendelseId(h: Hjelp) {
  const [r] = await h.sql<{ id: string }>(
    "select id from hendelse where deleted_at is null and dato >= current_date::text order by length(coalesce(tekst, '')) desc, dato, id limit 1"
  )
  return r.id
}

// Tre dager før fristen i det første åpne droppet hos bonden til en følger med «Frist» på. Ingen mottakere av
// fristen i testdataene, så mottakeren bygges i minnet. Med sluttsalg: fem dager etter fristen, som bonden setter opp.
async function fristSnart(container: MedusaContainer, h: Hjelp, sluttsalg: boolean) {
  const f = await folgerMedValg(h, "frist")
  const [rad] = await h.sql<{ id: string }>(
    `select d.id from dropp d join bonde_bonde_dropp_dropp b on b.dropp_id = d.id
      where b.bonde_id = ? and d.status = 'apent' and d.frist_at is not null and d.deleted_at is null
      order by d.created_at limit 1`,
    [f.bonde_id]
  )
  const { data } = await lesDropp(container, rad.id)
  const m = await iMinnet(h, f.abonnent_id, "frist_snart", rad.id, [{ id: f.id, mal_type: "bonde", mal_id: f.bonde_id }])
  // Jobben src/jobs/frist-snart.ts tar dropp med frist innen tre dager.
  const frist = data.frist_at!.getTime()
  const na = new Date(frist - 3 * DOGN + 60 * 60 * 1000)
  await sendFolging(container, [await droppBit(container, m, na, sluttsalg ? new Date(frist + 5 * DOGN) : undefined)], false)
}

// De åpne droppene med frist, eldst først.
const apneDropp = async (h: Hjelp) =>
  (await h.sql<{ id: string }>("select id from dropp where status = 'apent' and frist_at is not null and deleted_at is null order by created_at")).map(
    (r) => r.id
  )

export const scener: Scene[] = [
  {
    id: "folgere-velkommen-bonde",
    navn: "Velkommen som følger av en bonde",
    gruppe: "folgerne",
    nar: "Med en gang hun begynner å følge en bonde, på bondesiden eller i kassen.",
    fil: "lib/varsel.ts",
    kjor: async (container, h) => {
      const m = finn(await lesMottakere(h, "velkommen"), "en velkomst til en bondefølger", (m) => harBonde(m) && m.abonnent.sprak === "nb")
      await sendFolging(container, [await velkommenBit(container, m, h)], false)
    },
  },
  {
    id: "folgere-velkommen-plante",
    navn: "Velkommen som følger av en blomst",
    gruppe: "folgerne",
    nar: "Med en gang hun begynner å følge en blomst eller en sort, på blomstersiden.",
    fil: "lib/varsel.ts",
    kjor: async (container, h) => {
      const m = finn(
        await lesMottakere(h, "velkommen"),
        "en velkomst til en plantefølger",
        (m) => ["slekt", "sort"].includes(m.grunner[0]?.mal_type) && m.abonnent.sprak === "nb"
      )
      await sendFolging(container, [await velkommenBit(container, m, h)], false)
    },
  },
  {
    id: "folgere-velkommen-nyhetsbrev",
    navn: "Velkommen til nyhetsbrevet",
    gruppe: "folgerne",
    nar: "Med en gang hun melder seg på nyhetsbrevet.",
    fil: "lib/varsel.ts",
    kjor: async (container, h) => {
      const m = finn(
        await lesMottakere(h, "velkommen"),
        "en velkomst til nyhetsbrevet",
        (m) => m.grunner.length === 1 && m.grunner[0].mal_type === "nyhetsbrev" && m.abonnent.sprak === "nb"
      )
      await sendFolging(container, [await velkommenBit(container, m, h)], false)
    },
  },
  {
    id: "folgere-dropp-apnet",
    navn: "Droppet er åpent",
    gruppe: "folgerne",
    nar: "Når en bonde hun følger, åpner et dropp (sendt av jobben send-varsler innen fem minutter).",
    fil: "lib/varsel.ts",
    kjor: async (container, h) => {
      const apne = await apneDropp(h)
      const m = finn(
        await lesMottakere(h, "dropp_apnet"),
        "en mottaker av et åpent dropp",
        (m) => harBonde(m) && m.abonnent.sprak === "nb" && apne.includes(m.kilde_id)
      )
      await sendFolging(container, [await droppBit(container, m)], false)
    },
  },
  {
    id: "folgere-dropp-apnet-standard",
    navn: "Droppet er åpent, fra en bonde uten egne farger",
    gruppe: "folgerne",
    nar: "Som «Droppet er åpent», fra en bonde som har standardfargene og et portrett på profilen.",
    fil: "lib/varsel.ts",
    kjor: async (container, h) => {
      // Bondene som har dropp i testdataene, har egne farger. Her er det samme droppet bygget i minnet som om det var
      // fra den første bonden med portrett og standardfargene (Blomsterkollektivets utseende).
      const apne = await apneDropp(h)
      const m = finn(
        await lesMottakere(h, "dropp_apnet"),
        "en mottaker av et åpent dropp",
        (m) => harBonde(m) && m.abonnent.sprak === "nb" && apne.includes(m.kilde_id)
      )
      const [b] = await h.sql<Bondedata & { id: string }>(
        `select b.id, b.merke, b.navn, b.sted, b.handle from bonde b left join bondeside s on s.bonde_id = b.id
          where b.bilde is not null and b.deleted_at is null and coalesce(s.utseende->>'tema', 'burgunder') = 'burgunder'
          order by b.created_at limit 1`
      )
      if (!b) {
        throw new Error("Fant ingen bonde med portrett og standardfargene i testdataene.")
      }
      const dropp = await lesDropp(container, m.kilde_id)
      const bit = await droppBit(container, m)
      const bonde = { merke: b.merke, navn: b.navn, sted: b.sted, handle: b.handle }
      const { emne, del } = droppApnetDel("nb", { dropp: dropp.data, bonde, medbonder: [], plante: null }, butikkadresse(container))
      await sendFolging(container, [{ ...bit, emne, del, avNavn: b.merke, merke: b.merke, bonde_id: b.id }], false)
    },
  },
  {
    id: "folgere-dropp-apnet-plante",
    navn: "En blomst du følger er i et nytt dropp",
    gruppe: "folgerne",
    nar: "Når et dropp åpner med en sort eller blomst hun følger, og hun ikke følger bonden.",
    fil: "lib/varsel.ts",
    kjor: async (container, h) => {
      const apne = await apneDropp(h)
      const m = finn(
        await lesMottakere(h, "dropp_apnet"),
        "en som bare følger planten",
        (m) => !m.grunner.some((g) => g.mal_type === "bonde") && apne.includes(m.kilde_id)
      )
      // Den eneste i testdataene som bare følger planten, er svensk. Vist på norsk, som de andre.
      await sendFolging(container, [await droppBit(container, { ...m, abonnent: { ...m.abonnent, sprak: "nb" } })], false)
    },
  },
  {
    id: "folgere-frist-snart",
    navn: "Siste dager før fristen",
    gruppe: "folgerne",
    nar: "Tre dager før bestillingsfristen, til følgere av bonden med «Frist» på som ikke har bestilt.",
    fil: "lib/varsel.ts",
    kjor: (container, h) => fristSnart(container, h, false),
  },
  {
    id: "folgere-frist-snart-sluttsalg",
    navn: "Siste dager før fristen, med sluttsalg",
    gruppe: "folgerne",
    nar: "Tre dager før bestillingsfristen i et dropp der bonden selger restene etter fristen.",
    fil: "lib/varsel.ts",
    kjor: (container, h) => fristSnart(container, h, true),
  },
  {
    id: "folgere-ny-hendelse",
    navn: "Nytt kurs eller hagedag",
    gruppe: "folgerne",
    nar: "Når en bonde hun følger, legger ut et kurs, en hagedag eller et marked.",
    fil: "lib/varsel.ts",
    kjor: async (container, h) => {
      const hendelse = await hendelseId(h)
      const m = finn(
        await lesMottakere(h, "ny_hendelse"),
        "en mottaker av hendelsen",
        (m) => m.kilde_id === hendelse && harBonde(m) && m.abonnent.sprak === "nb" && m.abonnent.takt === "straks"
      )
      await sendFolging(container, [await hendelseBit(container, m)], false)
    },
  },
  {
    id: "folgere-samlet-dag",
    navn: "Flere nyheter fra samme bonde",
    gruppe: "folgerne",
    nar: "Når hun alt har fått en e-post om bonden i dag: resten samles i én e-post neste morgen.",
    fil: "workflows/folging/send.ts",
    kjor: async (container, h) => {
      const apne = await apneDropp(h)
      const hendelse = await hendelseId(h)
      const hendelser = await lesMottakere(h, "ny_hendelse")
      // Hun som fikk både droppet og hendelsen, og får e-post med en gang.
      const dropp = finn(
        await lesMottakere(h, "dropp_apnet"),
        "en som fikk både dropp og hendelse",
        (d) =>
          harBonde(d) &&
          d.abonnent.sprak === "nb" &&
          d.abonnent.takt === "straks" &&
          apne.includes(d.kilde_id) &&
          hendelser.some((e) => e.kilde_id === hendelse && e.abonnent.id === d.abonnent.id)
      )
      const ny = hendelser.find((e) => e.kilde_id === hendelse && e.abonnent.id === dropp.abonnent.id)!
      // Samme dag sendte bonden rabattkoden i sluttsalget i et annet av droppene sine. Bygget i minnet.
      const sluttsalg = await lagSluttsalg(container, await kodeId(h, "alle", dropp.kilde_id))
      const kode = await iMinnet(h, dropp.abonnent.id, "sluttsalg", sluttsalg.kode.id, [dropp.grunner[0]])
      await sendFolging(
        container,
        [await droppBit(container, dropp), await hendelseBit(container, ny), await sluttsalgBit(container, kode, sluttsalg)],
        false
      )
    },
  },
  {
    id: "folgere-samlet-uke",
    navn: "Ukens nyheter",
    gruppe: "folgerne",
    nar: "Mandag morgen, til den som har valgt å få alt samlet én gang i uka.",
    fil: "workflows/folging/send.ts",
    kjor: async (container, h) => {
      // En ukefølger av bonden og av en blomst. Uka hennes: droppet hos bonden åpnet, bonden la ut et kurs, og et dropp
      // hos en annen bonde har blomsten hun følger. Droppet hos bonden er en ekte mottaker, de andre bygges i minnet.
      const apne = await apneDropp(h)
      const dropp = finn(
        await lesMottakere(h, "dropp_apnet"),
        "en ukefølger med et åpent dropp",
        (d) => harBonde(d) && d.abonnent.sprak === "nb" && d.abonnent.takt === "uke" && apne.includes(d.kilde_id)
      )
      const abonnent_id = dropp.abonnent.id
      const bonde_id = dropp.grunner[0].mal_id!
      const kurs = await iMinnet(h, abonnent_id, "ny_hendelse", await hendelseId(h), [dropp.grunner[0]])
      // Et åpent dropp hos en annen bonde, med en sort hun følger.
      const [plante] = await h.sql<{ dropp_id: string; folging_id: string; mal_type: Grunn["mal_type"]; mal_id: string }>(
        `select v.dropp_id, f.id as folging_id, f.mal_type, f.mal_id
           from folging f
           join plantebibliotek_plantesort_dropp_droppvare l on l.plantesort_id = f.mal_id
           join droppvare v on v.id = l.droppvare_id
           join dropp d on d.id = v.dropp_id and d.status = 'apent'
           join bonde_bonde_dropp_dropp b on b.dropp_id = d.id and b.bonde_id <> ?
          where f.abonnent_id = ? and f.mal_type = 'sort' and f.avsluttet_at is null and f.deleted_at is null
          order by d.created_at, f.created_at limit 1`,
        [bonde_id, abonnent_id]
      )
      if (!plante) {
        throw new Error("Fant ikke et dropp hos en annen bonde med en sort hun følger.")
      }
      const annet = await iMinnet(h, abonnent_id, "dropp_apnet", plante.dropp_id, [
        { id: plante.folging_id, mal_type: plante.mal_type, mal_id: plante.mal_id },
      ])
      await sendFolging(
        container,
        [await droppBit(container, dropp), await hendelseBit(container, kurs), await droppBit(container, annet)],
        true
      )
    },
  },
  {
    id: "folgere-sluttsalg",
    navn: "Rabattkode i sluttsalget (følger)",
    gruppe: "folgerne",
    nar: "Når bonden trykker «Send koden» i sluttsalget, til følgerne med «Nye dropp» på som ikke har bestilt.",
    fil: "lib/epost/sluttsalg.ts",
    kjor: async (container, h) => {
      const m = finn(await lesMottakere(h, "sluttsalg"), "en mottaker av rabattkoden", (m) => harBonde(m) && m.abonnent.sprak === "nb")
      // Koden hun fikk er stoppet i testdataene, og droppet har ikke sluttsalg: sluttsalget bygges i minnet.
      await sendFolging(container, [await sluttsalgBit(container, m, await lagSluttsalg(container, m.kilde_id))], false)
    },
  },
  {
    id: "folgere-sluttsalg-kjoper",
    navn: "Rabattkode i sluttsalget (kjøper)",
    gruppe: "kunden",
    nar: "Når bonden trykker «Send koden» i sluttsalget, til dem som har en betalt bestilling i droppet.",
    fil: "lib/epost/sluttsalg.ts",
    kjor: async (container, h) => {
      // Speiler steget send-rabattkode-til-kjopere i src/workflows/dropp/send-rabattkode.ts. Arbeidsflyten merker
      // koden som sendt, og droppet har ikke sluttsalg, så e-posten lages her med samme kall.
      const sluttsalg = await lagSluttsalg(container, await kodeId(h, "kjopere"))
      // Ingen bestilling i testdataene har samtykket med teksten om sluttsalget (kjopereSomFarKoden gir ingen), så
      // den første betalte bestillingen på norsk i droppet får den. E-posten er den samme.
      const kjopere = await lesKjopereISluttsalg(container, sluttsalg.dropp.id)
      const k = finn(kjopere, "en kjøper i droppet", (k) => k.sprak === "nb" && !!k.epost)
      const bonde = await lesBondetema(container, { id: sluttsalg.bonde.id })
      const butikk = butikkadresse(container)
      const av = avmeldingForKjoper(container, k)
      const lenke =
        `${butikk}/bestilling/${encodeURIComponent(k.id)}/legg-til?` +
        new URLSearchParams({ ...(k.nokkel ? { nokkel: k.nokkel } : {}), kode: sluttsalg.kode.kode }).toString()
      const skriv = `${butikk}/bestilling/${encodeURIComponent(k.id)}?nokkel=${encodeURIComponent(k.nokkel ?? "")}#skriv`
      const e = sluttsalgTilKjoper(sluttsalg, {
        sprak: k.sprak,
        tema: bonde!.tema,
        nummer: k.nummer,
        lenke,
        av: av?.lenke ?? null,
        skriv,
        butikk,
      })
      await sendEpost(container, "rabattkode.sluttsalg", {
        til: [k.epost!],
        emne: e.emne,
        html: e.html,
        tekst: e.tekst,
        ...fraBonden(k.sprak, bonde!),
        ...(av ? { headers: av.headers } : {}),
      })
    },
  },
  {
    id: "folgere-planlagt-brett",
    navn: "Brettet ditt venter",
    gruppe: "kunden",
    nar: "Når et dropp åpner, til den som har planlagt et brett i droppet før det åpnet.",
    fil: "lib/epost/planlagt-brett.ts",
    kjor: async (container, h) => {
      // Speiler steget send-planlagte-brett i src/workflows/brett/planlagt-brett.ts. Ingen har lagret et brett i
      // testdataene, så brettet bygges av droppet som åpnet sist, med pakken og et par brett av hver sort.
      const [rad] = await h.sql<{ id: string }>(
        "select id from dropp where status = 'apent' and apner_at is not null and deleted_at is null order by apner_at desc limit 1"
      )
      const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
        entity: "dropp",
        fields: [
          "id", "handle", "navn", "frist_at", "enhet", "bonde.handle", "bonde.merke", "bonde.navn", "bonde.sted",
          "medbonder.bonde_id", "varer.id", "varer.type", "varer.rekkefolge", "varer.product.title",
        ],
        filters: { id: rad.id },
      })
      const dropp = data[0]
      if (!dropp.bonde) {
        throw new Error("Droppet har ingen bonde.")
      }
      const [kunde] = await h.sql<{ email: string }>(
        "select email from customer where has_account and deleted_at is null order by created_at limit 1"
      )
      const sprak = "nb"
      const nokkel = "eksempel"
      const bonde = await lesBondetema(container, { handle: dropp.bonde.handle })
      const sti = droppsti(dropp.bonde.handle, dropp.handle)
      const butikk = butikkadresse(container)
      const varer = dropp.varer
        .flatMap((v) => (v?.product ? [{ id: v.id, navn: v.product.title, type: v.type as "sort" | "pakke", rekkefolge: v.rekkefolge }] : []))
        .sort((a, b) => Number(a.type === "sort") - Number(b.type === "sort") || a.rekkefolge - b.rekkefolge)
      const epost = brettepost({
        sprak,
        tema: bonde?.tema ?? KOLLEKTIVET,
        dropp: { navn: dropp.navn, frist_at: dropp.frist_at ? new Date(dropp.frist_at) : null },
        bonde: { merke: dropp.bonde.merke, navn: dropp.bonde.navn, sted: dropp.bonde.sted },
        medbonder: await lesMedbonderI(container, dropp.medbonder),
        // Pakken én gang, og sortene i hele enheter: to, tre, fire …
        linjer: varer.map((v, i) => ({ navn: v.navn, type: v.type, antall: v.type === "pakke" ? 1 : (dropp.enhet ?? 1) * (i + 1) })),
        blomster: await lesBlomster(container, { varer: varer.map((v) => v.id) }),
        kontakt: bonde?.kontakt ?? null,
        hent: `${butikk}${sti}?brett=${encodeURIComponent(nokkel)}`,
        slett: `${butikk}${sti}/brett/${encodeURIComponent(nokkel)}/slett`,
      })
      await sendEpost(container, "planlagt_brett.apnet", {
        til: [kunde.email],
        emne: epost.emne,
        html: epost.html,
        tekst: epost.tekst,
        ...fraBonden(sprak, dropp.bonde),
      })
    },
  },
]
