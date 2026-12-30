import { droppadresse } from "@lib/bk/nettsted"
import { SelgesI } from "@lib/bk/typer"
import { merkene, utsnitt } from "@modules/bk/felles/bondemerke"
import { useFormatter, useLocale, useTranslations } from "next-intl"
import Link from "next/link"
import { Formaterer, leveringslinje, Oversetter } from "./tekster"

// DROPPENE MED SLEKTEN, under blomstene på slektssiden: én rad per dropp med bonden, om det er åpent eller kommer,
// og fristen og når det sendes. Radene står mellom tynne linjer, uten boks og skygge (Svev). Bonden uten portrett får
// forbokstaven. Prøvedroppene (lib/bk/prove.ts) står for seg under, merket «Prøve», uten frist og sending.

const dato = (format: Formaterer, tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })

// «Bestill innen 31. januar. Sendes april 2027.»
const linje = (t: Oversetter, format: Formaterer, dropp: SelgesI, sprak: string) =>
  [
    dropp.status === "apent"
      ? dropp.frist_at && `${t("hvem.bestillInnen", { dato: dato(format, dropp.frist_at) })}.`
      : dropp.apner_at && `${t("hvem.apner", { dato: dato(format, dropp.apner_at) })}.`,
    dropp.sendes && leveringslinje(t, dropp.sendes, sprak),
  ]
    .filter(Boolean)
    .join(" ")

function Rad({ dropp, under }: { dropp: SelgesI; under: string }) {
  const format = useFormatter()
  const bonder = dropp.bonde ? [dropp.bonde, ...dropp.medbonder] : dropp.medbonder
  const forste = bonder[0]
  return (
    <li>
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
          {bonder.length > 0 && <span>{merkene(format, bonder)}</span>}
          <span>{under}</span>
        </span>
      </Link>
    </li>
  )
}

export default function Droppene({ selgesI, prove, navn }: { selgesI: SelgesI[]; prove: SelgesI[]; navn: string }) {
  const t = useTranslations("bibliotek")
  const format = useFormatter()
  const sprak = useLocale()
  return (
    <section className="bredde droppene" aria-labelledby="bib-hvem">
      <h2 id="bib-hvem">{t("hvem.tittel", { navn })}</h2>
      {selgesI.length ? (
        <ul>
          {selgesI.map((dropp) => (
            <Rad
              key={dropp.dropp}
              dropp={dropp}
              under={[dropp.status === "apent" ? t("hvem.apent") : t("hvem.kommer"), linje(t, format, dropp, sprak)]
                .filter(Boolean)
                .join(". ")}
            />
          ))}
        </ul>
      ) : (
        <p className="ingen">{t("hvem.ingen", { navn })}</p>
      )}
      {prove.length > 0 && (
        <>
          <h3 className="provetittel">
            {t("prove.tittel")} <span className="provemerke">{t("prove.merke")}</span>
          </h3>
          <ul>
            {prove.map((dropp) => (
              <Rad key={dropp.dropp} dropp={dropp} under={t("prove.tekst")} />
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
