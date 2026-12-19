"use client"

import { sokISorter } from "@lib/bk/bonde"
import { Sortforslag, Sortinnsending, Sorttreff, Valgbarart } from "@lib/bk/typer"
import { bildeMedRolle } from "@modules/bk/bibliotek/tekster"
import { useEffect, useRef, useState } from "react"
import { Linje, Portrett, Sortnavn } from "./felter"
import Sortforslagsskjema from "./sortforslag"

// SORTVELGEREN i søknaden og oppsettet: søk i plantebiblioteket mens hun skriver, bondens egne forslag som venter,
// og veien til å legge til en sort som mangler. Skjemaet for det åpnes i en boks over siden, så hun ikke mister
// det hun har fylt ut (Marte 2026-12-19).

// En sort hun har valgt. venter er sant når sorten ikke er godkjent i plantebiblioteket ennå.
export type Sortvalg = { art: string; sort: string; navn: string; bilde: string | null; venter: boolean }

type Props = {
  valgt: Set<string>
  leggTil: (valg: Sortvalg) => void
  forslag: Sortforslag[]
  arter: Valgbarart[]
}

// Søket starter når hun har skrevet så mye at treffene sier noe, og ventet et øyeblikk.
const MINST_TEGN = 2
const VENT_MS = 250

const fraForslag = (forslag: Sortforslag): Sortvalg => ({
  art: forslag.art,
  sort: forslag.sort,
  navn: forslag.fullt_navn,
  bilde: forslag.bilde,
  venter: forslag.status !== "godkjent",
})

export default function Sortvelger(props: Props) {
  const [q, settQ] = useState("")
  const [treff, settTreff] = useState<Sorttreff[] | null>(null)
  const [soker, settSoker] = useState(false)
  const [forslag, settForslag] = useState(props.forslag)
  const [arter, settArter] = useState(props.arter)
  const [apen, settApen] = useState(false)
  const klokke = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sisteSok = useRef(0)

  useEffect(() => () => clearTimeout(klokke.current), [])

  // De godkjente finnes i plantebiblioteket, og de avviste kan ikke brukes.
  const ventende = forslag.filter((f) => f.status === "foreslatt")

  const skriv = (tekst: string) => {
    settQ(tekst)
    clearTimeout(klokke.current)
    const nummer = ++sisteSok.current
    const ord = tekst.trim()
    if (ord.length < MINST_TEGN) {
      settTreff(null)
      settSoker(false)
      return
    }
    settSoker(true)
    klokke.current = setTimeout(async () => {
      const svar = await sokISorter(ord)
      // Et tregt svar på et gammelt søk skal ikke skrive over et nyere.
      if (nummer === sisteSok.current) {
        settTreff(svar)
        settSoker(false)
      }
    }, VENT_MS)
  }

  const foreslatt = (nytt: Sortforslag, innsending: Sortinnsending) => {
    settForslag((alle) => [nytt, ...alle])
    // En ny art kan velges til neste sort hun foreslår.
    const nyArt = innsending.ny_art
    if (nyArt && !arter.some((a) => a.handle === nytt.art)) {
      settArter((alle) =>
        [
          ...alle,
          {
            handle: nytt.art,
            latinsk_navn: nyArt.latinsk_navn,
            norsk_navn: nyArt.norsk_navn,
            status: "foreslatt" as const,
            serier: [],
          },
        ].sort((a, b) => a.latinsk_navn.localeCompare(b.latinsk_navn, "nb"))
      )
    }
    settApen(false)
    props.leggTil(fraForslag(nytt))
  }

  const valgknapp = (valg: Sortvalg) =>
    props.valgt.has(`${valg.art}/${valg.sort}`) ? (
      <span className="bonde-valgt">Lagt til</span>
    ) : (
      <button type="button" className="knapp konto-kontur bonde-liten" onClick={() => props.leggTil(valg)}>
        Legg til
      </button>
    )

  return (
    <div className="bonde-sok">
      <Linje tittel="Søk i plantebiblioteket" hjelp="Skriv navnet på sorten, serien eller planten.">
        <input
          type="search"
          value={q}
          maxLength={100}
          autoComplete="off"
          placeholder="For eksempel Banana eller skabiosa"
          onChange={(e) => skriv(e.target.value)}
          onKeyDown={(e) => {
            // Enter skal ikke sende skjemaet rundt. Søket går av seg selv.
            if (e.key === "Enter") {
              e.preventDefault()
            }
          }}
        />
      </Linje>

      {/* Skjermlesere får beskjed om at det søkes, og om hvor mange treff det ble. */}
      <p className="bonde-sokesvar" role="status">
        {soker
          ? "Søker."
          : treff && (treff.length === 0 ? "Fant ingen sorter som passer." : `${treff.length} treff.`)}
      </p>
      {treff && treff.length > 0 && (
        <ul className="bonde-treff">
          {treff.map((sort) => {
            const valg: Sortvalg = {
              art: sort.art.handle,
              sort: sort.handle,
              navn: sort.fullt_navn,
              bilde: bildeMedRolle(sort.bilder, "portrett")?.url ?? null,
              venter: false,
            }
            return (
              <li key={`${valg.art}/${valg.sort}`} className="bonde-kort">
                <Portrett url={valg.bilde} navn={valg.navn} />
                <Sortnavn navn={valg.navn} venter={false} under={sort.art.norsk_navn ?? sort.art.latinsk_navn} />
                {valgknapp(valg)}
              </li>
            )
          })}
        </ul>
      )}

      <p className="bonde-mangler">
        Finner du ikke sorten?{" "}
        <button type="button" className="bonde-tekstknapp" onClick={() => settApen(true)}>
          Legg den til
        </button>
      </p>

      {ventende.length > 0 && (
        <>
          <p className="bonde-undertittel">Sorter du har foreslått</p>
          <ul className="bonde-treff">
            {ventende.map((f) => {
              const valg = fraForslag(f)
              return (
                <li key={f.id} className="bonde-kort">
                  <Portrett url={valg.bilde} navn={valg.navn} />
                  <Sortnavn navn={valg.navn} venter />
                  {valgknapp(valg)}
                </li>
              )
            })}
          </ul>
        </>
      )}

      {apen && (
        <Sortforslagsskjema
          arter={arter}
          // Det hun søkte etter uten å finne, er trolig navnet på sorten hun vil legge til.
          navn={treff?.length === 0 ? q.trim() : ""}
          ferdig={foreslatt}
          avbryt={() => settApen(false)}
        />
      )}
    </div>
  )
}
