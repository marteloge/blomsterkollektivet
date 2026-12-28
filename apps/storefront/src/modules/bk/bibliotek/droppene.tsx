import { droppadresse } from "@lib/bk/nettsted"
import { SelgesI } from "@lib/bk/typer"
import { merkene, utsnitt } from "@modules/bk/felles/bondemerke"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { Formaterer, Oversetter } from "./tekster"

// DROPPENE MED SLEKTEN, under blomstene på slektssiden: ett kort per dropp med bonden, om det er åpent eller kommer,
// og fristen og når det sendes. Bonden uten portrett får forbokstaven.

const dato = (format: Formaterer, tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })

// «Bestill innen 31. januar. Sendes april 2027.»
const linje = (t: Oversetter, format: Formaterer, dropp: SelgesI) =>
  [
    dropp.status === "apent"
      ? dropp.frist_at && t("hvem.bestillInnen", { dato: dato(format, dropp.frist_at) })
      : dropp.apner_at && t("hvem.apner", { dato: dato(format, dropp.apner_at) }),
    dropp.sendes && t("hvem.sendes", { nar: `${dropp.sendes.charAt(0).toLocaleLowerCase()}${dropp.sendes.slice(1)}` }),
  ]
    .filter(Boolean)
    .map((del) => `${del}.`)
    .join(" ")

export default function Droppene({ selgesI, navn }: { selgesI: SelgesI[]; navn: string }) {
  const t = useTranslations("bibliotek")
  const format = useFormatter()
  return (
    <section className="bredde droppene" aria-labelledby="bib-hvem">
      <h2 id="bib-hvem" className="smalltittel">
        {t("hvem.tittel", { navn })}
      </h2>
      {selgesI.length ? (
        <ul>
          {selgesI.map((dropp) => {
            const bonder = dropp.bonde ? [dropp.bonde, ...dropp.medbonder] : dropp.medbonder
            const forste = bonder[0]
            return (
              <li key={dropp.dropp}>
                <Link href={droppadresse(dropp.bonde?.handle, dropp.dropp)}>
                  {forste?.bilde ? (
                    <span className="ansikt">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={forste.bilde} alt="" style={utsnitt(forste)} />
                    </span>
                  ) : (
                    <span className="ansikt uten" aria-hidden="true">
                      {(forste?.merke ?? dropp.navn).charAt(0)}
                    </span>
                  )}
                  <span>
                    <b>{dropp.navn}</b>
                    <span>
                      {[bonder.length ? merkene(format, bonder) : null, dropp.status === "apent" ? t("hvem.apent") : t("hvem.kommer")]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    <span>{linje(t, format, dropp)}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="ingen">{t("hvem.ingen", { navn })}</p>
      )}
    </section>
  )
}
