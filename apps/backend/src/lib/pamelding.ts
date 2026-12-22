import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { PAMELDING_MODULE } from "../modules/pamelding"
import type PameldingService from "../modules/pamelding/service"
import type { Telling } from "../modules/pamelding/service"
import { feil } from "./tekster"

// PÅMELDINGENE slik deltakeren og bonden ser dem, og gangene til en hendelse. Her leses det bare. Endringer gjøres
// i src/workflows/pamelding.

// GANGENE. Datoene er kalenderdager («YYYY-MM-DD») uten tidssone, regnet som i butikken
// (apps/storefront/src/modules/bk/bondeside/tid.ts og agenda.ts). Endres reglene der, må de endres her.
const middag = (dato: string) => new Date(`${dato}T12:00:00Z`)
const leggTilDager = (dato: string, dager: number) => {
  const d = middag(dato)
  d.setUTCDate(d.getUTCDate() + dager)
  return d.toISOString().slice(0, 10)
}
// Samme dag i måneden, så mange måneder senere. Den 31. blir siste dag i en kortere måned.
const leggTilManeder = (dato: string, maneder: number) => {
  const [aar, mnd, dag] = dato.split("-").map(Number)
  const siste = new Date(Date.UTC(aar, mnd - 1 + maneder + 1, 0)).getUTCDate()
  return new Date(Date.UTC(aar, mnd - 1 + maneder, Math.min(dag, siste), 12)).toISOString().slice(0, 10)
}

const OSLO = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Oslo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

// Dagen og klokka i Norge for et tidspunkt: { dato: "2026-12-21", minutter: 615 }.
export const iOslo = (tid: Date = new Date()) => {
  const d = Object.fromEntries(OSLO.formatToParts(tid).map((del) => [del.type, del.value]))
  return { dato: `${d.year}-${d.month}-${d.day}`, minutter: Number(d.hour) * 60 + Number(d.minute) }
}
export const dagenEtter = (dato: string) => leggTilDager(dato, 1)

export type Gjentagelse = { dato: string; gjentas: string; gjentas_til: string | null }

// Gang nummer n (0 er første), uten å se på siste gang.
const gangUtenSlutt = (h: Gjentagelse, n: number) =>
  h.gjentas === "uke" ? leggTilDager(h.dato, 7 * n) : leggTilManeder(h.dato, n)

// Gangene hendelsen er fra og med «fra» til og med «til». Uten siste gang gjentas den til «til».
export function ganger(h: Gjentagelse, fra: string, til: string): string[] {
  const slutt = h.gjentas !== "nei" && h.gjentas_til && h.gjentas_til < til ? h.gjentas_til : til
  if (h.gjentas === "nei") {
    return h.dato >= fra && h.dato <= slutt ? [h.dato] : []
  }
  const ut: string[] = []
  // Høyst fem år med uker. Etter det er «til» passert for lengst.
  for (let n = 0; n < 260; n++) {
    const dato = gangUtenSlutt(h, n)
    if (dato > slutt) {
      break
    }
    if (dato >= fra) {
      ut.push(dato)
    }
  }
  return ut
}

export const erGang = (h: Gjentagelse, dato: string) => ganger(h, dato, dato).length > 0

// Hvilken gang datoen er (0 er første), eller -1 når den ikke er en av gangene.
export function gangnummer(h: Gjentagelse, dato: string) {
  const til = ganger(h, h.dato, dato)
  return til.at(-1) === dato ? til.length - 1 : -1
}

// Datoen for gang nummer n, eller null når hendelsen ikke har så mange ganger.
export function gangMedNummer(h: Gjentagelse, n: number) {
  if (h.gjentas === "nei") {
    return n === 0 ? h.dato : null
  }
  const dato = gangUtenSlutt(h, n)
  return h.gjentas_til && dato > h.gjentas_til ? null : dato
}

// Om det fortsatt går an å melde seg på (eller av) denne gangen: dagen er ikke passert, og i dag har den ikke begynt.
export function erApen(dato: string, fra: string | null, na = iOslo()) {
  if (dato !== na.dato) {
    return dato > na.dato
  }
  if (!fra) {
    return true
  }
  const [timer, min] = fra.split(":").map(Number)
  return na.minutter < timer * 60 + min
}

export const pameldingService = (container: MedusaContainer) => container.resolve<PameldingService>(PAMELDING_MODULE)

// Plassene som er tatt per hendelse og gang. Brukt på bondens side (lib/bonde.ts) og i bondens redigering.
export const tellPameldte = (container: MedusaContainer, hendelse_ider: string[]): Promise<Telling> =>
  pameldingService(container).tellPlasser(hendelse_ider)

const HENDELSESFELT = [
  "id",
  "bonde_id",
  "type",
  "tittel",
  "dato",
  "fra",
  "til",
  "gjentas",
  "gjentas_til",
  "sted",
  "sted_tekst",
  "pris",
  "plasser",
  "pamelding",
]
const PAMELDINGSFELT = [
  "id",
  "hendelse_id",
  "bonde_id",
  "dato",
  "navn",
  "epost",
  "telefon",
  "antall",
  "melding",
  "status",
  "avmeldt_at",
  "avmeldt_av",
  "avmeldt_grunn",
  "nokkel",
  "sprak",
  "paminnelse_sendt_at",
  "kunde_id",
  "created_at",
]

export async function lesHendelse(container: MedusaContainer, filters: Record<string, unknown>) {
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "hendelse", fields: HENDELSESFELT, filters })
  return data[0] ?? null
}

export async function lesBondenTil(container: MedusaContainer, filters: Record<string, unknown>) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id", "handle", "merke", "navn", "sted", "epost", "sprak", "status", "adresse", "postnummer", "poststed"],
    filters,
  })
  return data[0] ?? null
}

export async function lesPameldingRader(container: MedusaContainer, filters: Record<string, unknown>) {
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "pamelding", fields: PAMELDINGSFELT, filters })
  return data
}

// Det deltakeren ser på /pamelding/<nokkel>: påmeldingen, hendelsen og bonden. Ikke e-posten til andre, ikke bondens
// e-post. Hendelsen kan være slettet av bonden. Da står påmeldingen alene, og den kan ikke meldes av.
export async function lesPameldingMedNokkel(container: MedusaContainer, nokkel: string) {
  const [p] = await lesPameldingRader(container, { nokkel })
  if (!p) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.pamelding.fantIkke")
  }
  const [hendelse, bonde] = await Promise.all([
    lesHendelse(container, { id: p.hendelse_id }),
    lesBondenTil(container, { id: p.bonde_id }),
  ])
  return {
    navn: p.navn,
    epost: p.epost,
    telefon: p.telefon,
    antall: p.antall,
    melding: p.melding,
    dato: p.dato,
    status: p.status,
    avmeldt_av: p.avmeldt_av,
    avmeldt_grunn: p.avmeldt_grunn,
    kan_avmelde: p.status === "pameldt" && !!hendelse && erApen(p.dato, hendelse.fra),
    hendelse: hendelse
      ? {
          id: hendelse.id,
          type: hendelse.type,
          tittel: hendelse.tittel,
          fra: hendelse.fra,
          til: hendelse.til,
          sted: hendelse.sted,
          sted_tekst: hendelse.sted_tekst,
          pris: hendelse.pris,
        }
      : null,
    bonde: bonde ? { handle: bonde.handle, merke: bonde.merke, navn: bonde.navn, sted: bonde.sted } : null,
  }
}

// Bondens liste (/admin/pameldinger): hendelsene med påmelding her, og de som har hatt påmeldinger, med gangene.
// En gang er med når noen har meldt seg på (også av), og den neste gangen er alltid med, så hun ser at den er tom.
// Kontaktopplysningene er med: hun trenger dem for å nå deltakerne (personvernet i docs/teknisk-plan.md gjelder
// følgere og varsler, ikke dem som har meldt seg på hos henne).
export async function lesPameldingerForBonde(container: MedusaContainer, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data: hendelser }, rader] = await Promise.all([
    query.graph({ entity: "hendelse", fields: HENDELSESFELT, filters: { bonde_id } }),
    lesPameldingRader(container, { bonde_id }),
  ])
  const na = iOslo()
  const omEttAar = leggTilDager(na.dato, 366)
  return hendelser
    .flatMap((h) => {
      const egne = rader.filter((r) => r.hendelse_id === h.id)
      if (h.pamelding !== "her" && !egne.length) {
        return []
      }
      const neste = h.pamelding === "her" ? ganger(h, na.dato, omEttAar)[0] : undefined
      const datoer = [...new Set([...egne.map((r) => r.dato), ...(neste ? [neste] : [])])].sort()
      return [
        {
          id: h.id,
          type: h.type,
          tittel: h.tittel,
          fra: h.fra,
          til: h.til,
          gjentas: h.gjentas,
          plasser: h.plasser,
          pamelding: h.pamelding,
          ganger: datoer.map((dato) => {
            const her = egne
              .filter((r) => r.dato === dato)
              .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
            return {
              dato,
              over: dato < na.dato,
              pameldte: her.filter((r) => r.status === "pameldt").reduce((sum, r) => sum + r.antall, 0),
              pameldinger: her.map((r) => ({
                id: r.id,
                navn: r.navn,
                epost: r.epost,
                telefon: r.telefon,
                antall: r.antall,
                melding: r.melding,
                status: r.status,
                avmeldt_av: r.avmeldt_av,
                avmeldt_grunn: r.avmeldt_grunn,
                created_at: r.created_at,
              })),
            }
          }),
        },
      ]
    })
    .sort((a, b) => {
      // Det som kommer, først etter dato. Det som er over, til slutt.
      const forste = (h: typeof a) => h.ganger.find((g) => !g.over)?.dato ?? `~${h.ganger.at(-1)?.dato ?? ""}`
      return forste(a).localeCompare(forste(b))
    })
}
