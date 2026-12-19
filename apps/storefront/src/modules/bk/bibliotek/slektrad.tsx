import { slektsadresse } from "@lib/bk/nettsted"
import { Slektkort } from "@lib/bk/typer"
import { flere } from "@modules/bk/felles/format"
import Link from "next/link"

// Slektene øverst i plantebiblioteket, hver med et blomsterhode, navnet og hvor mange sorter den har.
// Bildet er pynt ved siden av navnet, så det har tom alt-tekst.
export default function Slektrad({ slekter }: { slekter: Slektkort[] }) {
  if (!slekter.length) {
    return null
  }
  return (
    <nav className="bib-slekter" aria-label="Slektene i plantebiblioteket">
      <ul>
        {slekter.map((slekt) => (
          <li key={slekt.handle}>
            <Link href={slektsadresse(slekt.handle)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {slekt.portrett ? <img src={slekt.portrett} alt="" /> : <span className="bib-utenbilde" />}
              <span>
                <b>{slekt.navn}</b>
                <span className="bib-tall">{flere(slekt.antall_sorter, "sort", "sorter")}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
