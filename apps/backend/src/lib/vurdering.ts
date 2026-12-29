import { createHmac, timingSafeEqual } from "node:crypto"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { VURDERING_MODULE } from "../modules/vurdering"
import type VurderingService from "../modules/vurdering/service"
import type { Invitasjonsrad, Vurderingsrad } from "../modules/vurdering/service"
import { osloTid } from "./folging"
import { hentestedIdForOrdre } from "./hentested"

// VURDERINGENE slik kunden, bonden, siden og administrator ser dem, og lenkene i e-postene (docs/vurderinger.md).
// Her leses det bare. Endringer gjøres i src/workflows/vurdering.

export const vurderingService = (container: MedusaContainer) => container.resolve<VurderingService>(VURDERING_MODULE)

// FRISTENE.
// Spørsmålet om pakken går fem dager etter at ordren er sendt. Vi vet ikke når pakken kom fram (ingen sporing).
// En pakke med plugger er normalt fram etter én til tre virkedager, og fem dager gir også en helg, så hun har hatt
// pluggene i noen dager når e-posten kommer. Skissen sier tre dager etter at pakken kom: det er det samme, regnet
// fra sendingen. Når sporingen finnes, kan dagen regnes fra leveringen i stedet.
export const PAKKE_DAGER = 5
// En bestilling som hentes, er «sendt» når den er klar til henting, og kunden har fem dager på seg til å hente.
// Spørsmålet om pakken går da en uke senere: tolv dager etter «Klar til henting», sju dager etter at vinduet er ute.
export const HENTING_EKSTRA_DAGER = 7
// Klokka e-postene går, norsk tid.
export const SENDES_KLOKKA = 10
// Lenken kan brukes til å skrive en vurdering i 60 dager etter at e-posten gikk. Etter det er kjøpet for gammelt.
export const LENKE_DAGER = 60
// Det hun har sendt, kan hun endre i 14 dager (docs/vurderinger.md, regel 8).
export const ENDRE_DAGER = 14
// Spørsmålet om blomstringen tidligst fire uker etter spørsmålet om pakken, så de ikke kommer tett.
const MELLOM_RUNDENE = 28
// Pluggene trenger minst seks uker i jorda før de blomstrer.
const VEKST_DAGER = 42
// Når sorten begynner å blomstre, venter vi tre uker, så det er noe å se.
const ETTER_BLOMSTRING = 21
// Uten blomstringstid på noen av artene: tolv uker etter sendingen.
const UTEN_BLOMSTRING = 84
// Tilbakemeldingene bare bonden ser, slettes etter to år.
export const RYDD_DAGER = 730
// Bildene hun kan laste opp med én lenke: seks per kort, og nok til en blomstring med mange sorter.
export const BILDER_PER_KORT = 6
export const BILDER_PER_LENKE = 40

export const plussDager = (dato: string, dager: number) => {
  const [aar, maned, dag] = dato.split("-").map(Number)
  return new Date(Date.UTC(aar, maned - 1, dag + dager)).toISOString().slice(0, 10)
}

// Dagen spørsmålet om blomstringen går: den første sorten som blomstrer etter at pluggene har vokst i seks uker,
// tre uker inn i blomstringen. Blomstrer sorten alt når pluggene er klare, teller den fra da. Ellers er det neste
// gang blomstringen begynner, som kan være neste år (et dropp sendt i august blomstrer neste sommer).
export function blomstringsdag(sendt: string, blomstring: { fra: number | null; til: number | null }[]) {
  const klar = plussDager(sendt, VEKST_DAGER)
  const aar = Number(klar.slice(0, 4))
  const maned = Number(klar.slice(5, 7))
  const kandidater = blomstring.flatMap(({ fra, til }) => {
    if (!fra || fra < 1 || fra > 12) {
      return []
    }
    const slutt = til && til >= 1 && til <= 12 ? til : fra
    const iGang = fra <= slutt ? maned >= fra && maned <= slutt : maned >= fra || maned <= slutt
    if (iGang) {
      return [plussDager(klar, ETTER_BLOMSTRING)]
    }
    const start = `${fra > maned ? aar : aar + 1}-${String(fra).padStart(2, "0")}-01`
    return [plussDager(start, ETTER_BLOMSTRING)]
  })
  const dag = kandidater.sort()[0] ?? plussDager(sendt, UTEN_BLOMSTRING)
  const minst = plussDager(sendt, PAKKE_DAGER + MELLOM_RUNDENE)
  return dag < minst ? minst : dag
}

export const sendesKlokka = (dato: string) => osloTid(dato, SENDES_KLOKKA)

// LENKEN: id-en til invitasjonen og en signatur av id-en, kjøpet og runden, med serverens hemmelighet. Den gjelder
// bare dette kjøpet og denne runden. En lenke som er endret eller laget av noen andre, finnes ikke (404).
function serverhemmelighet(container: MedusaContainer) {
  const { http } = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE).projectConfig
  const jwt =
    typeof http.jwtSecret === "object" && http.jwtSecret && "key" in http.jwtSecret ? http.jwtSecret.key : http.jwtSecret
  return `${http.cookieSecret || jwt || "supersecret"}:vurdering`
}

const signatur = (container: MedusaContainer, inv: Pick<Invitasjonsrad, "id" | "kilde_id" | "runde">) =>
  createHmac("sha256", serverhemmelighet(container))
    .update(`${inv.id}.${inv.kilde_id}.${inv.runde}`)
    .digest("base64url")
    .slice(0, 32)

export const lagLenke = (container: MedusaContainer, inv: Pick<Invitasjonsrad, "id" | "kilde_id" | "runde">) =>
  `${inv.id}.${signatur(container, inv)}`

// Invitasjonen lenken gjelder, eller null. Den finnes ikke før e-posten er sendt.
export async function finnInvitasjon(container: MedusaContainer, lenke: string) {
  const [id, sig] = lenke.split(".")
  if (!id || !sig || !/^vinv_[A-Za-z0-9]+$/.test(id)) {
    return null
  }
  const [inv] = await vurderingService(container).listVurderingInvitasjons({ id })
  if (!inv || !inv.sendt_at) {
    return null
  }
  const ventet = Buffer.from(signatur(container, inv))
  const fatt = Buffer.from(sig)
  return ventet.length === fatt.length && timingSafeEqual(ventet, fatt) ? inv : null
}

// Hva lenken kan brukes til nå. «ny»: hun kan skrive. «endre»: hun har sendt og kan endre til fristen. «lest»: hun
// har sendt, og fristen er ute. «utlopt»: hun svarte aldri, og lenken er for gammel.
export function lenkestatus(inv: Invitasjonsrad, na = new Date()) {
  if (inv.svart_at) {
    const frist = new Date(new Date(inv.svart_at).getTime() + ENDRE_DAGER * 86_400_000)
    return { status: frist > na ? ("endre" as const) : ("lest" as const), frist }
  }
  const frist = inv.utloper_at ? new Date(inv.utloper_at) : null
  return { status: !frist || frist > na ? ("ny" as const) : ("utlopt" as const), frist }
}

// SORTENE med navnet på språket kunden ba om, bildet og blomstringstiden til arten.
const SORTFELT = [
  "id", "handle", "fullt_navn",
  "art.navn", "art.latinsk_navn", "art.blomstring_fra", "art.blomstring_til", "art.slekt.handle", "art.slekt.navn",
  "bilder.url", "bilder.rolle", "bilder.status", "bilder.rekkefolge",
]

export type Sortinfo = {
  id: string
  navn: string
  portrett: string | null
  slekt: string | null
  handle: string
  blomstring_fra: number | null
  blomstring_til: number | null
}

export async function lesSorter(container: MedusaContainer, ider: string[], locale?: string): Promise<Sortinfo[]> {
  if (!ider.length) {
    return []
  }
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "plantesort", fields: SORTFELT, filters: { id: ider } }, { locale })
  return data.map((s) => {
    const portrett = (s.bilder ?? [])
      .filter((b) => b?.status === "godkjent" && b.rolle === "portrett")
      .sort((a, b) => a!.rekkefolge - b!.rekkefolge)[0]
    const art = s.art?.navn ?? s.art?.latinsk_navn ?? ""
    return {
      id: s.id,
      navn: art ? `${art} '${s.fullt_navn}'` : s.fullt_navn,
      portrett: portrett?.url ?? null,
      slekt: s.art?.slekt?.handle ?? null,
      handle: s.handle,
      blomstring_fra: s.art?.blomstring_fra ?? null,
      blomstring_til: s.art?.blomstring_til ?? null,
    }
  })
}

// KJØPET bak en invitasjon: en betalt ordre i et dropp, med sortene i den. En pakke teller med sortene i pakken.
// Null når ordren ikke finnes, ikke er fra et dropp, er kansellert eller ikke er betalt.
// Betalingsstatusene som betyr at ordren er betalt. Brukes også av varslene (src/lib/folging.ts).
export const BETALT = ["authorized", "partially_captured", "completed"]

export async function lesOrdreForVurdering(container: MedusaContainer, order_id: string) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "order",
    fields: [
      "id", "email", "customer_id", "status", "metadata", "created_at",
      "shipping_address.first_name", "shipping_address.city",
      "items.product_id",
      "payment_collections.status",
      "fulfillments.shipped_at", "shipping_methods.data",
      "dropp.id", "dropp.navn", "dropp.bonde.id",
      "dropp.varer.id", "dropp.varer.type", "dropp.varer.product.id", "dropp.varer.plantesort.id",
      "dropp.varer.innhold.vare.id",
    ],
    filters: { id: order_id },
  })
  const o = data[0]
  if (!o?.dropp?.bonde || !o.email || o.status === "canceled") {
    return null
  }
  const betalt = (o.payment_collections ?? []).some((pc) => !!pc && BETALT.includes(pc.status))
  if (!betalt) {
    return null
  }
  const varer = (o.dropp.varer ?? []).flatMap((v) => (v ? [v] : []))
  const sortAv = new Map(varer.map((v) => [v.id, v.plantesort?.id ?? null]))
  const sorter = new Set<string>()
  for (const item of o.items ?? []) {
    const vare = varer.find((v) => v.product?.id === item?.product_id)
    if (!vare) {
      continue
    }
    const ider = vare.type === "pakke" ? (vare.innhold ?? []).map((i) => sortAv.get(i?.vare?.id ?? "")) : [sortAv.get(vare.id)]
    for (const id of ider) {
      if (id) {
        sorter.add(id)
      }
    }
  }
  const sendt = (o.fulfillments ?? [])
    .flatMap((f) => (f?.shipped_at ? [new Date(f.shipped_at as unknown as string)] : []))
    .sort((a, b) => b.getTime() - a.getTime())[0]
  const metadata = (o.metadata ?? {}) as Record<string, unknown>
  return {
    id: o.id,
    epost: o.email,
    kunde_id: o.customer_id ?? null,
    bonde_id: o.dropp.bonde.id,
    dropp: o.dropp.navn ?? "",
    sprak: typeof metadata.sprak === "string" ? metadata.sprak : "nb",
    fornavn: o.shipping_address?.first_name?.trim().split(/\s+/)[0] || null,
    sted: o.shipping_address?.city?.trim() || null,
    sendt: sendt ?? null,
    // Kunden henter selv (src/lib/hentested.ts). Da spørres det om pakken senere, og uten «sendt».
    henting: !!hentestedIdForOrdre(o),
    sorter: [...sorter],
  }
}

export async function lesBondeTilVurdering(container: MedusaContainer, bonde_id: string) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id", "handle", "merke", "navn", "sted", "epost", "sprak", "bilde", "bilde_fokus", "bilde_zoom", "customers.email"],
    filters: { id: bonde_id },
  })
  const b = data[0]
  if (!b) {
    return null
  }
  return {
    id: b.id,
    handle: b.handle,
    merke: b.merke,
    navn: b.navn,
    sted: b.sted,
    sprak: b.sprak,
    bilde: b.bilde,
    bilde_fokus: b.bilde_fokus,
    bilde_zoom: b.bilde_zoom,
    // Kontoene som hører til bonden, som for de andre varslene til henne. Uten konto: e-posten på profilen.
    eposter: [
      ...new Set([...(b.customers ?? []).flatMap((k) => (k?.email ? [k.email] : [])), ...(b.epost ? [b.epost] : [])]),
    ],
  }
}
export type Vurderingsbonde = NonNullable<Awaited<ReturnType<typeof lesBondeTilVurdering>>>

// KORTENE i skjemaet for en invitasjon: bonden etter pakken, én per sort etter blomstringen. Sortene leses fra
// ordren hver gang, så skjemaet alltid viser det hun kjøpte.
export async function lesKortene(container: MedusaContainer, inv: Invitasjonsrad, locale?: string) {
  const ordre = inv.kilde_type === "ordre" ? await lesOrdreForVurdering(container, inv.kilde_id) : null
  const sorter = await lesSorter(container, ordre?.sorter ?? [], locale)
  const bonde = await lesBondeTilVurdering(container, inv.bonde_id)
  const kort =
    inv.runde === "pakke"
      ? [{ type: "bonde" as const, id: inv.bonde_id, navn: bonde?.merke ?? "" }]
      : inv.runde === "blomstring"
        ? sorter.map((s) => ({ type: "sort" as const, id: s.id, navn: s.navn }))
        : []
  return { bonde, sorter, kort }
}

export const visningsnavn = (fornavn: string, sted: string) => (sted ? `${fornavn}, ${sted}` : fornavn)

// SKJEMAET slik kunden ser det på /vurdering/<lenke>: bonden, kortene, det hun har sendt før, og fristen.
// E-posten hennes er ikke med: siden kan åpnes av alle som har lenken.
export async function lesSkjema(container: MedusaContainer, inv: Invitasjonsrad, locale?: string) {
  const { bonde, sorter, kort } = await lesKortene(container, inv, locale)
  const plass = new Map(kort.map((k, i) => [`${k.type}:${k.id}`, i]))
  const rader = (await vurderingService(container).listVurderings({ invitasjon_id: inv.id })).sort(
    (a, b) =>
      (plass.get(`${a.gjelder_type}:${a.gjelder_id}`) ?? 99) - (plass.get(`${b.gjelder_type}:${b.gjelder_id}`) ?? 99)
  )
  const svar = rader.length
    ? await vurderingService(container).listVurderingSvars({ vurdering_id: rader.map((r) => r.id), offentlig: true })
    : []
  const { status, frist } = lenkestatus(inv)
  const forste = rader[0]
  return {
    runde: inv.runde,
    status,
    frist,
    kildenavn: inv.kildenavn,
    kildemaned: inv.kildemaned,
    fornavn: forste ? forste.visningsnavn.split(", ")[0] : inv.fornavn ?? "",
    sted: forste ? forste.visningsnavn.split(", ").slice(1).join(", ") : inv.sted ?? "",
    bonde: bonde
      ? {
          handle: bonde.handle,
          merke: bonde.merke,
          navn: bonde.navn,
          sted: bonde.sted,
          bilde: bonde.bilde,
          bilde_fokus: bonde.bilde_fokus,
          bilde_zoom: bonde.bilde_zoom,
        }
      : null,
    kort: kort.map((k) => {
      const sort = sorter.find((s) => s.id === k.id)
      return {
        ...k,
        bilde: sort ? sort.portrett : bonde?.bilde ?? null,
        blomstring: sort ? { fra: sort.blomstring_fra, til: sort.blomstring_til } : null,
      }
    }),
    // «Kom de fint fram?» etter pakken, én rad per sort.
    sorter: inv.runde === "pakke" ? sorter.map((s) => ({ id: s.id, navn: s.navn, bilde: s.portrett })) : [],
    framkomst: (inv.framkomst ?? null) as unknown as Framkomst[] | null,
    sendt: rader.map((r) => ({
      gjelder_type: r.gjelder_type,
      gjelder_id: r.gjelder_id,
      stjerner: r.stjerner,
      syn: r.syn,
      aspekter: r.aspekter,
      tekst_offentlig: r.tekst_offentlig,
      tekst_privat: r.tekst_privat,
      bilder: r.bilder,
      status: r.status,
      fjernet_grunn: r.fjernet_grunn,
      svar: svar.find((s) => s.vurdering_id === r.id)?.tekst ?? null,
    })),
  }
}

export type Framkomst = { sort_id: string; navn: string; svar: "fin" | "medtatt" | "nei"; tekst: string | null }

// En omtale står på siden når hun har valgt det, og den ikke er fjernet. Meldte omtaler står til vi har sett på dem.
export const erOffentlig = (r: Pick<Vurderingsrad, "syn" | "status">) =>
  r.syn !== "bonde" && (r.status === "synlig" || r.status === "meldt")
export const harPrivat = (r: Pick<Vurderingsrad, "syn">) => r.syn !== "side"

type Snitt = { antall: number; snitt: number | null; fordeling: Record<string, number> }
const TOM_FORDELING = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 }

export async function lesSnitt(container: MedusaContainer, gjelder_type: "bonde" | "sort", gjelder_id: string): Promise<Snitt> {
  const [rad] = await vurderingService(container).listVurderingSnitts({ gjelder_type, gjelder_id })
  if (!rad || !rad.antall) {
    return { antall: 0, snitt: null, fordeling: { ...TOM_FORDELING } }
  }
  return {
    antall: rad.antall,
    snitt: Math.round((rad.sum / rad.antall) * 10) / 10,
    fordeling: rad.fordeling as unknown as Record<string, number>,
  }
}

// Navnene på det vurderingene gjelder, på språket som er bedt om. Sorter som er borte, beholder navnet de hadde.
async function navnOgBilder(container: MedusaContainer, rader: Vurderingsrad[], locale?: string) {
  const sorter = await lesSorter(
    container,
    [...new Set(rader.filter((r) => r.gjelder_type === "sort").map((r) => r.gjelder_id))],
    locale
  )
  return new Map(sorter.map((s) => [s.id, s]))
}

// OMTALENE på siden til bonden (/bonde/<handle>, widgeten og strukturerte data): de som står på siden, nyeste først,
// med svaret fra bonden. Snittet og antallet gjelder alle omtalene. Bare fornavn og sted, aldri e-post.
export const OMTALER_PA_SIDEN = 60

export async function lesOmtaler(container: MedusaContainer, bonde_id: string, locale?: string) {
  const service = vurderingService(container)
  const [snitt, rader] = await Promise.all([
    lesSnitt(container, "bonde", bonde_id),
    service.listVurderings(
      { bonde_id, status: ["synlig", "meldt"], syn: ["side", "begge"] },
      { order: { created_at: "DESC" }, take: OMTALER_PA_SIDEN }
    ),
  ])
  const [svar, sorter] = await Promise.all([
    rader.length ? service.listVurderingSvars({ vurdering_id: rader.map((r) => r.id), offentlig: true }) : [],
    navnOgBilder(container, rader, locale),
  ])
  const telling = snitt.antall ? await service.tellOmtaler(bonde_id) : { sort: 0, bonde: 0, kurs: 0, hendelse: 0 }
  return {
    ...snitt,
    telling,
    omtaler: rader.map((r) => {
      const sort = r.gjelder_type === "sort" ? sorter.get(r.gjelder_id) : undefined
      const s = svar.find((x) => x.vurdering_id === r.id)
      return {
        id: r.id,
        gjelder_type: r.gjelder_type,
        gjelder_navn: sort?.navn ?? r.gjelder_navn,
        sort: sort ? { portrett: sort.portrett, slekt: sort.slekt, handle: sort.handle } : null,
        aspekter: r.aspekter,
        stjerner: r.stjerner,
        tekst: r.tekst_offentlig,
        bilder: r.bilder,
        navn: r.visningsnavn,
        kilde: { type: r.kilde_type, navn: r.kildenavn, maned: r.kildemaned },
        dato: r.created_at,
        svar: s ? { tekst: s.tekst, endret: !!s.endret_at } : null,
      }
    }),
  }
}
export type Omtaler = Awaited<ReturnType<typeof lesOmtaler>>

// INNBOKSEN til bonden (/admin/vurderinger og API-et): alt kundene har sagt, nyeste først. En vurdering med «Begge»
// er to ting i innboksen: omtalen og tilbakemeldingen. «Kom de fint fram?» står ved tilbakemeldingen om bonden.
// Ingen e-post til kunden: svar på en tilbakemelding går gjennom oss.
export async function lesInnboks(container: MedusaContainer, bonde_id: string, locale?: string) {
  const service = vurderingService(container)
  const rader = await service.listVurderings({ bonde_id }, { order: { created_at: "DESC" } })
  const ider = rader.map((r) => r.id)
  const [snitt, svar, meldinger, sorter, invitasjoner] = await Promise.all([
    lesSnitt(container, "bonde", bonde_id),
    ider.length ? service.listVurderingSvars({ vurdering_id: ider }, { order: { created_at: "ASC" } }) : [],
    ider.length ? service.listVurderingMeldings({ vurdering_id: ider }, { order: { created_at: "DESC" } }) : [],
    navnOgBilder(container, rader, locale),
    rader.length
      ? service.listVurderingInvitasjons({ id: [...new Set(rader.map((r) => r.invitasjon_id))] })
      : ([] as Invitasjonsrad[]),
  ])
  const vurderinger = rader.flatMap((r) => {
    const sort = r.gjelder_type === "sort" ? sorter.get(r.gjelder_id) : undefined
    const melding = meldinger.find((m) => m.vurdering_id === r.id)
    const inv = invitasjoner.find((i) => i.id === r.invitasjon_id)
    const framkomst =
      r.gjelder_type === "bonde" && Array.isArray(inv?.framkomst) ? (inv.framkomst as unknown as Framkomst[]) : []
    const felles = {
      vurdering_id: r.id,
      gjelder_type: r.gjelder_type,
      gjelder_navn: sort?.navn ?? r.gjelder_navn,
      sort: sort ? { portrett: sort.portrett } : null,
      aspekter: r.aspekter,
      stjerner: r.stjerner,
      navn: r.visningsnavn,
      kilde: { type: r.kilde_type, navn: r.kildenavn, maned: r.kildemaned },
      dato: r.created_at,
      endret: r.endret_at,
    }
    const offentlig =
      r.syn !== "bonde" && r.status !== "fjernet"
        ? [
            {
              ...felles,
              id: `${r.id}-omtale`,
              slag: "omtale" as const,
              tekst: r.tekst_offentlig,
              bilder: r.bilder,
              ny: false,
              koblet: r.syn === "begge" ? `${r.id}-privat` : null,
              svar: svar
                .filter((s) => s.vurdering_id === r.id && s.offentlig)
                .map((s) => ({ tekst: s.tekst, dato: s.created_at, endret: !!s.endret_at }))[0] ?? null,
              meldt: melding ? { dato: melding.created_at, status: melding.status, grunn: melding.grunn } : null,
              framkomst: [] as Framkomst[],
            },
          ]
        : []
    const privat =
      r.syn !== "side" || framkomst.length
        ? [
            {
              ...felles,
              id: `${r.id}-privat`,
              slag: "privat" as const,
              tekst: r.syn === "side" ? null : r.tekst_privat,
              // Bildene følger omtalen. Er den bare til bonden, er bildene det også.
              bilder: r.syn === "bonde" ? r.bilder : [],
              ny: !r.lest_at,
              koblet: offentlig.length ? `${r.id}-omtale` : null,
              svar: null,
              epostsvar: svar
                .filter((s) => s.vurdering_id === r.id && !s.offentlig && s.tekst)
                .map((s) => ({ tekst: s.tekst, dato: s.created_at })),
              meldt: null,
              framkomst,
            },
          ]
        : []
    return [...offentlig, ...privat]
  })
  return {
    ...snitt,
    nye: vurderinger.filter((v) => v.slag === "privat" && v.ny).length,
    vurderinger,
  }
}

// MELDTE OMTALER for administrator (Medusa admin, /app/vurderinger): omtalen, hva bonden skrev, og hvem.
export async function lesMeldte(container: MedusaContainer, alle: boolean) {
  const service = vurderingService(container)
  const meldinger = await service.listVurderingMeldings(alle ? {} : { status: "apen" }, {
    order: { created_at: "DESC" },
    take: 200,
  })
  if (!meldinger.length) {
    return []
  }
  const rader = await service.listVurderings({ id: [...new Set(meldinger.map((m) => m.vurdering_id))] }, { withDeleted: true })
  const bonder = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id", "handle", "merke"],
    filters: { id: [...new Set(meldinger.map((m) => m.bonde_id))] },
  })
  return meldinger.map((m) => {
    const r = rader.find((x) => x.id === m.vurdering_id)
    const b = bonder.data.find((x) => x.id === m.bonde_id)
    return {
      id: m.id,
      grunn: m.grunn,
      tekst: m.tekst,
      status: m.status,
      dato: m.created_at,
      behandlet_at: m.behandlet_at,
      behandlet_grunn: m.behandlet_grunn,
      bonde: b ? { handle: b.handle, merke: b.merke } : null,
      vurdering: r
        ? {
            id: r.id,
            gjelder_type: r.gjelder_type,
            gjelder_navn: r.gjelder_navn,
            stjerner: r.stjerner,
            tekst: r.tekst_offentlig,
            bilder: r.bilder,
            navn: r.visningsnavn,
            kildenavn: r.kildenavn,
            status: r.status,
            fjernet_grunn: r.fjernet_grunn,
            dato: r.created_at,
          }
        : null,
    }
  })
}
