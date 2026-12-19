"use client"

import { sokOmDropp } from "@lib/bk/bonde"
import { Sortforslag, Valgbarart } from "@lib/bk/typer"
import { FormEvent, useState, useTransition } from "react"
import { Linje, Portrett, Sortnavn } from "./felter"
import Sortvelger, { Sortvalg } from "./sortvelger"

// SØKNADEN OM ET DROPP: navnet, når det sendes, sortene og det hun vil fortelle med egne ord.
// Sortene velges i nettleseren, så skjemaet sendes som et objekt og ikke som skjemadata.

const nokkelFor = (del: { art: string; sort: string }) => `${del.art}/${del.sort}`

export default function Soknadsskjema(props: { forslag: Sortforslag[]; arter: Valgbarart[] }) {
  const [navn, settNavn] = useState("")
  const [sendes, settSendes] = useState("")
  const [innhold, settInnhold] = useState("")
  const [sorter, settSorter] = useState<Sortvalg[]>([])
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, startVent] = useTransition()

  // Funksjonsformen, fordi et nytt forslag legges til rett etter at skjemaet for det er lukket.
  const leggTil = (valg: Sortvalg) => {
    settFeil(null)
    settSorter((alle) => (alle.some((s) => nokkelFor(s) === nokkelFor(valg)) ? alle : [...alle, valg]))
  }

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sorter.length === 0 && !innhold.trim()) {
      settFeil("Velg minst én sort, eller skriv hva droppet skal inneholde.")
      return
    }
    settFeil(null)
    startVent(async () => {
      // Går det bra, sender handlingen henne videre til søknaden, og det kommer ikke noe svar hit.
      const svar = await sokOmDropp({
        navn,
        sendes,
        innhold,
        sorter: sorter.map(({ art, sort }) => ({ art, sort })),
      })
      if (svar && "feil" in svar) {
        settFeil(svar.feil)
      }
    })
  }

  return (
    <form className="konto-skjema" onSubmit={send}>
      <Linje tittel="Navn på droppet">
        <input value={navn} onChange={(e) => settNavn(e.target.value)} minLength={2} maxLength={60} required />
      </Linje>
      <Linje tittel="Når sendes det" hjelp="Med ord, for eksempel April 2027.">
        <input
          value={sendes}
          onChange={(e) => settSendes(e.target.value)}
          maxLength={60}
          required
          placeholder="April 2027"
        />
      </Linje>

      <section className="bonde-soknadssorter">
        <h2>Sortene</h2>
        <p>Søk opp sortene droppet skal ha. Du kan endre dem når du setter opp droppet.</p>
        <Sortvelger
          valgt={new Set(sorter.map(nokkelFor))}
          leggTil={leggTil}
          forslag={props.forslag}
          arter={props.arter}
        />
        <p className="bonde-undertittel">Sortene i søknaden</p>
        {sorter.length === 0 && <p>Ingen sorter er valgt ennå.</p>}
        <ul className="bonde-treff">
          {sorter.map((valg) => (
            <li key={nokkelFor(valg)} className="bonde-kort">
              <Portrett url={valg.bilde} navn={valg.navn} />
              <Sortnavn navn={valg.navn} venter={valg.venter} />
              <button
                type="button"
                className="bonde-tekstknapp"
                onClick={() => settSorter((alle) => alle.filter((s) => nokkelFor(s) !== nokkelFor(valg)))}
              >
                Ta bort
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Linje
        tittel="Noe mer vi bør vite"
        hjelp="Valgfritt. For eksempel omtrent hvor mange plugger, eller om det blir ferdige pakker. Har du ikke valgt noen sorter, skriv hva droppet skal inneholde."
      >
        <textarea rows={4} maxLength={2000} value={innhold} onChange={(e) => settInnhold(e.target.value)} />
      </Linje>

      {feil && (
        <p className="konto-feil" role="alert">
          {feil}
        </p>
      )}
      <button className="knapp" disabled={venter}>
        Send søknaden
      </button>
    </form>
  )
}
