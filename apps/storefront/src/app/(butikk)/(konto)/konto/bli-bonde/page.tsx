import { hentKunde, hentMinBonde } from "@lib/bk/api"
import { sokOmBonde } from "@lib/bk/konto"
import Bondestatus from "@modules/bk/konto/bondestatus"
import { Felt, Skjema, Tekstfelt } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "Bli bonde" }

export default async function BliBonde() {
  const [kunde, bonde] = await Promise.all([hentKunde(), hentMinBonde()])
  if (!kunde) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/konto/bli-bonde")}`)
  }

  return (
    <div className="konto-smal">
      <Link className="tilbake" href="/konto">
        <svg viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M32 8H1M8 1 1 8l7 7" />
        </svg>
        Min side
      </Link>
      <h1>Bli bonde</h1>
      {bonde ? (
        <div className="konto-ingress">
          <Bondestatus bonde={bonde} />
        </div>
      ) : (
        <>
          <p className="konto-ingress">
            Blomsterkollektivet er en felles nettbutikk for blomsterbønder. Søknaden blir lest av et menneske før du
            kan legge ut dropp.
          </p>
          <Skjema handling={sokOmBonde} knapp="Send søknaden">
            <Felt
              tittel="Navnet du selger under"
              name="merke"
              minLength={2}
              maxLength={60}
              required
              hjelp="For eksempel navnet på gården eller blomsterbedriften. Det blir også adressen til siden din, og kan ikke endres etterpå."
            />
            <div className="konto-rad">
              <Felt
                tittel="Navnet ditt"
                name="navn"
                maxLength={60}
                defaultValue={kunde.first_name ?? ""}
                required
                hjelp="Slik kundene ser det."
              />
              <Felt tittel="Sted" name="sted" maxLength={60} required />
            </div>
            <Tekstfelt tittel="Om deg og det du dyrker" name="omtale" maxLength={600} hjelp="Valgfritt." />
            <Felt
              tittel="Instagram"
              name="instagram"
              maxLength={200}
              hjelp="Valgfritt. Brukernavnet, eller lim inn adressen til profilen."
            />
          </Skjema>
        </>
      )}
    </div>
  )
}
