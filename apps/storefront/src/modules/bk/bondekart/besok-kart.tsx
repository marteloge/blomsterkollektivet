"use client"

import { flyttMittPunkt, hentMittPunkt, Kartpunkt, Mittpunkt } from "@lib/bk/kart"
import type { Map as Kartet, Marker } from "maplibre-gl"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"
import { KARTSTIL, lastMaplibre, NAL, postkreditt, varmBunn } from "./maplibre"
import "maplibre-gl/dist/maplibre-gl.css"
import "styles/bondekart.css"

// NÅLEN I ADMIN (Besøk på /admin/siden, docs/kart.md trinn 5): et lite kart med nålen slik kundene ser den på /bonde.
// Med «Bare området» står den midt i postnummerområdet (eller kommunen). Med «Hele adressen» lagret kan hun dra den
// på plass, og den lagres med en gang. valgt er det hun har krysset av, lagret det som står på siden nå.

type Visning = "omrade" | "hele"
type Props = { valgt: Visning; lagret: Visning }

export default function BesokKart({ valgt, lagret }: Props) {
  const t = useTranslations("bonde.kart")
  const [data, settData] = useState<Mittpunkt | null>(null)
  const [feil, settFeil] = useState("")
  const [melding, settMelding] = useState("")
  const [kartfeil, settKartfeil] = useState(false)
  const flate = useRef<HTMLDivElement>(null)
  const kart = useRef<{ kart: Kartet; nal: Marker } | null>(null)

  // Nålen hentes på nytt når Besøk er lagret med en annen visning. Medusa regner den ut på nytt da.
  useEffect(() => {
    let avbrutt = false
    hentMittPunkt().then((svar) => {
      if (avbrutt) {
        return
      }
      if ("feil" in svar) {
        settFeil(svar.feil)
      } else {
        settData(svar.punkt)
        settFeil("")
      }
    })
    return () => {
      avbrutt = true
    }
  }, [lagret])

  const ulagret = !!data && valgt !== data.visning
  // Det kundene ser: «Bare området» står i området. «Hele adressen» står der Medusa har den (adressen, eller
  // området til hun drar den), og kan bare dras når den er lagret.
  const punkt: Kartpunkt | null = !data ? null : valgt === "omrade" ? data.omrade : data.punkt
  const kanDra = !!data && !ulagret && valgt === "hele"

  // Kartet lages første gang det finnes et punkt, og nålen flyttes etterpå.
  const sistePunkt = useRef(punkt)
  useEffect(() => {
    sistePunkt.current = punkt
  })
  const harPunkt = !!punkt
  useEffect(() => {
    if (!harPunkt || kart.current || !flate.current) {
      return
    }
    let avbrutt = false
    lastMaplibre()
      .then((ml) => {
        const start = sistePunkt.current
        if (avbrutt || !flate.current || !start) {
          return
        }
        const k = new ml.Map({
          container: flate.current,
          style: KARTSTIL,
          center: [start.lon, start.lat],
          zoom: start.presisjon === "adresse" ? 15 : 12,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        })
        k.touchZoomRotate.disableRotation()
        k.addControl(new ml.NavigationControl({ showCompass: false }), "top-right")
        k.addControl(
          new ml.AttributionControl({ compact: true, customAttribution: postkreditt(t("kartet.kreditt")) }),
          "bottom-right"
        )
        k.on("load", () => varmBunn(k))
        // Samme koboltblå nål som på /bonde (NAL følger --kobolt).
        const nal = new ml.Marker({ color: NAL }).setLngLat([start.lon, start.lat]).addTo(k)
        nal.on("dragend", async () => {
          const { lat, lng } = nal.getLngLat()
          settMelding("")
          const svar = await flyttMittPunkt(lat, lng)
          if ("feil" in svar) {
            settFeil(svar.feil)
            const forrige = sistePunkt.current
            if (forrige) {
              nal.setLngLat([forrige.lon, forrige.lat])
            }
            return
          }
          settFeil("")
          settMelding(t("besok.flyttet"))
          settData((d) => (d ? { ...d, punkt: svar.punkt } : d))
        })
        kart.current = { kart: k, nal }
      })
      .catch((feil) => {
        console.warn("Kartet kunne ikke lastes:", feil)
        settKartfeil(true)
      })
    return () => {
      avbrutt = true
    }
    // Kartet lages én gang, med punktet fra sistePunkt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [harPunkt])

  useEffect(
    () => () => {
      kart.current?.kart.remove()
      kart.current = null
    },
    []
  )

  // Nålen står der punktet er, og kan dras bare med hele adressen lagret.
  useEffect(() => {
    const k = kart.current
    if (!k || !punkt) {
      return
    }
    k.nal.setLngLat([punkt.lon, punkt.lat]).setDraggable(kanDra)
    k.kart.easeTo({ center: [punkt.lon, punkt.lat], duration: 300 })
  }, [punkt?.lat, punkt?.lon, kanDra, punkt])

  if (feil && !data) {
    return <p className="besokkart feil">{feil}</p>
  }
  if (!data) {
    return null
  }
  if (!data.postnummer) {
    return (
      <div className="besokkart">
        <p>
          {t("besok.utenPostnummer")}{" "}
          <Link className="lenke" href="/admin/profil">
            {t("besok.profil")}
          </Link>
        </p>
      </div>
    )
  }
  const tekst = ulagret
    ? t("besok.ulagret")
    : punkt?.presisjon === "kommune"
      ? t("besok.kommune")
      : valgt === "omrade"
        ? t("besok.omrade")
        : punkt?.presisjon === "adresse"
          ? t("besok.adresse")
          : t("besok.start")
  return (
    <div className="besokkart">
      <div className="besokflate" ref={flate} role="img" aria-label={t("besok.tittel")} />
      {kartfeil && <p className="feil">{t("besok.lasterIkke")}</p>}
      <p>{tekst}</p>
      {feil && <p className="feil">{feil}</p>}
      {melding && <p aria-live="polite">{melding}</p>}
    </div>
  )
}
