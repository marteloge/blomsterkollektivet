import { Kartbonde } from "@lib/bk/kart-typer"
import { bondeadresse } from "@lib/bk/nettsted"
import { Gardbilde } from "@modules/bk/bondekart/deler"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { ReactNode } from "react"
import { Blomsterhode, Idag, Status } from "./deler"

// 02 SYNLIGHET: fire veier inn som piller, hver med en pil mot flisen til høyre, som er bondens side. Alle fire virker:
// droppene (/dropp), plantebiblioteket (/blomst, sorten viser droppene og bonden), kartet (/bonde) og Følg.
// Flisen er en ekte bonde når det finnes en, ellers et eksempel.

const NAL = (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 18s6-5.4 6-10A6 6 0 0 0 4 8c0 4.6 6 10 6 10Z" />
    <circle cx="10" cy="8" r="2.2" />
  </svg>
)
const KLOKKE = (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M5 14V9a5 5 0 0 1 10 0v5l1.5 2h-13Z" />
    <path d="M8.3 17.5a1.9 1.9 0 0 0 3.4 0" />
  </svg>
)

const INNGANGER: [string, ReactNode][] = [
  ["dropp", <Blomsterhode key="dropp" navn="candy" />],
  ["sort", <Blomsterhode key="sort" navn="sensation" />],
  ["kart", NAL],
  ["folg", KLOKKE],
]

export default function Synlighet({ bonde }: { bonde: Kartbonde | null }) {
  const t = useTranslations("forbonder")
  return (
    <section className="kapittel k-synlighet" id="synlighet" data-pitch="" aria-labelledby="h-synlighet">
      <div className="bredde pitchflate">
        <header className="kapittelhode">
          <Idag>{t("synlighet.idag")}</Idag>
          <h2 id="h-synlighet">{t("synlighet.tittel")}</h2>
          <p>{t("synlighet.tekst")}</p>
        </header>
        <div className="veier">
          <ul className="innganger">
            {INNGANGER.map(([id, bilde]) => (
              <li key={id}>
                <span className="ring">{bilde}</span>
                <span>
                  <b>{t(`synlighet.innganger.${id}.tittel`)}</b>
                  {t(`synlighet.innganger.${id}.tekst`)}
                  <Status type="na">{t("status.na")}</Status>
                </span>
              </li>
            ))}
          </ul>
          <div className="maal">
            {bonde ? (
              <>
                <Gardbilde bonde={bonde} className="kortbilde" />
                <p>
                  <b>
                    <Link href={bondeadresse(bonde.handle)}>{bonde.merke}</Link>
                  </b>
                  {t("synlighet.maal")}
                </p>
              </>
            ) : (
              <>
                <figure className="kortbilde">
                  {/* Fra Unsplash, under Unsplash-lisensen (design/runde13/assets/KILDER.md, «gard/»). */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/landing/gard/hage-sti.jpg" alt="" width={480} height={720} loading="lazy" />
                </figure>
                <p>
                  <span className="eksempel">{t("eksempel")}</span>
                  <b>{t("eksempelgard")}</b>
                  {t("synlighet.maal")}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
