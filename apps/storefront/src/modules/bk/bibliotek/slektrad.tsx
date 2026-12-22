import { slektsadresse } from "@lib/bk/nettsted"
import { Slektkort } from "@lib/bk/typer"
import { useTranslations } from "next-intl"
import Link from "next/link"

// Slektene øverst i plantebiblioteket, hver med et blomsterhode, navnet og hvor mange sorter den har.
// Bildet er pynt ved siden av navnet, så det har tom alt-tekst.
export default function Slektrad({ slekter }: { slekter: Slektkort[] }) {
  const t = useTranslations("bibliotek")
  if (!slekter.length) {
    return null
  }
  return (
    <nav className="bib-slekter" aria-label={t("sok.slekter")}>
      <ul>
        {slekter.map((slekt) => (
          <li key={slekt.handle}>
            <Link href={slektsadresse(slekt.handle)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {slekt.portrett ? <img src={slekt.portrett} alt="" /> : <span className="bib-utenbilde" />}
              <span>
                <b>{slekt.navn}</b>
                <span className="bib-tall">{t("antallSorter", { antall: slekt.antall_sorter })}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
