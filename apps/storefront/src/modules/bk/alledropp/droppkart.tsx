"use client"

import { KARTSTIL, lastMaplibre, NAL, RING, varmBunn } from "@modules/bk/bondekart/maplibre"
import type { ExpressionSpecification, GeoJSONSource, Map as Kartet } from "maplibre-gl"
import { useEffect, useRef, useState } from "react"
import type { Kartsted } from "./utvalg"
import "maplibre-gl/dist/maplibre-gl.css"

// KARTET i dialogen på «Alle dropp»: stedene med dropp som punkter, med tallet på droppene som passer de andre
// valgene. Samme bibliotek, fliser og farger som bondekartet (bondekart/maplibre.ts). Steder som ligger tett, slås
// sammen til en klynge som viser hvor mange steder den har: et dropp med bønder på to steder ville ellers telles to
// ganger. Et trykk på klyngen zoomer inn, et trykk på et punkt viser stedet i listen. Lastes bare når kartet åpnes.

type Props = {
  steder: Kartsted[]
  aktiv: string | null
  velg: (id: string) => void
  // «steder» under tallet i en klynge, på leserens språk.
  klyngeord: string
  feil: string
}

const punkter = (steder: Kartsted[], aktiv: string | null) => ({
  type: "FeatureCollection" as const,
  features: steder.flatMap((sted) =>
    sted.punkt
      ? [
          {
            type: "Feature" as const,
            properties: { id: sted.id, navn: sted.navn, antall: sted.dropp.length, valgt: sted.valgt, aktiv: sted.id === aktiv },
            geometry: { type: "Point" as const, coordinates: [sted.punkt.lon, sted.punkt.lat] },
          },
        ]
      : []
  ),
})

export default function Droppkart(p: Props) {
  const flate = useRef<HTMLDivElement>(null)
  const kart = useRef<Kartet | null>(null)
  const [klar, settKlar] = useState(false)
  const [feilet, settFeilet] = useState(false)
  const siste = useRef(p)
  useEffect(() => {
    siste.current = p
  })

  useEffect(() => {
    let avbrutt = false
    lastMaplibre()
      .then((ml) => {
        if (avbrutt || !flate.current) {
          return
        }
        const { steder } = siste.current
        const ramme = new ml.LngLatBounds()
        steder.forEach((sted) => sted.punkt && ramme.extend([sted.punkt.lon, sted.punkt.lat]))
        const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches
        const k = new ml.Map({
          container: flate.current,
          style: KARTSTIL,
          ...(ramme.isEmpty() ? { center: [10.5, 62] as [number, number], zoom: 4 } : { bounds: ramme }),
          fitBoundsOptions: { padding: 60, maxZoom: 8 },
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        })
        kart.current = k
        k.touchZoomRotate.disableRotation()
        k.addControl(new ml.NavigationControl({ showCompass: false }), "top-right")
        k.addControl(new ml.AttributionControl({ compact: true }))
        k.on("error", (e) => console.warn("Kartet:", e.error?.message))
        k.on("load", () => {
          varmBunn(k)
          k.addSource("steder", {
            type: "geojson",
            data: punkter(siste.current.steder, siste.current.aktiv),
            cluster: true,
            clusterRadius: 42,
            clusterMaxZoom: 7,
            clusterProperties: { valgt: ["max", ["case", ["get", "valgt"], 1, 0]] },
          })
          const enkelt: ExpressionSpecification = ["!", ["has", "point_count"]]
          const klynge: ExpressionSpecification = ["has", "point_count"]
          k.addLayer({
            id: "valgtring",
            type: "circle",
            source: "steder",
            filter: ["any", ["all", enkelt, ["get", "valgt"]], ["all", klynge, ["==", ["get", "valgt"], 1]]],
            paint: { "circle-radius": ["case", klynge, 30, 23], "circle-color": RING, "circle-opacity": 0.6 },
          })
          k.addLayer({
            id: "klynger",
            type: "circle",
            source: "steder",
            filter: klynge,
            paint: { "circle-radius": 21, "circle-color": "#FFFFFF", "circle-stroke-width": 3, "circle-stroke-color": NAL },
          })
          k.addLayer({
            id: "klyngetall",
            type: "symbol",
            source: "steder",
            filter: klynge,
            layout: {
              "text-field": ["to-string", ["get", "point_count"]],
              "text-font": ["Noto Sans Bold"],
              "text-size": 15,
              "text-allow-overlap": true,
              "text-ignore-placement": true,
            },
            paint: { "text-color": NAL },
          })
          k.addLayer({
            id: "klyngenavn",
            type: "symbol",
            source: "steder",
            filter: klynge,
            layout: {
              "text-field": siste.current.klyngeord,
              "text-font": ["Noto Sans Bold"],
              "text-size": 12,
              "text-offset": [0, 2],
              "text-anchor": "top",
            },
            paint: { "text-color": "#2A1A1F", "text-halo-color": "#FFFFFF", "text-halo-width": 1.6 },
          })
          k.addLayer({
            id: "punkter",
            type: "circle",
            source: "steder",
            filter: enkelt,
            paint: {
              "circle-radius": ["case", ["==", ["get", "antall"], 0], 8, ["step", ["get", "antall"], 14, 3, 17, 6, 20]],
              "circle-color": ["case", ["==", ["get", "antall"], 0], "#BCAFA6", NAL],
              "circle-stroke-width": ["case", ["get", "aktiv"], 4, 3],
              "circle-stroke-color": ["case", ["get", "aktiv"], RING, "rgba(255, 237, 224, 0.95)"],
            },
          })
          k.addLayer({
            id: "tall",
            type: "symbol",
            source: "steder",
            filter: ["all", enkelt, [">", ["get", "antall"], 0]],
            layout: {
              "text-field": ["to-string", ["get", "antall"]],
              "text-font": ["Noto Sans Bold"],
              "text-size": 14,
              "text-allow-overlap": true,
              "text-ignore-placement": true,
            },
            paint: { "text-color": "#FFEDE0" },
          })
          k.addLayer({
            id: "navn",
            type: "symbol",
            source: "steder",
            filter: enkelt,
            layout: {
              "text-field": ["get", "navn"],
              "text-font": ["Noto Sans Bold"],
              "text-size": 13,
              "text-offset": [0, 1.5],
              "text-anchor": "top",
            },
            paint: { "text-color": "#2A1A1F", "text-halo-color": "#FFFFFF", "text-halo-width": 1.6 },
          })
          settKlar(true)
        })
        k.on("click", "klynger", async (e) => {
          const f = e.features?.[0]
          if (!f || f.geometry.type !== "Point") {
            return
          }
          const zoom = await (k.getSource("steder") as GeoJSONSource).getClusterExpansionZoom(f.properties.cluster_id)
          k.easeTo({ center: f.geometry.coordinates as [number, number], zoom, duration: rolig ? 0 : 500 })
        })
        k.on("click", "punkter", (e) => {
          const id = e.features?.[0]?.properties.id
          if (id) {
            siste.current.velg(id)
          }
        })
        for (const lag of ["punkter", "klynger"]) {
          k.on("mouseenter", lag, () => (k.getCanvas().style.cursor = "pointer"))
          k.on("mouseleave", lag, () => (k.getCanvas().style.cursor = ""))
        }
      })
      .catch((feil) => {
        console.warn("Kartet kunne ikke lastes:", feil)
        if (!avbrutt) {
          settFeilet(true)
        }
      })
    return () => {
      avbrutt = true
      kart.current?.remove()
      kart.current = null
    }
  }, [])

  // Punktene følger utvalget og stedet som er åpent i listen. Det åpne stedet flyttes inn i midten.
  useEffect(() => {
    const k = kart.current
    if (!klar || !k) {
      return
    }
    ;(k.getSource("steder") as GeoJSONSource).setData(punkter(p.steder, p.aktiv))
    const punkt = p.steder.find((sted) => sted.id === p.aktiv)?.punkt
    if (punkt) {
      const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches
      k.easeTo({ center: [punkt.lon, punkt.lat], zoom: Math.max(k.getZoom(), 8), duration: rolig ? 0 : 500 })
    }
  }, [klar, p.steder, p.aktiv])

  return (
    <>
      <div className="kartlerret" ref={flate} />
      {feilet && <p className="kartfeil">{p.feil}</p>}
    </>
  )
}
