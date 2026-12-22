"use client"

import { avmeldVurderingsepost } from "@lib/bk/vurdering"
import { useTranslations } from "next-intl"
import { useState, useTransition } from "react"

// Knappen som melder av e-postene om vurderinger.
export default function Avmelding({ lenke }: { lenke: string }) {
  const t = useTranslations("vurdering.av")
  const [ferdig, settFerdig] = useState(false)
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  if (ferdig) {
    return (
      <p role="status" tabIndex={-1}>
        {t("ferdig")}
      </p>
    )
  }
  return (
    <>
      <p>{t("tekst")}</p>
      {feil && <p role="alert">{feil}</p>}
      <button
        type="button"
        className="knapp"
        disabled={venter}
        onClick={() =>
          start(async () => {
            const svar = await avmeldVurderingsepost(lenke)
            if ("feil" in svar) {
              settFeil(svar.feil)
            } else {
              settFerdig(true)
            }
          })
        }
      >
        {t("knapp")}
      </button>
    </>
  )
}
