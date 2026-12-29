"use client"

import type { Adresseforslag } from "@lib/bk/adressesok"
import { useTranslations } from "next-intl"
import { KeyboardEvent, useEffect, useId, useRef, useState } from "react"

// ADRESSEFELTET I KASSEN med forslag fra Kartverket (Marte 2026-12-29). Mens kunden skriver, spør feltet vår egen
// rute (app/adressesok/route.ts), aldri Kartverket direkte. Forslagene er bare en hjelp: feltet er et vanlig
// tekstfelt med navn, required og autofyll som før, og hun kan alltid skrive videre uten å velge. Feiler oppslaget,
// er det tregt eller finner det ingenting, vises ingen liste og ingen feil.
// Tastaturet følger valget med søk (bonde/sokevalg.tsx): pilene flytter, Enter velger og Escape lukker. Ingen
// forslag er merket før hun bruker pilene, så Enter tar ikke det første forslaget over det hun har skrevet. Mens
// listen er åpen, sender Enter aldri skjemaet.

// Så lenge venter feltet etter siste tastetrykk før det spør.
const PAUSE = 250
const MIN_TEGN = 3

export default function Adressefelt(props: {
  etikett: string
  startverdi: string
  // Fyller postnummer og poststed og flytter fokus videre. Feltet selv har da fått adressen.
  velg: (forslag: Adresseforslag) => void
}) {
  const id = useId()
  const t = useTranslations("kasse.levering")
  const [tekst, settTekst] = useState(props.startverdi)
  const [forslag, settForslag] = useState<Adresseforslag[]>([])
  const [apen, settApen] = useState(false)
  // -1: ingen er merket.
  const [aktiv, settAktiv] = useState(-1)
  const felt = useRef<HTMLInputElement>(null)
  const tidtaker = useRef<ReturnType<typeof setTimeout>>(undefined)
  const kall = useRef<AbortController>(undefined)

  // Avbryter det som venter. Et svar som kommer etter at hun har skrevet videre, skal ikke vises.
  const stopp = () => {
    clearTimeout(tidtaker.current)
    kall.current?.abort()
  }
  useEffect(() => stopp, [])

  const lukk = () => {
    settApen(false)
    settAktiv(-1)
  }

  const sokEtter = (verdi: string) => {
    stopp()
    if (verdi.trim().length < MIN_TEGN) {
      settForslag([])
      lukk()
      return
    }
    tidtaker.current = setTimeout(async () => {
      const kontroll = new AbortController()
      kall.current = kontroll
      try {
        const svar = await fetch(`/adressesok?q=${encodeURIComponent(verdi.trim())}`, { signal: kontroll.signal })
        const liste: Adresseforslag[] = svar.ok ? await svar.json() : []
        settForslag(liste)
        settAktiv(-1)
        // Listen åpnes bare mens hun står i feltet.
        settApen(liste.length > 0 && document.activeElement === felt.current)
      } catch {
        // Avbrutt eller uten nett: feltet er et vanlig tekstfelt.
        if (!kontroll.signal.aborted) {
          settForslag([])
          lukk()
        }
      }
    }, PAUSE)
  }

  const ta = (valgt: Adresseforslag) => {
    stopp()
    settTekst(valgt.adresse)
    settForslag([])
    lukk()
    props.velg(valgt)
  }

  useEffect(() => {
    if (apen && aktiv >= 0) {
      document.getElementById(`${id}-${aktiv}`)?.scrollIntoView({ block: "nearest" })
    }
  }, [apen, aktiv, id])

  const tast = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!forslag.length) {
        return
      }
      e.preventDefault()
      if (!apen) {
        settApen(true)
        settAktiv(e.key === "ArrowDown" ? 0 : forslag.length - 1)
      } else {
        settAktiv((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + forslag.length) % forslag.length)
      }
    } else if (e.key === "Enter" && apen) {
      e.preventDefault()
      if (forslag[aktiv]) {
        ta(forslag[aktiv])
      } else {
        lukk()
      }
    } else if (e.key === "Escape" && apen) {
      e.preventDefault()
      e.stopPropagation()
      lukk()
    }
  }

  const vis = (f: Adresseforslag) => `${f.adresse}, ${f.postnummer} ${f.poststed}`

  return (
    <div className="kasse-felt hel kasse-adresse">
      <label htmlFor={id}>{props.etikett}</label>
      <div className="kasse-adressefelt">
        <input
          ref={felt}
          id={id}
          name="adresse"
          autoComplete="street-address"
          required
          maxLength={200}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={apen}
          aria-controls={`${id}-liste`}
          aria-activedescendant={apen && aktiv >= 0 ? `${id}-${aktiv}` : undefined}
          value={tekst}
          onChange={(e) => {
            settTekst(e.target.value)
            sokEtter(e.target.value)
          }}
          onKeyDown={tast}
          onBlur={lukk}
        />
        <div className="kasse-forslag" hidden={!apen}>
          <ul id={`${id}-liste`} role="listbox" aria-label={t("adresseForslag")}>
            {forslag.map((f, i) => (
              <li
                key={`${f.adresse}|${f.postnummer}`}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === aktiv}
                // Uten standardhandlingen mister feltet ikke fokus, og listen står til trykket er ferdig.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => ta(f)}
                onMouseEnter={() => settAktiv(i)}
              >
                {vis(f)}
              </li>
            ))}
          </ul>
          <p className="kasse-kilde">{t("adresseKilde")}</p>
        </div>
      </div>
      <span className="kasse-skjult" role="status">
        {apen ? t("adresseAntall", { antall: forslag.length }) : ""}
      </span>
    </div>
  )
}
