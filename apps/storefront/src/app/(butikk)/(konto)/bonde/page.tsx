import { hentSoknader } from "@lib/bk/api"
import { settDroppstatus } from "@lib/bk/bonde"
import { Droppstatus } from "@lib/bk/typer"
import { SOKNADSSTATUS } from "@modules/bk/bonde/tekster"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import Link from "next/link"
import "styles/bonde.css"

export const metadata: Metadata = { title: "Bondens side" }

const STATUS: Record<Droppstatus, string> = {
  planlagt: "Planlagt",
  kommer: "Annonsert",
  apent: "Åpent",
  pakkes: "Pakkes",
  sendt: "Sendt",
}

const dato = (tid: string) => new Date(tid).toLocaleDateString("nb-NO", { day: "numeric", month: "long" })

// Bondens side: droppene hennes, og søknadene og utkastene som ikke er lagt ut ennå.
export default async function Bondeside() {
  const bonde = await krevBonde("/bonde")
  const soknader = ((await hentSoknader()) ?? []).filter((soknad) => soknad.status !== "lagt_ut")

  return (
    <div className="konto-bonde">
      <h1>{bonde.merke}</h1>
      <p className="konto-ingress">
        {bonde.navn}, {bonde.sted}
      </p>

      <section>
        <h2>Droppene dine</h2>
        {bonde.dropp.length === 0 && <p>Du har ingen dropp ennå.</p>}
        <ul className="konto-dropp">
          {bonde.dropp.map((dropp) => (
            <li key={dropp.handle} className="bonde-dropprad">
              <span>
                <Link className="lenke" href={`/dropp/${dropp.handle}`}>
                  {dropp.navn}
                </Link>
                <small>
                  {dropp.frist_at ? `Bestillingsfrist ${dato(dropp.frist_at)} · ` : ""}
                  Sendes {dropp.sendes.toLowerCase()}
                </small>
              </span>
              <span className="bonde-droppvalg">
                <span className="konto-lapp">{STATUS[dropp.status]}</span>
                {(dropp.status === "kommer" || dropp.status === "apent") && (
                  <span className="bonde-kort-skjema">
                    <Skjema
                      handling={settDroppstatus}
                      knapp={dropp.status === "kommer" ? "Åpne for bestilling" : "Steng for bestilling"}
                      kontur={dropp.status === "apent"}
                    >
                      <input type="hidden" name="handle" value={dropp.handle} />
                      <input type="hidden" name="status" value={dropp.status === "kommer" ? "apent" : "kommer"} />
                    </Skjema>
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Søknader og utkast</h2>
        {soknader.length === 0 && <p>Du har ingen søknader eller utkast.</p>}
        <ul className="konto-dropp">
          {soknader.map((soknad) => (
            <li key={soknad.id}>
              <span>
                <Link className="lenke" href={`/bonde/dropp/${soknad.id}`}>
                  {soknad.navn}
                </Link>
                <small>Sendes {soknad.sendes.toLowerCase()}</small>
              </span>
              <span className="konto-lapp">{SOKNADSSTATUS[soknad.status]}</span>
            </li>
          ))}
        </ul>
        <p className="bonde-ny">
          <Link className="knapp" href="/bonde/dropp/ny">
            Søk om nytt dropp
          </Link>
        </p>
      </section>
    </div>
  )
}
