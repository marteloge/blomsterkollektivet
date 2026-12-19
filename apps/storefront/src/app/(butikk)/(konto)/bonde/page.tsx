import { hentSoknader, hentSortforslag } from "@lib/bk/api"
import { settDroppstatus } from "@lib/bk/bonde"
import { Droppstatus } from "@lib/bk/typer"
import { Portrett } from "@modules/bk/bonde/felter"
import { FORSLAGSSTATUS, SOKNADSSTATUS } from "@modules/bk/bonde/tekster"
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

// Bondens side: droppene hennes, søknadene og utkastene som ikke er lagt ut ennå, og sortene hun har foreslått.
export default async function Bondeside() {
  const bonde = await krevBonde("/bonde")
  const [alleSoknader, sortforslag] = await Promise.all([hentSoknader(), hentSortforslag()])
  const soknader = (alleSoknader ?? []).filter((soknad) => soknad.status !== "lagt_ut")
  const forslag = sortforslag?.forslag ?? []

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

      {forslag.length > 0 && (
        <section>
          <h2>Sorter du har foreslått</h2>
          <ul className="konto-dropp">
            {forslag.map((f) => (
              <li key={f.id} className="bonde-forslagsrad">
                <span className="bonde-sorthode">
                  <Portrett url={f.bilde} navn={f.fullt_navn} />
                  <span>
                    {f.status === "godkjent" ? (
                      <Link className="lenke" href={`/blomst/${f.art}/${f.sort}`}>
                        {f.fullt_navn}
                      </Link>
                    ) : (
                      f.fullt_navn
                    )}
                    <small>
                      <i>{f.artsnavn}</i>
                    </small>
                  </span>
                </span>
                <span className="konto-lapp">{FORSLAGSSTATUS[f.status]}</span>
                {f.status === "avvist" && f.merknad && <p className="bonde-merknad">{f.merknad}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
