"use client"

import { useTranslations } from "next-intl"
import { useEffect, useRef } from "react"

// «HVA ER EN PLUGG?» som flytende knapp nede til høyre på stor skjerm (design/runde17/dropp-ny.js). Den forsvinner
// når pluggene er i bildet, og viker når den ville dekket knappen på et kort, så den kommer tilbake når man ruller
// videre. På mobil står lenken øverst i filterlinjen i stedet (alle-dropp.css). Uten skript er den en vanlig lenke.
export default function Pluggknapp() {
  const t = useTranslations("dropp.liste.filter")
  const knapp = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const k = knapp.current
    const plugg = document.getElementById("plugg")
    if (!k || !plugg) {
      return
    }
    const synlig = new IntersectionObserver(([treff]) => k.classList.toggle("borte", treff.isIntersecting))
    synlig.observe(plugg)
    let venter = false
    const sjekk = () => {
      venter = false
      k.classList.remove("viker")
      const r = k.getBoundingClientRect()
      if (!r.width) {
        return
      }
      const dekker = [...document.querySelectorAll(".alledropp .flisfot, .alledropp .vknapp")].some((el) => {
        const b = el.getBoundingClientRect()
        return b.right > r.left - 10 && b.left < r.right + 10 && b.bottom > r.top - 10 && b.top < r.bottom + 10
      })
      k.classList.toggle("viker", dekker)
    }
    const snart = () => {
      if (!venter) {
        venter = true
        requestAnimationFrame(sjekk)
      }
    }
    addEventListener("scroll", snart, { passive: true })
    addEventListener("resize", snart)
    // Når filtrene bytter innholdet, flytter kortene seg uten at siden ruller.
    const storrelse = new ResizeObserver(snart)
    const side = document.querySelector(".alledropp")
    if (side) {
      storrelse.observe(side)
    }
    sjekk()
    return () => {
      synlig.disconnect()
      storrelse.disconnect()
      removeEventListener("scroll", snart)
      removeEventListener("resize", snart)
    }
  }, [])

  return (
    <a className="pluggknapp" href="#plugg" ref={knapp}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/blaatrykk/plugg/03.webp" alt="" loading="lazy" decoding="async" />
      {t("hjelp")}
    </a>
  )
}
