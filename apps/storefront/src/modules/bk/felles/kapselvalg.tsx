"use client"

import { APNE_KAPSELVALG, MALENOKKEL, startMaling } from "@lib/bk/maling"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

// Spørsmålet om informasjonskapsler: en lav pille nederst i midten til kunden har svart. Ja og nei er like store og
// står side om side, så det ene ikke er lettere å velge enn det andre. En pille som bare sier «vi bruker
// informasjonskapsler» med en lukkeknapp holder ikke: kapselen krever et ja, og den lagres ikke før kunden har sagt det.
// Forklaringen står bak lenken (personvernerklæringen). Svaret kan endres med lenken i bunnen (Kapsellenke).
// "spurt": vist fordi kunden ikke har svart. "bedt": åpnet fra lenken, og da flyttes fokus hit.
export default function Kapselvalg() {
  const t = useTranslations("felles.kapsler")
  const [apen, settApen] = useState<false | "spurt" | "bedt">(false)
  const flate = useRef<HTMLElement>(null)

  useEffect(() => {
    let borte = false
    void startMaling().then((posthog) => {
      if (!borte && posthog?.get_explicit_consent_status() === "pending") {
        settApen((na) => na || "spurt")
      }
    })
    const apne = () => settApen("bedt")
    window.addEventListener(APNE_KAPSELVALG, apne)
    return () => {
      borte = true
      window.removeEventListener(APNE_KAPSELVALG, apne)
    }
  }, [])

  useEffect(() => {
    if (apen === "bedt") {
      flate.current?.focus()
    }
  }, [apen])

  if (!apen) {
    return null
  }

  const svar = (ja: boolean) => {
    settApen(false)
    void startMaling().then((posthog) => (ja ? posthog?.opt_in_capturing() : posthog?.opt_out_capturing()))
  }

  return (
    <section className="kapselvalg" aria-label={t("tittel")} tabIndex={-1} ref={flate}>
      <p>{t.rich("sporsmal", { lenke: (deler) => <Link href="/personvern#maling">{deler}</Link> })}</p>
      <button type="button" onClick={() => svar(true)}>
        {t("ja")}
      </button>
      <button type="button" onClick={() => svar(false)}>
        {t("nei")}
      </button>
    </section>
  )
}

// Lenken i bunnen av siden. Uten måling er det ingenting å velge, og da vises den ikke.
export function Kapsellenke() {
  const t = useTranslations("felles.kapsler")
  if (!MALENOKKEL) {
    return null
  }
  return (
    <button type="button" className="kapsellenke" onClick={() => window.dispatchEvent(new Event(APNE_KAPSELVALG))}>
      {t("endre")}
    </button>
  )
}
