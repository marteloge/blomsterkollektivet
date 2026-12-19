import { hentKunde, hentMinBonde } from "@lib/bk/api"
import { lagreNavn, loggUt } from "@lib/bk/konto"
import Bondestatus from "@modules/bk/konto/bondestatus"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "Min side" }

export default async function MinSide() {
  const [kunde, bonde] = await Promise.all([hentKunde(), hentMinBonde()])
  if (!kunde) {
    redirect("/logg-inn")
  }

  return (
    <div className="konto-smal">
      <h1>Min side</h1>
      <p className="konto-ingress">Innlogget som {kunde.email}</p>

      <section>
        <h2>Om deg</h2>
        <Skjema handling={lagreNavn} knapp="Lagre" kontur>
          <div className="konto-rad">
            <Felt
              tittel="Fornavn"
              name="fornavn"
              autoComplete="given-name"
              defaultValue={kunde.first_name ?? ""}
              required
            />
            <Felt
              tittel="Etternavn"
              name="etternavn"
              autoComplete="family-name"
              defaultValue={kunde.last_name ?? ""}
              required
            />
          </div>
        </Skjema>
      </section>

      <section>
        <h2>Blomsterbonde</h2>
        <Bondestatus bonde={bonde} />
      </section>

      <form action={loggUt}>
        <button className="lenke konto-loggut">Logg ut</button>
      </form>
    </div>
  )
}
