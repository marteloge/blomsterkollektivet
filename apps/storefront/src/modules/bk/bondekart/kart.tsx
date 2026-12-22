"use client"

import { Kartbonde, Land, Punkt } from "@lib/bk/kart-typer"
import type { GeoJSONSource, LngLatBounds, Map as Kartet } from "maplibre-gl"
import { useTranslations } from "next-intl"
import { RefObject, useEffect, useRef, useState } from "react"
import { KARTSTIL, lastMaplibre, NAL, postkreditt, RING, varmBunn } from "./maplibre"

// KARTET over bøndene: nålene samles i klynger med et tall når de står tett. Et trykk på en klynge zoomer inn, et
// trykk på en nål åpner kortet (Bondekart tegner det). Musen over et kort i listen gir nålen en ring, også når den
// ligger i en klynge. Utsnittet viser alle treffene, eller deg og de fire nærmeste.

export type Treff = { bonde: Kartbonde; km: number | null }

type Props = {
  treff: Treff[]
  naer: Punkt | null
  land: Land | ""
  // Nålen med ring: kortet som er åpent, eller kortet musen er over i listen.
  markert: string | null
  apen: string | null
  velg: (handle: string | null) => void
  merk: (handle: string | null) => void
  synlig: boolean
  smal: boolean
  kortRef: RefObject<HTMLElement | null>
}

type Egenskaper = { id: string; navn: string }

const samling = (punkter: (Punkt & Partial<Egenskaper>)[]) => ({
  type: "FeatureCollection" as const,
  features: punkter.map(({ lat, lon, ...egenskaper }) => ({
    type: "Feature" as const,
    properties: egenskaper,
    geometry: { type: "Point" as const, coordinates: [lon, lat] },
  })),
})

const nalene = (treff: Treff[]) =>
  samling(treff.flatMap(({ bonde }) => (bonde.punkt ? [{ ...bonde.punkt, id: bonde.handle, navn: bonde.merke }] : [])))

// Rammen rundt landet som er valgt, når ingen bønder passer.
const LANDRAMME: Record<Land, [Punkt, Punkt]> = {
  NO: [{ lat: 57.9, lon: 4.6 }, { lat: 71.1, lon: 31.1 }],
  SE: [{ lat: 55.3, lon: 11.1 }, { lat: 69.1, lon: 24.2 }],
  DK: [{ lat: 54.6, lon: 8.1 }, { lat: 57.8, lon: 12.7 }],
}
// Norden, før bøndene er tegnet.
const NORDEN: [[number, number], [number, number]] = [[4.5, 54.5], [31, 71]]

export default function Kart(p: Props) {
  const t = useTranslations("bonde.kart")
  const flate = useRef<HTMLDivElement>(null)
  const kart = useRef<Kartet | null>(null)
  const ramme = useRef<(() => LngLatBounds) | null>(null)
  const [klar, settKlar] = useState(false)
  const [feilet, settFeilet] = useState(false)
  // Det kartets egne hendelser trenger, alltid det siste.
  const siste = useRef(p)
  useEffect(() => {
    siste.current = p
  })

  // Tilpass utsnittet: alle treffene, eller de nærmeste fire og deg. Uten treff: landet som er valgt.
  const passKart = (animer: boolean) => {
    const k = kart.current
    if (!k || !ramme.current || !flate.current?.offsetWidth) {
      return
    }
    const { treff, naer, land, smal } = siste.current
    const punkter: Punkt[] = (naer ? treff.slice(0, 4) : treff).flatMap(({ bonde }) => (bonde.punkt ? [bonde.punkt] : []))
    if (naer) {
      punkter.push(naer)
    }
    if (!punkter.length && land) {
      punkter.push(...LANDRAMME[land])
    }
    if (!punkter.length) {
      return
    }
    const r = ramme.current()
    punkter.forEach(({ lat, lon }) => r.extend([lon, lat]))
    k.fitBounds(r, {
      padding: { top: 70, right: 70, bottom: smal ? 110 : 70, left: 70 },
      maxZoom: 9,
      duration: animer ? 700 : 0,
    })
  }

  // Kartet lages én gang, etter at listen er tegnet.
  useEffect(() => {
    let avbrutt = false
    lastMaplibre()
      .then((ml) => {
        if (avbrutt || !flate.current) {
          return
        }
        ramme.current = () => new ml.LngLatBounds()
        const k = new ml.Map({
          container: flate.current,
          style: KARTSTIL,
          bounds: NORDEN,
          fitBoundsOptions: { padding: 30 },
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        })
        kart.current = k
        k.touchZoomRotate.disableRotation()
        k.addControl(new ml.NavigationControl({ showCompass: false }), "top-right")
        // På mobil står kreditten øverst, så verken byttknappen eller kortet nederst dekker den. Den legger seg i (i)
        // når man drar i kartet.
        k.addControl(
          new ml.AttributionControl({ compact: true, customAttribution: postkreditt(t("kartet.kreditt")) }),
          siste.current.smal ? "top-left" : "bottom-right"
        )
        k.on("error", (e) => console.warn("Kartet:", e.error?.message))
        k.on("load", () => {
          varmBunn(k)
          k.addSource("bonder", { type: "geojson", data: samling([]), cluster: true, clusterRadius: 46, clusterMaxZoom: 10 })
          k.addSource("valgt", { type: "geojson", data: samling([]) })
          k.addSource("meg", { type: "geojson", data: samling([]) })
          // Deg (posisjonen eller postnummeret) under nålene, så en bonde like ved ikke skjules.
          k.addLayer({
            id: "meg",
            type: "circle",
            source: "meg",
            paint: { "circle-color": "#000000", "circle-radius": 6, "circle-stroke-width": 3, "circle-stroke-color": "#FFFFFF" },
          })
          k.addLayer({
            id: "klynger",
            type: "circle",
            source: "bonder",
            filter: ["has", "point_count"],
            paint: {
              "circle-color": NAL,
              "circle-radius": ["step", ["get", "point_count"], 17, 4, 21, 8, 25],
              "circle-stroke-width": 4,
              "circle-stroke-color": "rgba(255, 237, 224, .9)",
            },
          })
          k.addLayer({
            id: "klyngetall",
            type: "symbol",
            source: "bonder",
            filter: ["has", "point_count"],
            layout: {
              "text-field": ["get", "point_count_abbreviated"],
              "text-font": ["Noto Sans Bold"],
              "text-size": 14,
              "text-allow-overlap": true,
            },
            paint: { "text-color": "#FFEDE0" },
          })
          k.addLayer({
            id: "punkter",
            type: "circle",
            source: "bonder",
            filter: ["!", ["has", "point_count"]],
            paint: { "circle-color": NAL, "circle-radius": 8, "circle-stroke-width": 3, "circle-stroke-color": "#FFFFFF" },
          })
          k.addLayer({
            id: "punktnavn",
            type: "symbol",
            source: "bonder",
            filter: ["!", ["has", "point_count"]],
            minzoom: 6,
            layout: {
              "text-field": ["get", "navn"],
              "text-font": ["Noto Sans Bold"],
              "text-size": 12.5,
              "text-offset": [0, 1.2],
              "text-anchor": "top",
              "text-optional": true,
            },
            paint: { "text-color": "#000000", "text-halo-color": "#FFFFFF", "text-halo-width": 1.6 },
          })
          k.addLayer({
            id: "valgtring",
            type: "circle",
            source: "valgt",
            paint: { "circle-color": RING, "circle-opacity": 0.6, "circle-radius": 21 },
          })
          k.addLayer({
            id: "valgtpunkt",
            type: "circle",
            source: "valgt",
            paint: { "circle-color": NAL, "circle-radius": 11, "circle-stroke-width": 3.5, "circle-stroke-color": "#FFFFFF" },
          })
          settKlar(true)
        })

        // En klynge zoomer inn. En nål åpner kortet. Et trykk utenfor lukker det.
        k.on("click", "klynger", async (e) => {
          const klynge = e.features?.[0]
          if (!klynge || klynge.geometry.type !== "Point") {
            return
          }
          const zoom = await (k.getSource("bonder") as GeoJSONSource).getClusterExpansionZoom(
            klynge.properties.cluster_id
          )
          k.easeTo({ center: klynge.geometry.coordinates as [number, number], zoom: zoom + 0.3 })
        })
        for (const lag of ["punkter", "valgtpunkt"]) {
          k.on("click", lag, (e) => {
            const id = e.features?.[0]?.properties.id
            if (id) {
              siste.current.velg(id)
            }
          })
        }
        k.on("click", (e) => {
          if (!k.queryRenderedFeatures(e.point, { layers: ["punkter", "klynger", "valgtpunkt"] }).length) {
            siste.current.velg(null)
          }
        })
        for (const lag of ["klynger", "punkter", "valgtpunkt"]) {
          k.on("mouseenter", lag, (e) => {
            k.getCanvas().style.cursor = "pointer"
            const id = e.features?.[0]?.properties.id
            if (lag === "punkter" && id) {
              siste.current.merk(id)
            }
          })
          k.on("mouseleave", lag, () => {
            k.getCanvas().style.cursor = ""
            siste.current.merk(null)
          })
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
    // Kartet lages bare én gang. Det som endres, leses fra siste.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Nålene og deg, og utsnittet når utvalget endres.
  const treffnokkel = p.treff.map(({ bonde }) => bonde.handle).join(",")
  const naernokkel = p.naer ? `${p.naer.lat},${p.naer.lon}` : ""
  const forste = useRef(true)
  useEffect(() => {
    const k = kart.current
    if (!klar || !k) {
      return
    }
    ;(k.getSource("bonder") as GeoJSONSource).setData(nalene(siste.current.treff))
    const naer = siste.current.naer
    ;(k.getSource("meg") as GeoJSONSource).setData(samling(naer ? [naer] : []))
    passKart(!forste.current)
    forste.current = false
  }, [klar, treffnokkel, naernokkel])

  // Ringen rundt nålen som er markert.
  useEffect(() => {
    const k = kart.current
    if (!klar || !k) {
      return
    }
    const bonde = siste.current.treff.find(({ bonde }) => bonde.handle === p.markert)?.bonde
    ;(k.getSource("valgt") as GeoJSONSource).setData(
      samling(bonde?.punkt ? [{ ...bonde.punkt, id: bonde.handle, navn: bonde.merke }] : [])
    )
  }, [klar, p.markert, treffnokkel])

  // På mobil vises kartet først når man bytter til det. Da må det måle seg på nytt.
  useEffect(() => {
    if (klar && p.synlig && kart.current) {
      kart.current.resize()
      passKart(false)
    }
  }, [klar, p.synlig])

  // På mobil dekker kortet den nederste delen av kartet. Nålen flyttes til midt i det som er synlig over kortet.
  useEffect(() => {
    const k = kart.current
    const punkt = siste.current.treff.find(({ bonde }) => bonde.handle === p.apen)?.bonde.punkt
    if (!klar || !k || !punkt || !p.smal) {
      return
    }
    const hoyde = p.kortRef.current?.offsetHeight ?? 0
    k.easeTo({ center: [punkt.lon, punkt.lat], offset: [0, -(hoyde + 78) / 2], duration: 400 })
  }, [klar, p.apen, p.smal, p.kortRef])

  const melding = feilet ? t("kartet.lasterIkke") : p.treff.length === 0 ? t("kartet.ingenPasser") : null
  return (
    <>
      <div className="kartflate" ref={flate} />
      {melding && <p className="kartmelding">{melding}</p>}
    </>
  )
}
