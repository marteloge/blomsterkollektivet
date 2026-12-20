"use client"

import { sokOmDropp } from "@lib/bk/bonde"
import { Sortforslag, Valgbarart } from "@lib/bk/typer"
import { flere } from "@modules/bk/felles/format"
import { FormEvent, useState, useTransition } from "react"
import { Kryss, Linje, Portrett, Sortnavn, Tall } from "./felter"
import Sortvelger, { Sortvalg } from "./sortvelger"

// SØKNADEN OM ET DROPP: navnet, når det sendes, sortene med omtrent hvor mange plugger hun har av hver, og planen
// for pris, sending og pakking med egne ord (Marte 2026-12-20). Det er det administrator trenger for å svare.
// Sortene velges i nettleseren, så skjemaet sendes som et objekt og ikke som skjemadata.

const nokkelFor = (del: { art: string; sort: string }) => `${del.art}/${del.sort}`

type Valgt = Sortvalg & { antall: number }

export default function Soknadsskjema(props: { forslag: Sortforslag[]; arter: Valgbarart[] }) {
  const [navn, settNavn] = useState("")
  const [sendes, settSendes] = useState("")
  const [prising, settPrising] = useState("")
  const [sending, settSending] = useState("")
  const [pakking, settPakking] = useState("")
  const [innhold, settInnhold] = useState("")
  const [sorter, settSorter] = useState<Valgt[]>([])
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, startVent] = useTransition()

  // Funksjonsformen, fordi flere sorter kan legges til i ett trykk, og et nytt forslag legges til rett etter at
  // skjemaet for det er lukket. Antallet starter på 0: hun fyller det ut om hun vet det.
  const leggTil = (valg: Sortvalg) => {
    settFeil(null)
    settSorter((alle) => (alle.some((s) => nokkelFor(s) === nokkelFor(valg)) ? alle : [...alle, { ...valg, antall: 0 }]))
  }
  const taBort = (sort: { art: string; sort: string }) =>
    settSorter((alle) => alle.filter((s) => nokkelFor(s) !== nokkelFor(sort)))

  const plugger = sorter.reduce((sum, s) => sum + s.antall, 0)

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sorter.length === 0 && !innhold.trim()) {
      settFeil("Velg minst én sort, eller skriv hva droppet skal inneholde nederst i skjemaet.")
      return
    }
    settFeil(null)
    startVent(async () => {
      // Går det bra, sender handlingen henne videre til søknaden, og det kommer ikke noe svar hit.
      const svar = await sokOmDropp({
        navn,
        sendes,
        prising,
        sending,
        pakking,
        innhold,
        sorter: sorter.map(({ art, sort, antall }) => ({ art, sort, antall })),
      })
      if (svar && "feil" in svar) {
        settFeil(svar.feil)
      }
    })
  }

  return (
    <form className="konto-skjema bonde-soknad" onSubmit={send}>
      <div className="bonde-felter bonde-smal">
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
      </div>

      <section className="bonde-soknadsdel">
        <h2>Sortene</h2>
        <p>Søk opp sortene droppet skal ha. Du kan endre dem når du setter opp droppet.</p>
        <Sortvelger
          valgt={new Set(sorter.map(nokkelFor))}
          leggTil={leggTil}
          forslag={props.forslag}
          arter={props.arter}
        />
        <p className="bonde-undertittel">Sortene i søknaden</p>
        {sorter.length === 0 ? (
          <p>Ingen sorter er valgt ennå.</p>
        ) : (
          <>
            <p className="bonde-hjelp">
              Skriv omtrent hvor mange plugger du har av hver sort. Vet du det ikke ennå, lar du feltet stå tomt.
            </p>
            <ul className="bonde-valgte">
              {sorter.map((valg) => (
                <li key={nokkelFor(valg)}>
                  <Portrett url={valg.bilde} navn={valg.navn} />
                  <Sortnavn navn={valg.navn} venter={valg.venter} />
                  <label className="bonde-antall">
                    <Tall
                      verdi={valg.antall}
                      min={0}
                      max={100000}
                      hele
                      aria-label={`Plugger av ${valg.navn}`}
                      endre={(antall) =>
                        settSorter((alle) => alle.map((s) => (nokkelFor(s) === nokkelFor(valg) ? { ...s, antall } : s)))
                      }
                    />
                    <span>plugger</span>
                  </label>
                  <Kryss hva={valg.navn} trykk={() => taBort(valg)} />
                </li>
              ))}
            </ul>
            <p className="bonde-sum">
              {flere(sorter.length, "sort", "sorter")}
              {plugger > 0 && `, ${flere(plugger, "plugg", "plugger")} til sammen`}.
            </p>
          </>
        )}
      </section>

      <section className="bonde-soknadsdel">
        <h2>Pris, sending og pakking</h2>
        <p>Fortell hvordan du har tenkt å gjøre det. Du setter de nøyaktige prisene når du setter opp droppet.</p>
        <div className="bonde-felter bonde-smal">
          <Linje tittel="Pris" hjelp="Hva pluggene skal koste. For eksempel pris per plugg, og om det blir rabatt ved flere.">
            <textarea rows={3} maxLength={1000} required value={prising} onChange={(e) => settPrising(e.target.value)} />
          </Linje>
          <Linje
            tittel="Sending"
            hjelp="Hvordan du har tenkt å sende. For eksempel hvem som frakter, hvor i landet du sender, og hva frakten koster."
          >
            <textarea rows={3} maxLength={1000} required value={sending} onChange={(e) => settSending(e.target.value)} />
          </Linje>
          <Linje tittel="Pakking" hjelp="Hvordan du har tenkt å pakke pluggene for sending.">
            <textarea rows={3} maxLength={1000} required value={pakking} onChange={(e) => settPakking(e.target.value)} />
          </Linje>
          <Linje
            tittel="Noe mer vi bør vite"
            hjelp="Valgfritt. Har du ikke valgt noen sorter, skriv hva droppet skal inneholde."
          >
            <textarea rows={3} maxLength={1000} value={innhold} onChange={(e) => settInnhold(e.target.value)} />
          </Linje>
        </div>
      </section>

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
