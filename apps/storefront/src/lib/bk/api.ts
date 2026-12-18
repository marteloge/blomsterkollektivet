import "server-only"
import { sdk } from "@lib/config"
import { FetchError } from "@medusajs/js-sdk"
import { Dropp, Droppkort, Sokesvar, Sortoppslag } from "./typer"

// Leser fra Blomsterkollektivets egne ruter i Medusa. Bare på serveren.
// Ingenting mellomlagres: lager og frister skal være ferske.

const hent = <T>(sti: string, query?: Record<string, string | number | undefined>) =>
  sdk.client.fetch<T>(sti, { query, cache: "no-store" })

// Gir null når Medusa svarer at det ikke finnes. Andre feil kastes videre.
const hentEllerNull = async <T>(sti: string) => {
  try {
    return await hent<T>(sti)
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

export const hentDroppliste = async () => (await hent<{ dropp: Droppkort[] }>("/store/dropp")).dropp

export const hentDropp = async (handle: string) =>
  (await hentEllerNull<{ dropp: Dropp }>(`/store/dropp/${encodeURIComponent(handle)}`))?.dropp ?? null

export type Sok = {
  q?: string
  farge?: string
  levetid?: string
  bruk?: string
  serie?: string
  art?: string
  limit?: number
  offset?: number
}

export const sokSorter = (sok: Sok) => hent<Sokesvar>("/store/plantebibliotek/sorter", sok)

export const hentSort = async (art: string, sort: string) =>
  (
    await hentEllerNull<{ sort: Sortoppslag }>(
      `/store/plantebibliotek/arter/${encodeURIComponent(art)}/${encodeURIComponent(sort)}`
    )
  )?.sort ?? null
