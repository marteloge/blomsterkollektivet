import { Bondekort } from "@lib/bk/api"
import { bondeadresse } from "@lib/bk/nettsted"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import Link from "next/link"

// Bøndene som kort med portrett, merke, hvem og hvor, og omtalen. Hvert kort lenker til bondens side.
// Brukes på /bonde og på «Om oss». Utseendet står under .bonder i kommer.css.
export default function Bondeliste({ bonder }: { bonder: Bondekort[] }) {
  return (
    <ul className="bonder">
      {bonder.map((bonde) => (
        <li key={bonde.handle}>
          <Link href={bondeadresse(bonde.handle)}>
            {bonde.bilde && (
              <span className="portrett">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bonde.bilde} alt="" style={utsnitt(bonde)} />
              </span>
            )}
            <span>
              <b>{bonde.merke}</b>
              <span className="hvor">
                {bonde.navn}, {bonde.sted}
              </span>
              {bonde.omtale && <p>{bonde.omtale}</p>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
