import { Sorttreff } from "@lib/bk/typer"
import { stor } from "@modules/bk/felles/format"
import Link from "next/link"
import Kreditering from "./kreditering"
import { bildeMedRolle, portrettAlt, stilkerAlt } from "./tekster"

// Et treff i plantebiblioteket. Samme kort som sortene på droppsiden, men hele kortet er en lenke til sortens side.
// Stilkene viser mest av planten, så de står i kortet når de finnes.
export default function Sortkort({ sort }: { sort: Sorttreff }) {
  const stilker = bildeMedRolle(sort.bilder, "stilker")
  const bilde = stilker ?? bildeMedRolle(sort.bilder, "portrett")
  return (
    <li className="sort bib-kort">
      <div className="bilde">
        {bilde && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bilde.url}
            alt={stilker ? stilkerAlt(sort.fullt_navn) : portrettAlt(sort.fullt_navn)}
            loading="lazy"
          />
        )}
      </div>
      <div className="bib-korttekst">
        {sort.serie && <p className="serie">{sort.serie.navn}</p>}
        <h2>
          <Link className="bib-kortlenke" href={`/blomst/${sort.art.handle}/${sort.handle}`}>
            {sort.navn}
          </Link>
        </h2>
        {sort.farge && <p className="om">{stor(sort.farge)}</p>}
        <p className="bib-artsnavn">
          {sort.art.norsk_navn ?? <i lang="la">{sort.art.latinsk_navn}</i>}
        </p>
        {bilde && <Kreditering bilder={[{ bilde, hva: stilker ? "Stilkene" : "Blomsterhodet" }]} />}
      </div>
    </li>
  )
}
