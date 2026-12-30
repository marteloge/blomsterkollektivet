"use client"

import { useTranslations } from "next-intl"
import Link from "next/link"
import { useEffect, useRef } from "react"
import { Delknapp } from "./sideramme"

// SNARVEIER. Står fast øverst når man har rullet forbi toppen, med navnet og Del. Delen man er i, er markert, og på
// mobil rulles den markerte inn i raden. På mobil peker en stripe nederst til det åpne droppet når toppen er forbi,
// men ikke mens droppene selv er i bildet, og ikke helt nederst.

export default function Snarvei(props: {
  merke: string
  lenker: { id: string; tekst: string }[]
  stripe: { tittel: string; tekst: string | null; href: string } | null
}) {
  const { merke, lenker, stripe } = props
  const t = useTranslations("bonde.topp")
  const nav = useRef<HTMLElement>(null)
  const droppstripe = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const snarvei = nav.current
    if (!snarvei) {
      return
    }
    const ankere = [...snarvei.querySelectorAll<HTMLAnchorElement>("ul a")]
    const deler = ankere.map((a) => document.getElementById(a.hash.slice(1)))
    const dropp = document.getElementById("dropp")
    const slutt = document.querySelector(".gardslutt")
    let forrige = -1
    const oppdater = () => {
      const topp = snarvei.getBoundingClientRect().top
      snarvei.classList.toggle("fast-oppe", topp <= 0)
      let aktiv = -1
      deler.forEach((d, i) => {
        if (d && d.getBoundingClientRect().top < innerHeight * 0.35) {
          aktiv = i
        }
      })
      ankere.forEach((a, i) =>
        i === aktiv ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")
      )
      if (aktiv !== forrige && aktiv >= 0) {
        const ul = ankere[aktiv].closest("ul")!
        const li = ankere[aktiv].parentElement!
        ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2, behavior: "smooth" })
      }
      forrige = aktiv
      if (droppstripe.current) {
        const d = dropp?.getBoundingClientRect()
        const iBildet = !!d && d.top < innerHeight && d.bottom > 0
        const nederst = !!slutt && slutt.getBoundingClientRect().top <= innerHeight
        droppstripe.current.classList.toggle("vis", topp <= 0 && !iBildet && !nederst)
      }
    }
    addEventListener("scroll", oppdater, { passive: true })
    oppdater()
    return () => removeEventListener("scroll", oppdater)
  }, [])

  return (
    <>
      <nav className="snarvei" ref={nav} aria-label={t("paSiden")}>
        <div className="bredde">
          <span className="navn">{merke}</span>
          <ul>
            {lenker.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`}>{l.tekst}</a>
              </li>
            ))}
          </ul>
          <Delknapp className="knapp sekundaer">{t("del")}</Delknapp>
        </div>
      </nav>
      {stripe && (
        <div className="droppstripe" ref={droppstripe} aria-hidden="true">
          <div>
            <b>{stripe.tittel}</b>
            {stripe.tekst && <span>{stripe.tekst}</span>}
          </div>
          <Link href={stripe.href} tabIndex={-1}>
            {t("bestill")}
          </Link>
        </div>
      )}
    </>
  )
}
