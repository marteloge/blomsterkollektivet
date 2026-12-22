"use client"

import { startProvePro } from "@lib/bk/niva-handling"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

// «Prøv Pro gratis». Starter prøven i Medusa og henter siden på nytt, så nivået og prøvetiden står der.
// En feil (prøven er brukt) vises under knappen, på språket hun leser på.
export default function ProvPro() {
  const t = useTranslations("admin.abonnement.prove")
  const router = useRouter()
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, settVenter] = useState(false)
  const [, overgang] = useTransition()

  const prov = async () => {
    settVenter(true)
    settFeil(null)
    const svar = await startProvePro()
    if ("feil" in svar) {
      settFeil(svar.feil)
      settVenter(false)
      return
    }
    overgang(() => router.refresh())
  }

  return (
    <div className="abo-provknapp">
      <button type="button" className="knapp" disabled={venter} onClick={prov}>
        {venter ? t("starter") : t("knapp")}
      </button>
      <p className="abo-liten">{t("enGang")}</p>
      {feil && (
        <p className="abo-feil" role="alert">
          {feil}
        </p>
      )}
    </div>
  )
}
