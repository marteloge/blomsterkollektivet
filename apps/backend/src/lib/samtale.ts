import { randomBytes } from "node:crypto"
import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { SAMTALE_MODULE } from "../modules/samtale"
import { MAKS_I_TIMEN, SAMTALETYPER, type Samtaletype } from "../modules/samtale/models/felles"
import type SamtaleService from "../modules/samtale/service"
import type { Meldingsrad, NySamtale, Samtalerad } from "../modules/samtale/service"
import { lesInnboks, stedMedNavn } from "./foresporsel"
import { lagGrense } from "./grense"
import { lesEnOrdre } from "./ordre"
import { lesHendelse, lesPameldingRader } from "./pamelding"
import { feil, type Nokkel, sprakFra, tekst } from "./tekster"
import { vurderingService } from "./vurdering"

// INNBOKSEN: samtalene slik bonden, kunden og Marte ser dem. Her leses det bare. Det som lagres, gjøres i
// src/workflows/samtale. Formen på svarene er kontrakten med butikken (Samtalerad, Samtale, Kontekst, Melding).
// Kunden ser aldri bondens private felt, og bonden ser kundens e-post bare der hun har den fra før (forespørselen).

export const samtaleService = (container: MedusaContainer): SamtaleService => container.resolve(SAMTALE_MODULE)

// Nøkkelen i lenken /samtale/<nokkel>: 32 tilfeldige byte, som ikke kan gjettes.
export const nySamtalenokkel = () => randomBytes(32).toString("base64url")

// Kunden kan sende høyst 30 meldinger i timen per samtale og avsender (src/lib/grense.ts: telleren ligger i minnet,
// Redis i drift). Samme teller for lenken og Min side, så de ikke gir dobbelt så mange.
export const kundegrense = lagGrense(MAKS_I_TIMEN, 60 * 60 * 1000)

export type Hvem = "bonde" | "kunde"

const UTDRAG = 140
const utdrag = (tekst: string) => (tekst.length > UTDRAG ? `${tekst.slice(0, UTDRAG - 1).trimEnd()}…` : tekst)
const iso = (tid: Date | string) => new Date(tid).toISOString()

type Siste = Pick<Meldingsrad, "fra" | "tekst" | "system_nokkel" | "system_verdier">
type Bondenavn = { navn: string; handle: string; bilde: string | null }

export const tilMelding = (m: Pick<Meldingsrad, "id" | "fra" | "tekst" | "system_nokkel" | "system_verdier" | "created_at">) => ({
  id: m.id,
  fra: m.fra,
  tekst: m.tekst,
  system_nokkel: m.system_nokkel,
  system_verdier: (m.system_verdier ?? null) as Record<string, string | number> | null,
  dato: iso(m.created_at),
})

// Raden i listen. For kunden står bondens navn der kundens navn står for bonden (og i bonde_navn), og «meldt» er
// bare det hun selv har meldt inn. Utdraget av en systemlinje er tomt: butikken oversetter nøkkelen.
function tilRad(s: Samtalerad, siste: Siste | undefined, hvem: Hvem, bonde?: Bondenavn) {
  return {
    id: s.id,
    type: s.type,
    emne: s.emne,
    kunde_navn: hvem === "bonde" ? s.kunde_navn : (bonde?.navn ?? ""),
    ...(hvem === "kunde" ? { bonde_navn: bonde?.navn ?? "" } : {}),
    // null bare for en tom samtale, som bare kan åpnes direkte.
    sist_melding_at: s.sist_melding_at ? iso(s.sist_melding_at) : null,
    ulest: hvem === "bonde" ? s.ulest_bonde : s.ulest_kunde,
    siste: siste
      ? {
          fra: siste.fra,
          utdrag: siste.tekst ? utdrag(siste.tekst) : "",
          system_nokkel: siste.system_nokkel,
          system_verdier: (siste.system_verdier ?? null) as Record<string, string | number> | null,
        }
      : null,
    status: s.status,
    lukket_av: s.lukket_av,
    meldt: !!s.meldt_at && s.meldt_av === hvem,
  }
}

async function lesBonder(container: MedusaContainer, ider: string[]) {
  if (!ider.length) {
    return new Map<string, Bondenavn>()
  }
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "bonde", fields: ["id", "merke", "handle", "bilde"], filters: { id: [...new Set(ider)] } })
  return new Map(data.map((b) => [b.id, { navn: b.merke, handle: b.handle, bilde: b.bilde ?? null }]))
}

// Bonden med det e-postene trenger: adressen hun har oppgitt, ellers kontoene hennes.
export async function lesBondeTilSamtale(container: MedusaContainer, bonde_id: string) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id", "merke", "handle", "sprak", "epost", "customers.email"],
    filters: { id: bonde_id },
  })
  const b = data[0]
  if (!b) {
    return null
  }
  const kontoer = (b.customers ?? []).flatMap((k) => (k?.email ? [k.email] : []))
  return { id: b.id, merke: b.merke, handle: b.handle, sprak: b.sprak, eposter: b.epost ? [b.epost] : kontoer }
}

const LISTE = 50
// Søket brukes i ILIKE. % og _ i det hun skriver, er vanlige tegn.
const sok = (q: string) => `%${q.replace(/[\\%_]/g, (t) => `\\${t}`)}%`

// ULEST er alltid hvor mange samtaler som har uleste meldinger, i listene, menyene og oversikten. Tomme samtaler
// (sist_melding_at null) er ikke med noe sted før noen har skrevet.
const synlig = { sist_melding_at: { $ne: null } }

// BONDENS INNBOKS: nyeste aktivitet først, 50 om gangen.
export async function lesSamtalerForBonde(
  container: MedusaContainer,
  bonde_id: string,
  valg: { type?: string; ulest?: boolean; q?: string; offset?: number }
) {
  const service = samtaleService(container)
  const filters: Record<string, unknown> = { bonde_id, ...synlig }
  if (valg.type) {
    filters.type = valg.type
  }
  if (valg.ulest) {
    filters.ulest_bonde = { $gt: 0 }
  }
  if (valg.q?.trim()) {
    const m = sok(valg.q.trim())
    filters.$or = [{ emne: { $ilike: m } }, { kunde_navn: { $ilike: m } }]
  }
  const [[rader, antall], [, ulest]] = await Promise.all([
    service.listAndCountSamtales(filters, { order: { sist_melding_at: "DESC" }, skip: valg.offset ?? 0, take: LISTE }),
    service.listAndCountSamtales({ bonde_id, ...synlig, ulest_bonde: { $gt: 0 } }, { take: 1, select: ["id"] }),
  ])
  const siste = await service.lesSiste(rader.map((s) => s.id))
  return { samtaler: rader.map((s) => tilRad(s, siste.get(s.id), "bonde")), antall, ulest }
}

// TIL OVERSIKTEN (src/lib/oversikt.ts): hvor mange samtaler som har uleste meldinger, og de fire siste samtalene,
// uten kundens navn.
export async function lesInnboksTilOversikt(container: MedusaContainer, bonde_id: string) {
  const service = samtaleService(container)
  const [[, uleste], siste] = await Promise.all([
    service.listAndCountSamtales({ bonde_id, ...synlig, ulest_bonde: { $gt: 0 } }, { take: 1, select: ["id"] }),
    service.listSamtales({ bonde_id, ...synlig }, { order: { sist_melding_at: "DESC" }, take: 4 }),
  ])
  const meldinger = await service.lesSiste(siste.map((s) => s.id))
  return {
    uleste_samtaler: uleste,
    innboks: siste.map((s) => {
      const m = meldinger.get(s.id)
      return {
        id: s.id,
        type: s.type,
        emne: s.emne,
        utdrag: m?.tekst ? utdrag(m.tekst) : "",
        sist_melding_at: iso(s.sist_melding_at!),
        ulest: s.ulest_bonde,
      }
    }),
  }
}

// KUNDENS MELDINGER på Min side: bare samtalene som ble laget mens hun var innlogget.
export async function lesSamtalerForKunde(container: MedusaContainer, customer_id: string) {
  const service = samtaleService(container)
  const rader = await service.listSamtales(
    { kunde_customer_id: customer_id, ...synlig },
    { order: { sist_melding_at: "DESC" } }
  )
  const [siste, bonder] = await Promise.all([
    service.lesSiste(rader.map((s) => s.id)),
    lesBonder(container, rader.map((s) => s.bonde_id)),
  ])
  return {
    samtaler: rader.map((s) => tilRad(s, siste.get(s.id), "kunde", bonder.get(s.bonde_id))),
    ulest: rader.filter((s) => s.ulest_kunde > 0).length,
  }
}

const fantIkke = () => feil(MedusaError.Types.NOT_FOUND, "feil.samtale.fantIkke")

// Samtalen bare hvis den hører til den som spør. Ellers «fant ikke», ikke «ingen tilgang», så ingen får vite om
// den finnes.
export async function finnForBonde(container: MedusaContainer, bonde_id: string, id: string) {
  const [s] = await samtaleService(container).listSamtales({ id, bonde_id }, { take: 1 })
  if (!s) {
    throw fantIkke()
  }
  return s
}

export async function finnForKunde(container: MedusaContainer, customer_id: string, id: string) {
  const [s] = await samtaleService(container).listSamtales({ id, kunde_customer_id: customer_id }, { take: 1 })
  if (!s) {
    throw fantIkke()
  }
  return s
}

export async function finnMedNokkel(container: MedusaContainer, nokkel: string) {
  const [s] = nokkel ? await samtaleService(container).listSamtales({ nokkel }, { take: 1 }) : []
  if (!s) {
    throw fantIkke()
  }
  return s
}

export async function finnMeldt(container: MedusaContainer, id: string) {
  const [s] = await samtaleService(container).listSamtales({ id, meldt_at: { $ne: null } }, { take: 1 })
  if (!s) {
    throw fantIkke()
  }
  return s
}

// KONTEKSTEN ved siden av samtalen. Adresse og telefon bare til bonden. Finnes tingen ikke lenger (en ordre eldre
// enn 13 måneder, en slettet hendelse), er konteksten null.
export async function lesKontekst(container: MedusaContainer, s: Samtalerad, hvem: Hvem, locale?: string) {
  const id = s.kontekst_id
  switch (s.type) {
    case "ordre": {
      if (!id) {
        return null
      }
      const funnet = await lesEnOrdre(container, s.bonde_id, id).catch(() => null)
      if (!funnet) {
        return null
      }
      const o = funnet.ordre
      return {
        type: "ordre" as const,
        id: o.id,
        nummer: o.nummer,
        dato: o.dato,
        status: o.status,
        dropp: { handle: funnet.dropp.handle, navn: funnet.dropp.navn },
        linjer: o.linjer.map((l) => ({ navn: l.navn, antall: l.antall })),
        sum: o.sum,
        sporingsnummer: o.sporingsnummer,
        ...(hvem === "bonde"
          ? {
              adresse: [o.navn, o.adresse, `${o.postnummer} ${o.poststed}`.trim()].filter(Boolean).join(", "),
              telefon: o.telefon,
            }
          : {}),
      }
    }
    case "foresporsel": {
      const [rad] = id ? await lesInnboks(container, s.bonde_id, locale, id) : []
      if (!rad) {
        return null
      }
      if (hvem === "bonde") {
        return { type: "foresporsel" as const, ...rad }
      }
      // Kunden ser bare det hun selv skrev: ikke kontaktopplysningene, id-en til mottakeren eller tidene hos oss.
      return {
        type: "foresporsel" as const,
        anledning: rad.anledning,
        dato: rad.dato,
        fleksibel: rad.fleksibel,
        sted: rad.sted,
        levering: rad.levering,
        produkter: rad.produkter,
        farger: rad.farger,
        blomster: rad.blomster,
        budsjett: rad.budsjett,
        tekst: rad.tekst,
        usproytet: rad.usproytet,
        navn: rad.navn,
      }
    }
    case "pamelding": {
      const [p] = id ? await lesPameldingRader(container, { id }) : []
      const hendelse = p ? await lesHendelse(container, { id: p.hendelse_id }) : null
      return p
        ? {
            type: "pamelding" as const,
            hendelse: {
              tittel: hendelse?.tittel ?? "",
              dato: p.dato,
              fra: hendelse?.fra ?? null,
              til: hendelse?.til ?? null,
            },
            plasser: p.antall,
            status: p.status,
          }
        : null
    }
    case "kontakt":
      return { type: "kontakt" as const, telefon: hvem === "bonde" ? s.kunde_telefon : null }
    case "vurdering": {
      const [v] = id ? await vurderingService(container).listVurderings({ id }, { take: 1 }) : []
      return v ? { type: "vurdering" as const, stjerner: v.stjerner, gjelder: v.gjelder_navn, tekst: v.tekst_privat } : null
    }
    default:
      return null
  }
}

// HELE SAMTALEN: raden, bonden, konteksten og alle meldingene, eldste først.
export async function lesSamtale(
  container: MedusaContainer,
  s: Samtalerad,
  hvem: Hvem,
  { locale, kontekst = true }: { locale?: string; kontekst?: boolean } = {}
) {
  const service = samtaleService(container)
  const [meldinger, bonder, k] = await Promise.all([
    service.listMeldings({ samtale_id: s.id }, { order: { created_at: "ASC" } }),
    lesBonder(container, [s.bonde_id]),
    kontekst ? lesKontekst(container, s, hvem, locale) : Promise.resolve(null),
  ])
  const bonde = bonder.get(s.bonde_id) ?? { navn: "", handle: "", bilde: null }
  const siste = meldinger[meldinger.length - 1]
  return {
    ...tilRad(s, siste, hvem, bonde),
    bonde,
    kontekst: k,
    meldinger: meldinger.map(tilMelding),
  }
}

// MARTE I MEDUSA-ADMIN ser bare samtalene som er meldt inn, med hvem som meldte og grunnen.
export async function lesMeldteSamtaler(container: MedusaContainer) {
  const service = samtaleService(container)
  const rader = await service.listSamtales({ meldt_at: { $ne: null } }, { order: { meldt_at: "DESC" } })
  const [siste, bonder] = await Promise.all([
    service.lesSiste(rader.map((s) => s.id)),
    lesBonder(container, rader.map((s) => s.bonde_id)),
  ])
  return rader.map((s) => tilAdminrad(s, siste.get(s.id), bonder.get(s.bonde_id)))
}

function tilAdminrad(s: Samtalerad, siste: Siste | undefined, bonde: Bondenavn | undefined) {
  return {
    ...tilRad(s, siste, "bonde"),
    meldt: true,
    meldt_at: s.meldt_at ? iso(s.meldt_at) : null,
    meldt_av: s.meldt_av,
    meldt_grunn: s.meldt_grunn,
    bonde: bonde ?? { navn: "", handle: "", bilde: null },
  }
}

export async function lesMeldtSamtale(container: MedusaContainer, id: string) {
  const s = await finnMeldt(container, id)
  const hele = await lesSamtale(container, s, "bonde", { kontekst: false })
  return { ...hele, ...tilAdminrad(s, undefined, hele.bonde), siste: hele.siste }
}

// GRUNNLAGET FOR EN NY SAMTALE om en ting som finnes fra før: hvem bonden og kunden er, og emnet. Tilgangen sjekkes
// i arbeidsflyten (src/workflows/samtale/start.ts), ikke her.
export type Grunnlag = Omit<NySamtale, "nokkel">

// Ordren: kunden er kontoen bare når ordren ble lagt inn av en ekte konto. En gjest har også en kunde i Medusa, men
// ingen kan logge inn som den, og den skal ikke gi tilgang.
export async function ordregrunnlag(container: MedusaContainer, order_id: string) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "order",
    fields: [
      "id", "display_id", "email", "customer_id", "metadata", "customer.has_account",
      "shipping_address.first_name", "shipping_address.last_name", "dropp.navn", "dropp.bonde.id",
    ],
    filters: { id: order_id },
  })
  const o = data[0] as
    | (Record<string, unknown> & {
        id: string
        email?: string | null
        customer_id?: string | null
        customer?: { has_account?: boolean } | null
        shipping_address?: { first_name?: string | null; last_name?: string | null } | null
        dropp?: { navn?: string; bonde?: { id: string } | null } | null
      })
    | undefined
  if (!o?.dropp?.bonde?.id) {
    return null
  }
  const metadata = (o.metadata ?? {}) as Record<string, unknown>
  const navn = [o.shipping_address?.first_name, o.shipping_address?.last_name].filter(Boolean).join(" ")
  const grunnlag: Grunnlag = {
    bonde_id: o.dropp.bonde.id,
    type: "ordre",
    kontekst_id: o.id,
    emne: `#${o.display_id} · ${o.dropp.navn ?? ""}`.trim(),
    kunde_customer_id: o.customer_id && o.customer?.has_account ? o.customer_id : null,
    kunde_epost: o.email ?? "",
    kunde_navn: navn || (o.email ?? ""),
    kunde_sprak: sprakFra(metadata.sprak),
    kunde_telefon: null,
  }
  return { grunnlag, customer_id: o.customer_id ?? null, nokkel: metadata.kvittering_nokkel }
}

// Forespørselen: én samtale per mottaker. Emnet er anledningen og stedet, på kundens språk.
export async function foresporselgrunnlag(container: MedusaContainer, mottaker_id: string): Promise<Grunnlag | null> {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "foresporsel_mottaker",
    fields: [
      "id", "bonde_id", "foresporsel.anledning", "foresporsel.sted", "foresporsel.sted_navn", "foresporsel.navn",
      "foresporsel.epost", "foresporsel.sprak", "foresporsel.telefon",
    ],
    filters: { id: mottaker_id },
  })
  const m = data[0]
  if (!m) {
    return null
  }
  const f = m.foresporsel
  return {
    bonde_id: m.bonde_id,
    type: "foresporsel",
    kontekst_id: m.id,
    emne: `${tekst(f.sprak, `foresporsel.anledning.${f.anledning}` as Nokkel)} · ${stedMedNavn(f.sted, f.sted_navn)}`,
    kunde_customer_id: null,
    kunde_epost: f.epost,
    kunde_navn: f.navn,
    kunde_sprak: sprakFra(f.sprak),
    kunde_telefon: f.telefon,
  }
}

// Påmeldingen: emnet er tittelen på hendelsen. Datoen står i konteksten, der butikken formaterer den.
export async function pameldingsgrunnlag(
  container: MedusaContainer,
  filters: { id: string } | { nokkel: string }
): Promise<Grunnlag | null> {
  const [p] = await lesPameldingRader(container, filters)
  if (!p) {
    return null
  }
  const hendelse = await lesHendelse(container, { id: p.hendelse_id })
  return {
    bonde_id: p.bonde_id,
    type: "pamelding",
    kontekst_id: p.id,
    emne: hendelse?.tittel ?? "",
    kunde_customer_id: p.kunde_id ?? null,
    kunde_epost: p.epost,
    kunde_navn: p.navn,
    kunde_sprak: sprakFra(p.sprak),
    kunde_telefon: p.telefon,
  }
}

export const erType = (type: string): type is Samtaletype => (SAMTALETYPER as readonly string[]).includes(type)
