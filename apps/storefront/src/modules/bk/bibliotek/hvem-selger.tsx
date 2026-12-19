import { SelgesI } from "@lib/bk/typer"
import { dato } from "@modules/bk/felles/format"
import Link from "next/link"

// Om droppet er åpent nå eller kommer, og når. Månedsnavn skrives med liten bokstav midt i en setning.
const status = (dropp: SelgesI) => {
  const linjer: string[] = []
  if (dropp.status === "apent") {
    linjer.push("Åpent nå")
    if (dropp.frist_at) {
      linjer.push(`Bestill innen ${dato(dropp.frist_at)}`)
    }
  } else if (dropp.status === "kommer" || dropp.status === "planlagt") {
    linjer.push(dropp.apner_at ? `Åpner ${dato(dropp.apner_at)}` : "Kommer")
  }
  if (dropp.sendes) {
    linjer.push(`Sendes ${dropp.sendes.charAt(0).toLowerCase()}${dropp.sendes.slice(1)}`)
  }
  return linjer.join(" · ")
}

// Droppene der sorten, eller en sort fra slekten, selges nå eller snart. navn er sortens eller slektens navn.
export default function HvemSelger({ selgesI, navn }: { selgesI: SelgesI[]; navn: string }) {
  return (
    <section className="bib-hvem" aria-labelledby="bib-hvem">
      <h2 id="bib-hvem">Dropp med {navn}</h2>
      {selgesI.length ? (
        <ul className="bib-selgere">
          {selgesI.map((dropp) => (
            <li key={dropp.dropp}>
              <Link href={`/dropp/${dropp.dropp}`}>
                <b className="bib-droppnavn">{dropp.navn}</b>
                {dropp.bonde && <span> fra {dropp.bonde.merke}</span>}
                <span className="bib-status">{status(dropp)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="bib-ingen">Ingen dropp selger {navn} akkurat nå.</p>
      )}
    </section>
  )
}
