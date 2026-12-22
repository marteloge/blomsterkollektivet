"use client"

import { useTranslations } from "next-intl"
import { KeyboardEvent, useEffect, useId, useState } from "react"

// ET VALG MED SØK: et tekstfelt som viser valgene som passer mens hun skriver (Marte 2026-12-20). Brukes der listen
// blir lang, som artene i plantebiblioteket. Korte, faste lister, som levetid og måneder, er vanlige nedtrekk.
// Listen står rett under feltet og skyver resten ned, så den ikke klippes av boksen feltet står i.
// Tastaturet følger mønsteret for et søkefelt med liste: pilene flytter, Enter velger, Escape lukker listen.
// Det som er valgt, gjelder til hun velger noe annet. Å skrive i feltet er bare å søke: forlater hun feltet uten
// å velge, står valget hun hadde, der igjen. Ellers ville ett tastetrykk tatt bort valget, og med det feltene
// som hører til valget.

export type Sokevalgvalg = { verdi: string; tekst: string; under?: string }

type Props = {
  tittel: string
  hjelp?: string
  plassholder?: string
  // Skjemaet feltet hører til, når det ikke er det som står rundt.
  form?: string
  valg: Sokevalgvalg[]
  // Valget som alltid står sist, for det som ikke finnes i listen.
  annet?: Sokevalgvalg
  // Verdien som er valgt, eller tom tekst.
  verdi: string
  // sokt er det hun hadde skrevet da hun valgte. Med «annet» er det trolig navnet på det som mangler.
  velg: (verdi: string, sokt: string) => void
}

// Så mange vises om gangen. Resten finner hun ved å skrive mer.
const MAKS = 50

// Små bokstaver uten aksenter, så «echinacea» finner «Echinácea». Æ, ø og å blir ae, o og a, så «sorgeskabiosa»
// finner «Sørgeskabiosa» for den som skriver uten norske bokstaver. Begge sider gjøres om likt.
const enkel = (tekst: string) =>
  tekst
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")

export default function Sokevalg({ tittel, hjelp, plassholder, form, valg, annet, verdi, velg }: Props) {
  const id = useId()
  const t = useTranslations("admin.sokevalg")
  const [tekst, settTekst] = useState(() => valg.find((v) => v.verdi === verdi)?.tekst ?? "")
  const [apen, settApen] = useState(false)
  const [aktiv, settAktiv] = useState(0)
  // Sant fra hun skriver i feltet til hun velger eller forlater det. Da er teksten et søk, ikke navnet på valget.
  const [soker, settSoker] = useState(false)

  // Når hun ikke søker, står navnet på valget i feltet, og hele listen vises.
  const ord = soker ? enkel(tekst).split(/\s+/).filter(Boolean) : []
  const treff = valg.filter((v) => {
    const hoy = enkel(`${v.tekst} ${v.under ?? ""}`)
    return ord.every((o) => hoy.includes(o))
  })
  const vist = [...treff.slice(0, MAKS), ...(annet ? [annet] : [])]

  useEffect(() => {
    if (apen) {
      document.getElementById(`${id}-${aktiv}`)?.scrollIntoView({ block: "nearest" })
    }
  }, [apen, aktiv, id])

  const ta = (valgt: Sokevalgvalg) => {
    const sokt = soker ? tekst.trim() : ""
    settTekst(valgt.tekst)
    settSoker(false)
    settApen(false)
    velg(valgt.verdi, sokt)
  }

  // Åpner listen med det som er valgt, merket. Uten dette sto merket der det sto sist listen var åpen.
  const apne = () => {
    if (!apen) {
      settAktiv(Math.max(0, vist.findIndex((v) => v.verdi === verdi)))
      settApen(true)
    }
  }

  const forlat = () => {
    settApen(false)
    if (soker) {
      settSoker(false)
      // Valget står. Hadde hun ikke valgt noe, står det hun skrev, så hun ser hva hun lette etter.
      const valgt = [...valg, ...(annet ? [annet] : [])].find((v) => v.verdi === verdi)
      if (valgt) {
        settTekst(valgt.tekst)
      }
    }
  }

  const tast = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      if (!apen) {
        apne()
      } else {
        settAktiv((i) => Math.max(0, Math.min(vist.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))))
      }
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (apen && vist[aktiv]) {
        ta(vist[aktiv])
      }
    } else if (e.key === "Escape" && apen) {
      // Escape lukker bare listen. Uten dette lukket den også boksen feltet står i.
      e.preventDefault()
      e.stopPropagation()
      settApen(false)
    }
  }

  return (
    <div className="konto-felt bonde-sokevalg">
      <label htmlFor={id}>{tittel}</label>
      <input
        id={id}
        form={form}
        role="combobox"
        aria-expanded={apen}
        aria-controls={`${id}-liste`}
        aria-autocomplete="list"
        aria-activedescendant={apen && vist[aktiv] ? `${id}-${aktiv}` : undefined}
        autoComplete="off"
        placeholder={plassholder}
        value={tekst}
        onChange={(e) => {
          settTekst(e.target.value)
          settSoker(true)
          settApen(true)
          settAktiv(0)
        }}
        onFocus={apne}
        onClick={apne}
        onBlur={forlat}
        onKeyDown={tast}
      />
      {apen && (
        <ul id={`${id}-liste`} role="listbox" aria-label={tittel} className="bonde-sokevalgliste">
          {vist.map((v, i) => (
            <li
              key={v.verdi}
              id={`${id}-${i}`}
              role="option"
              aria-selected={v.verdi === verdi}
              data-aktiv={i === aktiv || undefined}
              data-annet={v === annet || undefined}
              // mousedown, og uten standardhandlingen: ellers mister feltet fokus og listen lukkes før trykket teller.
              onMouseDown={(e) => {
                e.preventDefault()
                ta(v)
              }}
              onMouseEnter={() => settAktiv(i)}
            >
              <span>{v.tekst}</span>
              {v.under && <small>{v.under}</small>}
            </li>
          ))}
          {treff.length > MAKS && <li className="bonde-sokevalgmer">{t("skrivMer")}</li>}
        </ul>
      )}
      {hjelp && <small>{hjelp}</small>}
    </div>
  )
}
