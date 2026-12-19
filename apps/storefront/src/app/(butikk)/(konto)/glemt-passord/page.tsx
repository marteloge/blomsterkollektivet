import { glemtPassord } from "@lib/bk/konto"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Glemt passord" }

export default function GlemtPassord() {
  return (
    <div className="konto-smal">
      <h1>Glemt passord</h1>
      <p className="konto-ingress">Skriv e-postadressen din, så sender vi en lenke der du velger et nytt.</p>
      <Skjema handling={glemtPassord} knapp="Send lenke">
        <Felt tittel="E-postadresse" name="epost" type="email" autoComplete="email" required />
      </Skjema>
      <p className="konto-lenker">
        <Link className="lenke" href="/logg-inn">
          Tilbake til innlogging
        </Link>
      </p>
    </div>
  )
}
