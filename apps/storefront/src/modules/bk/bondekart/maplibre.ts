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

// Fargene i kartet. MapLibre kan ikke lese CSS-variabler, så nålene står som hex her og må følge blaatrykk.css for
// hånd. NAL følger --kobolt: koboltblå nåler og klynger med hvit kant, og en lys koboltring rundt den som er valgt.
// Før Svev (2026-12-29) var nålene burgunder.
export const NAL = "#1746B6"
export const RING = "#8FA8E6"

// Blekket (navnene ved nålene og punktet for deg) leses fra --blekk når kartet lages. Den mørke fargen er ikke
// endelig bestemt, og slik følger kartet med når den byttes.
export const blekk = (element: Element) => getComputedStyle(element).getPropertyValue("--blekk").trim()
