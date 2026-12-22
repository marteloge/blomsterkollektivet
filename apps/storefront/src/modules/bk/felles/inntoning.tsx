"use client"

import { useEffect } from "react"

// Inntoningen på sider uten eget skript (/dropp, /for-bonder): [data-vis] får .inne første gang det kommer til syne,
// som på forsiden (forsideskript.tsx). Uten JavaScript er alt synlig, fordi stilarket bare skjuler under .js.
export default function Inntoning() {
  useEffect(() => {
    const ser = new IntersectionObserver(
      (treff) =>
        treff.forEach((t) => {
          if (t.isIntersecting) {
            t.target.classList.add("inne")
            ser.unobserve(t.target)
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    )
    document.querySelectorAll("[data-vis]").forEach((e) => ser.observe(e))
    return () => ser.disconnect()
  }, [])
  return null
}
