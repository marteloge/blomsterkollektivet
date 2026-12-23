import { droppadresse } from "@lib/bk/nettsted"
import { SelgesI } from "@lib/bk/typer"
import { merkene } from "@modules/bk/felles/bondemerke"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { Formaterer, Oversetter } from "./tekster"

// Om droppet er åpent nå eller kommer, og når. Månedsnavn skrives med liten bokstav midt i en setning.
const status = (t: Oversetter, format: Formaterer, dropp: SelgesI) => {
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })
  const linjer: string[] = []
  if (dropp.status === "apent") {
    linjer.push(t("hvem.apent"))
    if (dropp.frist_at) {
      linjer.push(t("hvem.bestillInnen", { dato: dato(dropp.frist_at) }))
    }
  } else if (dropp.status === "kommer" || dropp.status === "planlagt") {
    linjer.push(dropp.apner_at ? t("hvem.apner", { dato: dato(dropp.apner_at) }) : t("hvem.kommer"))
  }
  if (dropp.sendes) {
    linjer.push(t("hvem.sendes", { nar: `${dropp.sendes.charAt(0).toLowerCase()}${dropp.sendes.slice(1)}` }))
  }
  return linjer.join(" · ")
}

// Droppene der sorten, eller en sort fra slekten, selges nå eller snart. navn er sortens eller slektens navn.
export default function HvemSelger({ selgesI, navn }: { selgesI: SelgesI[]; navn: string }) {
  const t = useTranslations("bibliotek")
  const format = useFormatter()
  return (
    <section className="bib-hvem" aria-labelledby="bib-hvem">
      <h2 id="bib-hvem">{t("hvem.tittel", { navn })}</h2>
      {selgesI.length ? (
        <ul className="bib-selgere">
          {selgesI.map((dropp) => (
            <li key={dropp.dropp}>
              <Link href={droppadresse(dropp.bonde?.handle, dropp.dropp)}>
                <b className="bib-droppnavn">{dropp.navn}</b>
                {dropp.bonde && (
                  <span> {t("hvem.fra", { bonde: merkene(format, [dropp.bonde, ...dropp.medbonder]) })}</span>
                )}
                <span className="bib-status">{status(t, format, dropp)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="bib-ingen">{t("hvem.ingen", { navn })}</p>
      )}
    </section>
  )
}
