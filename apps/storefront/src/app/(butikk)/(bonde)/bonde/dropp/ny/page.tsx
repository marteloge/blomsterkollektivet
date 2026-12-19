import { hentSortforslag } from "@lib/bk/api"
import Soknadsskjema from "@modules/bk/bonde/soknadsskjema"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"
import Link from "next/link"
import "styles/bonde.css"

export const metadata: Metadata = { title: "Søk om nytt dropp" }

export default async function NyttDropp() {
  await krevBonde("/bonde/dropp/ny")
  const sortforslag = await hentSortforslag()
  return (
    <div className="bonde-side">
      <Link className="tilbake" href="/bonde">
        <svg viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M32 8H1M8 1 1 8l7 7" />
        </svg>
        Droppene dine
      </Link>
      <h1>Søk om nytt dropp</h1>
      <p className="konto-ingress">
        Fortell kort hva droppet skal være. Når søknaden er godkjent, setter du opp droppet selv.
      </p>
      <Soknadsskjema forslag={sortforslag?.forslag ?? []} arter={sortforslag?.arter ?? []} />
    </div>
  )
}
