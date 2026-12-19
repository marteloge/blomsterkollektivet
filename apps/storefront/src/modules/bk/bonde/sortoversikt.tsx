"use client"

import { Sortforslag, Valgbarart } from "@lib/bk/typer"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Portrett } from "./felter"
import Sortforslagsskjema from "./sortforslag"
import { FORSLAGSSTATUS } from "./tekster"

// SIDEN «SORTER»: sortene bonden har foreslått, med svaret på hver av dem, og knappen for å legge til en ny.
// Hun kan legge til en sort her uten å holde på med et dropp.

export default function Sortoversikt(props: { forslag: Sortforslag[]; arter: Valgbarart[] }) {
  const ruter = useRouter()
  const [apen, settApen] = useState(false)

  return (
    <div className="bonde-oversikt">
      <header className="bonde-topp">
        <div>
          <h1>Sorter</h1>
          <p className="konto-ingress">
            Sortene du har foreslått til plantebiblioteket. En sort blir kontrollert før den vises for andre.
          </p>
        </div>
        <button type="button" className="knapp" onClick={() => settApen(true)}>
          Legg til en sort
        </button>
      </header>

      <section>
        <h2>Sorter du har foreslått</h2>
        {props.forslag.length === 0 && (
          <p className="bonde-tomt">
            Du har ikke foreslått noen sorter. Finner du ikke en sort i plantebiblioteket, kan du legge den til.
          </p>
        )}
        <ul className="bonde-rader">
          {props.forslag.map((f) => (
            <li key={f.id} className="bonde-rad">
              <Portrett url={f.bilde} navn={f.fullt_navn} />
              <div className="bonde-radtekst">
                <h3>{f.fullt_navn}</h3>
                <p>
                  <i lang="la">{f.artsnavn}</i>
                </p>
              </div>
              <span className="bonde-lapp" data-status={f.status}>
                {FORSLAGSSTATUS[f.status]}
              </span>
              {f.status === "godkjent" && (
                <div className="bonde-radknapper">
                  <Link className="bonde-tekstknapp" href={`/blomst/${f.slekt}/${f.sort}`}>
                    Se sorten i plantebiblioteket
                  </Link>
                </div>
              )}
              {f.status === "avvist" && f.merknad && <p className="bonde-merknad">{f.merknad}</p>}
            </li>
          ))}
        </ul>
      </section>

      {apen && (
        <Sortforslagsskjema
          arter={props.arter}
          avbryt={() => settApen(false)}
          ferdig={() => {
            settApen(false)
            // Listen og artene hentes på nytt fra Medusa, så det nye forslaget står der.
            ruter.refresh()
          }}
        />
      )}
    </div>
  )
}
