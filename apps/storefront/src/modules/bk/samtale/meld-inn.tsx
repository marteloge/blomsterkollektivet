"use client"

import { meldInn, type Hvem } from "@lib/bk/samtale"
import { useTranslations } from "next-intl"
import { useActionState } from "react"

// «MELD INN»: sender samtalen til Blomsterkollektivet med en grunn. Ligger i en <details>, så den virker uten JavaScript.
export default function MeldInn({ hvem, id, meldt }: { hvem: Hvem; id: string; meldt: boolean }) {
  const t = useTranslations("samtale.meld")
  const [svar, send, venter] = useActionState(meldInn, null)
  if (meldt || (svar && "sendt" in svar)) {
    return <p className="sa-meldt" role="status">{t("meldt")}</p>
  }
  return (
    <details className="sa-meldinn">
      <summary>{t("knapp")}</summary>
      <form action={send}>
        <input type="hidden" name="hvem" value={hvem} />
        <input type="hidden" name="id" value={id} />
        <label htmlFor={`sa-grunn-${id}`}>{t("grunn")}</label>
        <textarea id={`sa-grunn-${id}`} name="grunn" rows={3} maxLength={1000} required />
        <small>{t("hjelp")}</small>
        {svar && "feil" in svar && (
          <p className="konto-feil" role="alert">
            {svar.feil}
          </p>
        )}
        <button className="knapp konto-kontur" disabled={venter}>
          {t("send")}
        </button>
      </form>
    </details>
  )
}
