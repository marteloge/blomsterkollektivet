import type { SearchTypes } from "@medusajs/framework/types"
import { defineSearchIndex, graphConsume, graphSeed, search } from "@medusajs/framework/utils"

// SØK I PLANTEBIBLIOTEKET. Ett dokument per godkjent sort, med det man søker og filtrerer på samlet:
// sortens egne navn, serien, artens latinske og norske navn, farge, levetid og bruk.
// Sorter som ikke er godkjent, eller som hører til en art som ikke er det, holdes utenfor indeksen.

const felter = search.define({
  id: search.keyword().filterable().retrievable(),
  handle: search.keyword().retrievable(),
  art_handle: search.keyword().filterable().retrievable(),
  fullt_navn: search.text().searchable({ weight: 3 }).sortable().retrievable(),
  navn: search.text().searchable({ weight: 3 }).retrievable(),
  serie: search.keyword().searchable({ weight: 2 }).filterable().facetable().retrievable(),
  art_latinsk: search.text().searchable({ weight: 2 }).retrievable(),
  art_norsk: search.text().searchable({ weight: 2 }).retrievable(),
  // Andre navn på sorten og på arten, samlet.
  andre_navn: search.keyword().array().searchable({ weight: 2 }),
  // Det latinske slektsnavnet, «Scabiosa», og navnet slekten har på siden sin, «Skabiosa».
  slekt: search.keyword().searchable().filterable().facetable(),
  slekt_navn: search.text().searchable({ weight: 2 }).retrievable(),
  farge: search.text().searchable().retrievable(),
  fargegrupper: search.keyword().array().searchable().filterable().facetable().retrievable(),
  levetid: search.keyword().filterable().facetable().retrievable(),
  bruk: search.keyword().array().filterable().facetable().retrievable(),
  egenskaper: search.keyword().array().searchable().filterable().facetable(),
  portrett: search.keyword().retrievable(),
})

type Dokument = SearchTypes.InferSearchDocumentType<typeof felter>

type Rad = {
  id: string
  handle: string
  navn: string
  fullt_navn: string
  andre_navn: string[] | null
  farge: string | null
  fargegrupper: string[] | null
  egenskaper: string[] | null
  status: string
  art: {
    handle: string
    latinsk_navn: string
    norsk_navn: string | null
    andre_navn: string[] | null
    slekt: { navn: string; latinsk_navn: string; andre_navn: string[] | null }
    levetid: string
    bruk: string[] | null
    status: string
  } | null
  serie: { navn: string } | null
  bilder: ({ url: string; rolle: string; status: string; rekkefolge: number } | null)[] | null
}

function tilDokument(rad: Rad): Dokument | null {
  if (rad.status !== "godkjent" || rad.art?.status !== "godkjent") {
    return null
  }
  const portrett = (rad.bilder ?? [])
    .filter((bilde) => bilde?.rolle === "portrett" && bilde.status === "godkjent")
    .sort((a, b) => a!.rekkefolge - b!.rekkefolge)[0]

  return {
    id: rad.id,
    handle: rad.handle,
    art_handle: rad.art.handle,
    fullt_navn: rad.fullt_navn,
    navn: rad.navn,
    serie: rad.serie?.navn ?? null,
    art_latinsk: rad.art.latinsk_navn,
    art_norsk: rad.art.norsk_navn,
    andre_navn: [...(rad.andre_navn ?? []), ...(rad.art.andre_navn ?? []), ...(rad.art.slekt.andre_navn ?? [])],
    slekt: rad.art.slekt.latinsk_navn,
    slekt_navn: rad.art.slekt.navn,
    farge: rad.farge,
    fargegrupper: rad.fargegrupper ?? [],
    levetid: rad.art.levetid,
    bruk: rad.art.bruk ?? [],
    egenskaper: rad.egenskaper ?? [],
    portrett: portrett?.url ?? null,
  }
}

const kilde = {
  fields: [
    "id", "handle", "navn", "fullt_navn", "andre_navn", "farge", "fargegrupper", "egenskaper", "status",
    "art.handle", "art.latinsk_navn", "art.norsk_navn", "art.andre_navn", "art.levetid", "art.bruk", "art.status",
    "art.slekt.navn", "art.slekt.latinsk_navn", "art.slekt.andre_navn",
    "serie.navn",
    "bilder.url", "bilder.rolle", "bilder.status", "bilder.rekkefolge",
  ],
  // En rad som ikke gir noe dokument, tas ut av indeksen.
  transform: (rader: Rad[]) => rader.map(tilDokument).filter((d): d is Dokument => d !== null),
}

export default defineSearchIndex({
  name: "plantesort",
  entity: "plantesort",
  primary_key: "id",
  fields: felter,
  // Sendes fra arbeidsflytene i src/workflows/plantebibliotek. Endres en art eller en serie, må arbeidsflyten
  // sende plantesort.updated for sortene under, for dokumentet bærer artens og seriens navn.
  events: ["plantesort.created", "plantesort.updated", "plantesort.deleted"],
  consume: graphConsume<typeof felter, Rad>(kilde),
  seed: graphSeed<typeof felter, Rad>(kilde),
})
