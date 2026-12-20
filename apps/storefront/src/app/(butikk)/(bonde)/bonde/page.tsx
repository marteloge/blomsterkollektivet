import { hentSoknader } from "@lib/bk/api"
import { settDroppstatus } from "@lib/bk/bonde"
import { Droppstatus, Soknadsstatus } from "@lib/bk/typer"
import { somListe } from "@modules/bk/bibliotek/tekster"
import { SOKNADSSTATUS } from "@modules/bk/bonde/tekster"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import Link from "next/link"
import "styles/bondeprofil.css"

export const metadata: Metadata = { title: "Bondens sider" }

const STATUS: Record<Droppstatus, string> = {
  planlagt: "Planlagt",
  kommer: "Annonsert",
  apent: "Åpent",
  pakkes: "Pakkes",
  sendt: "Sendt",
}

// Hva som skjer nå, og hva hun selv skal gjøre. Statusen alene sier ikke hvem som har ballen.
const NESTE: Record<Soknadsstatus, string> = {
  soknad: "Søknaden venter på svar fra Blomsterkollektivet.",
  avvist: "Søknaden ble ikke godkjent. Åpne den for å lese svaret.",
  utkast: "Søknaden er godkjent. Sett opp droppet og send det til godkjenning.",
  til_godkjenning: "Droppet er sendt til godkjenning.",
  lagt_ut: "",
}

const dato = (tid: string) => new Date(tid).toLocaleDateString("nb-NO", { day: "numeric", month: "long" })

// Oversikten: droppene hennes, og søknadene og utkastene som ikke er lagt ut ennå.
export default async function Bondeside() {
  const bonde = await krevBonde("/bonde")
  const soknader = ((await hentSoknader()) ?? []).filter((soknad) => soknad.status !== "lagt_ut")
  // Det kundene savner når det mangler: et ansikt, noen ord om henne, og hvem de handler av.
  const mangel = [
    !bonde.bilde && "bilde",
    !bonde.omtale && "tekst om deg",
    !bonde.firmanavn && "navnet på foretaket",
    !bonde.orgnr && "organisasjonsnummer",
    !bonde.epost && "e-post kundene kan skrive til",
  ].filter((del): del is string => !!del)

  return (
    <div className="bonde-oversikt">
      <header className="bonde-topp">
        <div className="bp-kort">
          <span className="bp-portrett">
            {bonde.bilde && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={bonde.bilde} alt="" style={utsnitt(bonde)} />
            )}
          </span>
          <div>
            <h1>{bonde.merke}</h1>
            <p className="konto-ingress">
              {bonde.navn}, {bonde.sted}
            </p>
            <Link className="lenke" href="/bonde/profil">
              Endre profilen
            </Link>
            {mangel.length > 0 && <p className="bp-mangler">Profilen mangler {somListe(mangel)}.</p>}
          </div>
        </div>
        <Link className="knapp" href="/bonde/dropp/ny">
          Søk om nytt dropp
        </Link>
      </header>

      <section>
        <h2>Droppene dine</h2>
        {bonde.dropp.length === 0 && (
          <p className="bonde-tomt">Du har ingen dropp ennå. Et dropp står her når det er lagt ut i butikken.</p>
        )}
        <ul className="bonde-rader">
          {bonde.dropp.map((dropp) => (
            <li key={dropp.handle} className="bonde-rad">
              <div className="bonde-radtekst">
                <h3>{dropp.navn}</h3>
                <p>
                  {dropp.frist_at ? `Bestillingsfrist ${dato(dropp.frist_at)} · ` : ""}
                  Sendes {dropp.sendes.toLowerCase()}
                </p>
              </div>
              <span className="bonde-lapp" data-status={dropp.status}>
                {STATUS[dropp.status]}
              </span>
              <div className="bonde-radknapper">
                <Link className="bonde-tekstknapp" href={`/dropp/${dropp.handle}`}>
                  Se droppet i butikken
                </Link>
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
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Søknader og utkast</h2>
        {soknader.length === 0 && <p className="bonde-tomt">Du har ingen søknader eller utkast.</p>}
        <ul className="bonde-rader">
          {soknader.map((soknad) => (
            <li key={soknad.id} className="bonde-rad">
              <div className="bonde-radtekst">
                <h3>{soknad.navn}</h3>
                <p>Sendes {soknad.sendes.toLowerCase()}</p>
                <p className="bonde-neste">{NESTE[soknad.status]}</p>
              </div>
              <span className="bonde-lapp" data-status={soknad.status}>
                {SOKNADSSTATUS[soknad.status]}
              </span>
              <div className="bonde-radknapper">
                <Link
                  className={soknad.status === "utkast" ? "knapp bonde-liten" : "knapp konto-kontur bonde-liten"}
                  href={`/bonde/dropp/${soknad.id}`}
                >
                  {soknad.status === "utkast" ? "Fortsett oppsettet" : "Åpne"}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
