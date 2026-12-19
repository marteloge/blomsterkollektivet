import { settNyttPassord } from "@lib/bk/konto"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Nytt passord" }

// Hit kommer man fra lenken i e-posten. Lenken har et engangsbevis og e-postadressen.
export default async function NyttPassord(props: { searchParams: Promise<{ token?: string; email?: string }> }) {
  const { token, email } = await props.searchParams

  return (
    <div className="konto-smal">
      <h1>Nytt passord</h1>
      {token && email ? (
        <Skjema handling={settNyttPassord} knapp="Lagre passordet">
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="epost" value={email} />
          <Felt
            tittel="Nytt passord"
            name="passord"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            hjelp="Minst 8 tegn."
          />
        </Skjema>
      ) : (
        <p className="konto-ingress">
          Lenken mangler noe.{" "}
          <Link className="lenke" href="/glemt-passord">
            Be om en ny
          </Link>
        </p>
      )}
    </div>
  )
}
