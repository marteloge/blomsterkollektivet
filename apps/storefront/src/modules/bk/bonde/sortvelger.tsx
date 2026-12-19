"use client"

import { sokISorter } from "@lib/bk/bonde"
import { Sortforslag, Sortinnsending, Sorttreff, Valgbarart } from "@lib/bk/typer"
import { bildeMedRolle } from "@modules/bk/bibliotek/tekster"
import { useState, useTransition } from "react"
import { Linje, Portrett, Sortnavn } from "./felter"
import Sortforslagsskjema from "./sortforslag"

// SORTVELGEREN i søknaden og oppsettet: søk i plantebiblioteket, bondens egne forslag som venter, og skjemaet for å
// legge til en sort som mangler. Skjemaet åpnes på samme side, så hun ikke mister det hun har fylt ut.

// En sort hun har valgt. venter er sant når sorten ikke er godkjent i plantebiblioteket ennå.
export type Sortvalg = { art: string; sort: string; navn: string; bilde: string | null; venter: boolean }

type Props = {
  valgt: Set<string>
  leggTil: (valg: Sortvalg) => void
  forslag: Sortforslag[]
  arter: Valgbarart[]
}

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
  const [soker, startSok] = useTransition()
  const [forslag, settForslag] = useState(props.forslag)
  const [arter, settArter] = useState(props.arter)
  const [apen, settApen] = useState(false)

  // De godkjente finnes i plantebiblioteket, og de avviste kan ikke brukes.
  const ventende = forslag.filter((f) => f.status === "foreslatt")

  const sok = () => startSok(async () => settTreff(await sokISorter(q)))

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
      <button type="button" className="bonde-tekstknapp" onClick={() => props.leggTil(valg)}>
        Legg til
      </button>
    )

  return (
    <div className="bonde-sok">
      <div className="bonde-sokefelt">
        <Linje tittel="Søk i plantebiblioteket">
          <input
            type="search"
            value={q}
            maxLength={100}
            onChange={(e) => settQ(e.target.value)}
            onKeyDown={(e) => {
              // Enter søker i stedet for å sende skjemaet rundt.
              if (e.key === "Enter") {
                e.preventDefault()
                sok()
              }
            }}
          />
        </Linje>
        <button type="button" className="knapp konto-kontur" disabled={soker || !q.trim()} onClick={sok}>
          Søk
        </button>
      </div>
      {treff && treff.length === 0 && <p className="bonde-sokesvar">Fant ingen sorter.</p>}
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
                <Sortnavn navn={valg.navn} venter={false} />
                {valgknapp(valg)}
              </li>
            )
          })}
        </ul>
      )}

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

      {apen ? (
        <Sortforslagsskjema arter={arter} ferdig={foreslatt} avbryt={() => settApen(false)} />
      ) : (
        <p className="bonde-mangler">
          Finner du ikke sorten?{" "}
          <button type="button" className="bonde-tekstknapp" onClick={() => settApen(true)}>
            Legg den til
          </button>
        </p>
      )}
    </div>
  )
}
