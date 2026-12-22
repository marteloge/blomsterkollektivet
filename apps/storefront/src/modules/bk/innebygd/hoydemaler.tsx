"use client"

import { ComponentProps, useEffect, useRef } from "react"
import { HOYDEMELDING } from "./adresser"

// Widgeten sier fra om høyden sin til siden den er bygget inn på, hver gang den endres (bilder og skrift som lastes,
// et vindu som blir smalere). Skriptet i koden fra /admin/innebygd setter rammen til den høyden.
// Meldingen har bare høyden. Den sendes til alle (`*`), for vi vet ikke hvor bonden har lagt widgeten.
export default function Hoydemaler(props: ComponentProps<"div">) {
  const rot = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = rot.current
    if (!el || window.parent === window) {
      return
    }
    let sist = 0
    const ser = new ResizeObserver(() => {
      const hoyde = Math.ceil(el.getBoundingClientRect().height)
      if (hoyde !== sist) {
        sist = hoyde
        window.parent.postMessage({ type: HOYDEMELDING, hoyde }, "*")
      }
    })
    ser.observe(el)
    return () => ser.disconnect()
  }, [])

  return <div ref={rot} {...props} />
}
