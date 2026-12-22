"use client"

import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { FormEvent, useEffect, useRef, useState } from "react"
import { adresse, filterparametre, Soketilstand } from "./sok"

// Søkefeltet er et vanlig skjema, så det virker uten JavaScript. Med JavaScript skiftes adressen mens man skriver,
// og treffene følger etter uten at siden lastes på nytt.
export default function Sokefelt({ tilstand }: { tilstand: Soketilstand }) {
  const t = useTranslations("bibliotek")
  const router = useRouter()
  const [verdi, settVerdi] = useState(tilstand.q)
  // Det siste vi la i adressen. Treff som kommer tilbake fra det, skal ikke overskrive det man har skrevet siden.
  const sendt = useRef(tilstand.q)
  // Filtrene kan endres mens tidtakeren går. Da skal søket ta med de nye.
  const forrige = useRef(tilstand)
  useEffect(() => {
    forrige.current = tilstand
  })

  const sok = (tekst: string) => {
    sendt.current = tekst.trim()
    router.replace(adresse({ ...forrige.current, q: sendt.current, side: 1 }), { scroll: false })
  }

  // Når søket endres utenfra (Nullstill, tilbakeknappen), følger feltet med.
  useEffect(() => {
    if (tilstand.q !== sendt.current) {
      sendt.current = tilstand.q
      settVerdi(tilstand.q)
    }
  }, [tilstand.q])

  useEffect(() => {
    if (verdi.trim() === sendt.current) {
      return
    }
    const tidtaker = setTimeout(() => sok(verdi), 250)
    return () => clearTimeout(tidtaker)
    // sok leser alltid den nyeste tilstanden gjennom forrige, så den trenger ikke være med her.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verdi])

  const send = (hendelse: FormEvent<HTMLFormElement>) => {
    hendelse.preventDefault()
    sok(verdi)
  }

  return (
    <form className="bib-sok" role="search" method="get" action="/blomst" onSubmit={send}>
      <label className="bib-skjult" htmlFor="bib-q">
        {t("sok.etikett")}
      </label>
      <input
        id="bib-q"
        type="search"
        name="q"
        value={verdi}
        onChange={(hendelse) => settVerdi(hendelse.target.value)}
        placeholder={t("sok.plassholder")}
        autoComplete="off"
        enterKeyHint="search"
      />
      {Object.entries(filterparametre(tilstand)).map(([navn, filter]) => (
        <input key={navn} type="hidden" name={navn} value={filter} />
      ))}
      <button className="knapp" type="submit">
        {t("sok.knapp")}
      </button>
    </form>
  )
}
