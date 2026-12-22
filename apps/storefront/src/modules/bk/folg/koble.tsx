"use client"

import { useTranslations } from "next-intl"
import Link from "next/link"
import { useState, useTransition } from "react"
import { kobleKontoen } from "./handlinger"

// SIDEN FRA LENKEN «Koble varslene til kontoen din». Å åpne siden kobler ingenting: e-postprogram og lenkeskannere
// åpner lenker av seg selv. Hun trykker på knappen, og da kobles kontoen til varslene til adressen.
export default function Koble({ lenke }: { lenke: string }) {
  const t = useTranslations("folg.koble")
  const [svar, settSvar] = useState<"klar" | "koblet" | string>("klar")
  const [venter, startOverforing] = useTransition()

  const koble = () =>
    startOverforing(async () => {
      const resultat = await kobleKontoen(lenke)
      settSvar("feil" in resultat ? resultat.feil : "koblet")
    })

  if (svar === "koblet") {
    return (
      <div className="vs vs-ugyldig" aria-live="polite">
        <h1>{t("ferdig")}</h1>
        <p>{t("ferdigLinje")}</p>
        <Link className="knapp" href="/konto/varsler">
          {t("tilVarsler")}
        </Link>
      </div>
    )
  }
  return (
    <div className="vs vs-ugyldig" aria-live="polite">
      <h1>{t("tittel")}</h1>
      <p>{svar === "klar" ? t("linje") : svar}</p>
      {svar === "klar" && (
        <button type="button" className="knapp" disabled={venter} onClick={koble}>
          {t("knapp")}
        </button>
      )}
    </div>
  )
}
