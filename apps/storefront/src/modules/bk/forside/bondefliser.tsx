import type { Kartbonde } from "@lib/bk/kart-typer"
import { bondeadresse } from "@lib/bk/nettsted"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { useTranslations } from "next-intl"
import Link from "next/link"
import Stempel from "./stempel"

// FLISENE i «Møt bøndene», fra design/runde13/anbefalt/index.html: myk bølgekant (bolge-*.svg som maske), bildet,
// stempelet med navnet, stedet, én setning og tilbudene som merker. Hele flisen går til siden til bonden: knappens
// ::after dekker flisen. Holder man over, legger det seg et slør over bildet med «Se hva … tilbyr».
// Sist står plassen til neste bonde («Er det deg?»): ikke en flis, bare en tegning, teksten og en lenke med pil.
// Uten bilde står en tegnet blomst der bildet til en bonde skulle stått.
// data-antall sier hvor mange bønder det er, så stilarket kan legge plassen ved siden av eller under dem.
export default function Bondefliser({ bonder }: { bonder: Kartbonde[] }) {
  const t = useTranslations("forside.bonder")
  const tilbud = useTranslations("bonde.tilbud.navn")
  return (
    <ul className="bondeliste" data-antall={bonder.length}>
      {bonder.map((bonde) => (
        <li key={bonde.handle} className="bkort">
          <figure className={bonde.bilde ? "kortbilde" : "kortbilde tegnet"}>
            {bonde.bilde ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={bonde.bilde} alt="" loading="lazy" style={utsnitt(bonde, 1)} />
            ) : (
              <i className="m-ranunkel" aria-hidden="true"></i>
            )}
            <span className="se-mer" aria-hidden="true">
              <b>{t("seHva", { merke: bonde.merke })}</b>
            </span>
          </figure>
          <Stempel
            id={`ring-${bonde.handle}`}
            klasse="pa-kort"
            ring={`${bonde.merke} · ${bonde.sted} · `.toUpperCase()}
            midt={bonde.navn.split(" ")[0]}
          />
          <div className="kortkropp">
            <h3>{bonde.merke}</h3>
            <p className="sted">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15Z" />
                <circle cx="8" cy="6.5" r="1.8" />
              </svg>
              {bonde.navn}, {bonde.sted}
            </p>
            {bonde.omtale && <p className="omhenne">{bonde.omtale}</p>}
            {bonde.tilbudstyper.length > 0 && (
              <ul className="harliste" aria-label={t("tilbud", { merke: bonde.merke })}>
                {bonde.tilbudstyper.map((type) => (
                  <li key={type}>{tilbud(type)}</li>
                ))}
              </ul>
            )}
            <div className="kortfot">
              <Link className="knapp kortlenke" href={bondeadresse(bonde.handle)}>
                {t("seSiden", { merke: bonde.merke })}
              </Link>
            </div>
          </div>
        </li>
      ))}
      <li className="bkort bkort-neste">
        <span className="kortbilde tegnet" aria-hidden="true">
          <i className="m-anemone"></i>
        </span>
        <div className="kortkropp">
          <h3>{t("neste.tittel")}</h3>
          <p className="sted">{t("neste.sted")}</p>
          <p className="omhenne">{t("neste.tekst")}</p>
          <div className="kortfot">
            <Link className="pil" href="/for-bonder">
              {t("neste.knapp")}
            </Link>
          </div>
        </div>
      </li>
    </ul>
  )
}
