import { hentKunde } from "@lib/bk/api"
import { trygg } from "@lib/bk/innlogging"
import { lagKonto } from "@lib/bk/konto"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "Ny konto" }

export default async function NyKonto(props: { searchParams: Promise<{ neste?: string }> }) {
  const { neste } = await props.searchParams
  if (await hentKunde()) {
    redirect(trygg(neste))
  }

  return (
    <div className="konto-smal">
      <h1>Ny konto</h1>
      <Skjema handling={lagKonto} knapp="Lag konto">
        <input type="hidden" name="neste" value={neste ?? ""} />
        <div className="konto-rad">
          <Felt tittel="Fornavn" name="fornavn" autoComplete="given-name" required />
          <Felt tittel="Etternavn" name="etternavn" autoComplete="family-name" required />
        </div>
        <Felt tittel="E-postadresse" name="epost" type="email" autoComplete="email" required />
        <Felt
          tittel="Passord"
          name="passord"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          hjelp="Minst 8 tegn."
        />
      </Skjema>
      <p className="konto-lenker">
        <Link className="lenke" href={`/logg-inn${neste ? `?neste=${encodeURIComponent(neste)}` : ""}`}>
          Jeg har konto fra før
        </Link>
      </p>
    </div>
  )
}
