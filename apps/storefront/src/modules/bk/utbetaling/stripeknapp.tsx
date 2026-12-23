"use client"

import { apneStripeOversikt, kobleTilStripe } from "@lib/bk/utbetaling"
import { useTranslations } from "next-intl"
import { useState } from "react"

// Knappene som sender bonden til Stripe: «Koble til Stripe» og «Fortsett hos Stripe» (skjemaet), og «Åpne oversikten
// hos Stripe». Lenken lages først når hun trykker, fordi den bare varer noen minutter. Knappen er av mens lenken
// lages, så et dobbelt trykk sender bare ett kall. En feil vises under knappen.
export default function Stripeknapp({
  hva,
  tekst,
  kontur = false,
}: {
  hva: "skjema" | "oversikt"
  tekst: string
  kontur?: boolean
}) {
  const t = useTranslations("admin.utbetaling")
  const [venter, settVenter] = useState(false)
  const [feil, settFeil] = useState<string | null>(null)

  const trykk = async () => {
    settVenter(true)
    settFeil(null)
    const svar = hva === "skjema" ? await kobleTilStripe() : await apneStripeOversikt()
    if ("feil" in svar) {
      settFeil(svar.feil)
      settVenter(false)
      return
    }
    window.location.assign(svar.url)
  }

  return (
    <>
      <button type="button" className={kontur ? "knapp kontur" : "knapp"} disabled={venter} aria-busy={venter} onClick={trykk}>
        {venter ? t("sender") : tekst}
      </button>
      {feil && (
        <p className="utb-feil" role="alert">
          {feil}
        </p>
      )}
    </>
  )
}
