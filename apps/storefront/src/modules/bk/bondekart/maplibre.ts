import type { Map as Kartet } from "maplibre-gl"

// KARTBIBLIOTEKET: MapLibre GL JS fra npm, lastet med import() først når kartet skal vises, så listen er rask og står
// i HTML-en uten kartet (docs/kart.md). Versjon 6 legger tegningen av flisene i en egen worker-fil. Byggeverktøyet
// legger den ut ved siden av koden når den nevnes med new URL(…, import.meta.url), og MapLibre får adressen.
export async function lastMaplibre() {
  const ml = await import("maplibre-gl")
  ml.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href)
  return ml
}

// Flisene fra OpenFreeMap, stilen Positron. Gratis, uten nøkkel og uten informasjonskapsler.
export const KARTSTIL = "https://tiles.openfreemap.org/styles/positron"

// Kreditten for postnumrene (CC BY 4.0 krever navnet på kilden og en lenke). OpenFreeMap, OpenMapTiles og
// OpenStreetMap kommer fra stilen.
export const postkreditt = (ord: string) =>
  `${ord}: <a href="https://www.kartverket.no/">Kartverket</a>, <a href="https://www.geonames.org/">GeoNames</a>`

// Varmere bunn, så kartet passer til butikkens farger, og stedsnavnene på norsk der OpenStreetMap har dem, ellers på
// stedets eget språk («Göteborg», ikke «Gothenburg»).
export function varmBunn(kart: Kartet) {
  const farger: [string, Parameters<Kartet["setPaintProperty"]>[1], string][] = [
    ["background", "background-color", "#F7EFE8"],
    ["park", "fill-color", "#ECEADF"],
    ["landcover_wood", "fill-color", "#E7E6DA"],
    ["landuse_residential", "fill-color", "#F1E7DE"],
    ["water", "fill-color", "#CBD6DA"],
  ]
  for (const [lag, egenskap, farge] of farger) {
    if (kart.getLayer(lag)) {
      kart.setPaintProperty(lag, egenskap, farge)
    }
  }
  for (const lag of kart.getStyle().layers) {
    if (lag.type === "symbol" && JSON.stringify(lag.layout?.["text-field"] ?? "").includes("name")) {
      kart.setLayoutProperty(lag.id, "text-field", ["coalesce", ["get", "name:no"], ["get", "name"]])
    }
  }
}

// Fargene på nålene: burgunder med hvit kant, og en rosa ring rundt den som er valgt.
export const NAL = "#5E1A2B"
export const RING = "#F3A9BC"
