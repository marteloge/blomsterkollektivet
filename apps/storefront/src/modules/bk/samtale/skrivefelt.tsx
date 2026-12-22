"use client"

import { sendMelding, type Hvem } from "@lib/bk/samtale"
import { useTranslations } from "next-intl"
import { KeyboardEvent, useActionState } from "react"

// SKRIVEFELTET. Enter lager ny linje, Ctrl/Cmd+Enter sender. Uten JavaScript sendes skjemaet som et vanlig skjema
// (server action). Når meldingen er sendt, får skjemaet ny nøkkel, så feltet er tomt.
export default function Skrivefelt({ hvem, id, til }: { hvem: Hvem; id: string; til: string }) {
  const t = useTranslations("samtale.skriv")
  const [svar, send, venter] = useActionState(sendMelding, null)

  const tast = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      e.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <form key={svar && "sendt" in svar ? svar.sendt : 0} className="sa-skriv" action={send}>
      <input type="hidden" name="hvem" value={hvem} />
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`sa-tekst-${id}`}>{t("etikett", { navn: til })}</label>
      <textarea
        id={`sa-tekst-${id}`}
        name="tekst"
        rows={4}
        maxLength={4000}
        required
        onKeyDown={tast}
        aria-describedby={`sa-hjelp-${id}`}
      />
      {svar && "feil" in svar && (
        <p className="konto-feil" role="alert">
          {svar.feil}
        </p>
      )}
      <div className="sa-skrivbunn">
        <small id={`sa-hjelp-${id}`}>{t("hjelp")}</small>
        <button className="knapp" disabled={venter}>
          {venter ? t("sender") : t("send")}
        </button>
      </div>
    </form>
  )
}
