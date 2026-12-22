import "server-only"
import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getLocale } from "next-intl/server"
import type { Kartbonde } from "./kart-typer"
import type { Droppkort, Fargegruppe } from "./typer"

// Det forsiden (/) leser fra Medusa i tillegg til det som står i api.ts. Bare på serveren.

// En bonde som dyrker sorten. dropp er droppet hos henne som er nærmest å kunne bestilles, eller null når sorten
// bare står under «Det som vokser her» på siden hennes.
export type Dyrker = {
  handle: string
  merke: string
  navn: string
  sted: string
  bilde: string | null
  bilde_fokus: string | null
  bilde_zoom: number | null
  dropp: { handle: string; navn: string; status: "planlagt" | "kommer" | "apent" } | null
}

// GET /store/plantebibliotek/dyrkere: en sort i plantebiblioteket, med bøndene som dyrker den.
export type Dyrkersort = {
  handle: string
  fullt_navn: string
  farge: string | null
  fargegrupper: Fargegruppe[]
  portrett: string | null
  slekt: { handle: string; navn: string }
  bonder: Dyrker[]
}

// Forsiden skal vises selv om listen ikke kan hentes. Da står kapitlet med sin tomme tilstand, som når biblioteket
// er tomt.
export const hentDyrkere = async () => {
  try {
    const { sorter } = await sdk.client.fetch<{ sorter: Dyrkersort[] }>("/store/plantebibliotek/dyrkere", {
      headers: { "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] },
      cache: "no-store",
    })
    return sorter
  } catch {
    return []
  }
}

// Bøndene på forsiden: høyst tre, de med åpent dropp og bilde først. Et bilde teller mest, for flisen uten bilde har
// bare en tegning. Ellers står de som i listen fra Medusa, sortert på merket.
export const utvalgteBonder = (bonder: Kartbonde[]) =>
  bonder
    .map((bonde, i) => ({ bonde, i, poeng: (bonde.bilde ? 2 : 0) + (bonde.dropp ? 1 : 0) }))
    .sort((a, b) => b.poeng - a.poeng || a.i - b.i)
    .slice(0, 3)
    .map(({ bonde }) => bonde)

// Droppene på forsiden: høyst tre, de åpne først. Ellers i rekkefølgen fra Medusa (nærmeste frist eller åpning).
export const utvalgteDropp = (dropp: Droppkort[]) =>
  [...dropp.filter((d) => d.status === "apent"), ...dropp.filter((d) => d.status !== "apent")].slice(0, 3)
