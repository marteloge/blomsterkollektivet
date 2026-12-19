import { sokOmDropp } from "@lib/bk/bonde"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Felt, Skjema, Tekstfelt } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Søk om nytt dropp" }

export default async function NyttDropp() {
  await krevBonde("/bonde/dropp/ny")
  return (
    <div className="konto-smal">
      <Link className="tilbake" href="/bonde">
        <svg viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M32 8H1M8 1 1 8l7 7" />
        </svg>
        Bondens side
      </Link>
      <h1>Søk om nytt dropp</h1>
      <p className="konto-ingress">
        Fortell kort hva droppet skal være. Når søknaden er godkjent, setter du opp droppet selv.
      </p>
      <Skjema handling={sokOmDropp} knapp="Send søknaden">
        <Felt tittel="Navn på droppet" name="navn" minLength={2} maxLength={60} required />
        <Tekstfelt
          tittel="Hva skal droppet inneholde"
          name="innhold"
          maxLength={2000}
          hjelp="Sorter, omtrent hvor mange plugger, og om det blir ferdige pakker."
        />
        <Felt tittel="Når sendes det" name="sendes" maxLength={60} required placeholder="April 2027" />
      </Skjema>
    </div>
  )
}
