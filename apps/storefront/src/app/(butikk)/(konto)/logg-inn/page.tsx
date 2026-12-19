import { harGoogle, hentKunde } from "@lib/bk/api"
import { trygg } from "@lib/bk/innlogging"
import { loggInn, loggInnMedGoogle } from "@lib/bk/konto"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "Logg inn" }

const MELDINGER: Record<string, string> = {
  passord: "Passordet er endret. Logg inn med det nye.",
  google: "Innloggingen med Google gikk ikke. Prøv igjen, eller logg inn med e-post og passord.",
  finnes:
    "Det finnes allerede en konto med e-postadressen du bruker hos Google. Logg inn med e-post og passord i stedet.",
}

export default async function LoggInn(props: { searchParams: Promise<{ neste?: string; melding?: string }> }) {
  const { neste, melding } = await props.searchParams
  const [kunde, google] = await Promise.all([hentKunde(), harGoogle()])
  if (kunde) {
    redirect(trygg(neste))
  }
  const videre = neste ? `?neste=${encodeURIComponent(neste)}` : ""

  return (
    <div className="konto-smal">
      <h1>Logg inn</h1>
      {melding && MELDINGER[melding] && (
        <p className="konto-ok" role="status">
          {MELDINGER[melding]}
        </p>
      )}
      <Skjema handling={loggInn} knapp="Logg inn">
        <input type="hidden" name="neste" value={neste ?? ""} />
        <Felt tittel="E-postadresse" name="epost" type="email" autoComplete="email" required />
        <Felt tittel="Passord" name="passord" type="password" autoComplete="current-password" required />
      </Skjema>
      {google && (
        <Skjema handling={loggInnMedGoogle} knapp="Fortsett med Google" kontur>
          <input type="hidden" name="neste" value={neste ?? ""} />
        </Skjema>
      )}
      <p className="konto-lenker">
        <Link className="lenke" href={`/ny-konto${videre}`}>
          Lag ny konto
        </Link>
        <Link className="lenke" href="/glemt-passord">
          Glemt passordet?
        </Link>
      </p>
    </div>
  )
}
