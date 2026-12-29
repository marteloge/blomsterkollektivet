"use client"

import { hentBondeUlest } from "@lib/bk/samtale"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { KeyboardEvent, useEffect, useRef, useState } from "react"

// TOPPEN I BONDENS ADMIN: logoen med merket «Admin», lenkene til sidene for bonden, og veien ut.
// Lenken til siden man står på, er merket, så hun ser hvor hun er.
// På en stor skjerm står logoen og veien ut øverst, og sidene på en egen rad under. På en telefon er det for mange
// sider til én linje: der åpner «Meny» en liste med alle lenkene, sidene først og veien ut sist (styles/bonde.css).
// Escape lukker listen og setter fokus tilbake på knappen. En lenke som trykkes, lukker den også.

// «under» er sidene som hører til lenken uten å ligge under adressen dens. Oversikten er /admin og er merket bare
// der, fordi alle de andre sidene ligger under den adressen.
const LENKER = [
  { href: "/admin", navn: "oversikt", under: null },
  { href: "/admin/dropp", navn: "dropp", under: "/admin/dropp" },
  { href: "/admin/sorter", navn: "sorter", under: "/admin/sorter" },
  { href: "/admin/siden", navn: "siden", under: "/admin/siden" },
  { href: "/admin/pameldinger", navn: "pameldinger", under: "/admin/pameldinger" },
  // Utbetaling: kontoen hos Stripe, saldoen og utbetalingene.
  { href: "/admin/utbetaling", navn: "utbetaling", under: "/admin/utbetaling" },
  // Innboksen: samtalene med kundene, også forespørslene. Tallet er de uleste.
  { href: "/admin/innboks", navn: "innboks", under: "/admin/innboks" },
  // Vurderingene (bolk 5): omtalene og tilbakemeldingene fra kundene.
  { href: "/admin/vurderinger", navn: "vurderinger", under: "/admin/vurderinger" },
  { href: "/admin/innebygd", navn: "innebygd", under: "/admin/innebygd" },
  // API-nøklene (bolk 6). Siden viser låsen uten Premium.
  { href: "/admin/api", navn: "api", under: "/admin/api" },
  { href: "/admin/abonnement", navn: "abonnement", under: "/admin/abonnement" },
  { href: "/admin/profil", navn: "profil", under: "/admin/profil" },
] as const

// «ulest» kommer fra rammen, så tallet står der uten JavaScript. Rammen tegnes ikke på nytt når hun går mellom sidene,
// så tallet hentes igjen ved hvert sidebytte (å åpne en samtale gjør den lest).
export default function Bondehode({ ulest: start }: { ulest: number }) {
  const sti = usePathname()
  const t = useTranslations("admin.hode")
  const [apen, settApen] = useState(false)
  const [ulest, settUlest] = useState(start)
  useEffect(() => {
    let aktiv = true
    hentBondeUlest().then((antall) => aktiv && settUlest(antall))
    return () => {
      aktiv = false
    }
  }, [sti])
  const knapp = useRef<HTMLButtonElement>(null)
  const her = LENKER.find((lenke) => sti === lenke.href || (lenke.under !== null && sti.startsWith(lenke.under)))

  const tast = (e: KeyboardEvent) => {
    if (e.key === "Escape" && apen) {
      settApen(false)
      knapp.current?.focus()
    }
  }
  const lukk = () => settApen(false)

  return (
    <header className="bondehode" onKeyDown={tast}>
      <div className="bredde bondehode-inn">
        <Link className="bondehode-logo" href="/admin" onClick={lukk}>
          {/* Ordmerket fra Svev som maske, så det får toppens lyse farge (bonde.css). */}
          <span className="bondehode-ordmerke" role="img" aria-label="Blomsterkollektivet" />
          <span className="bondehode-merke">{t("merke")}</span>
        </Link>
        <button
          ref={knapp}
          type="button"
          className="bondehode-meny"
          aria-expanded={apen}
          aria-controls="bondehode-lenker"
          onClick={() => settApen(!apen)}
        >
          <span className="bondehode-strek" aria-hidden="true" />
          {t("meny")}
          {her && <span className="bondehode-her">{t(her.navn)}</span>}
        </button>
        <div id="bondehode-lenker" className="bondehode-lenker" data-apen={apen || undefined}>
          <nav className="bondehode-sider" aria-label={t("sider")}>
            {LENKER.map((lenke) => (
              <Link
                key={lenke.href}
                href={lenke.href}
                onClick={lukk}
                aria-current={lenke === her ? "page" : undefined}
              >
                {t(lenke.navn)}
                {lenke.navn === "innboks" && ulest > 0 && (
                  <span className="sa-menytall">
                    <span aria-hidden="true">{ulest}</span>
                    <span className="sa-skjult">{t("uleste", { antall: ulest })}</span>
                  </span>
                )}
              </Link>
            ))}
          </nav>
          <nav className="bondehode-ut" aria-label={t("ut")}>
            <Link href="/" onClick={lukk}>
              {t("tilButikken")}
            </Link>
            <Link href="/konto" onClick={lukk}>
              {t("minSide")}
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
