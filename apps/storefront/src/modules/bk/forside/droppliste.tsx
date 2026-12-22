import { droppadresse } from "@lib/bk/nettsted"
import { Droppkort } from "@lib/bk/typer"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { dagerTil } from "@modules/bk/felles/format"
import Kortknapp from "@modules/bk/forside/kortknapp"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { CSSProperties } from "react"
import "styles/droppkort.css"

// Droppkortene på forsiden og på «Alle dropp», fra design/runde13/anbefalt (.dkort i stil.css og alle-dropp.html).
// Kortet viser bare blomstene: merkelappen, navnet, bonden, når det sendes, en klynge blomsterhoder og én knapp.
// Hele kortet er lenken til droppet (knappens ::after dekker kortet). Brett og priser står på siden til droppet.

// Høyst åtte hoder i klyngen. Resten sies i en pille i hjørnet, «+5».
const HOYST = 8

// Hoder i bredden: alle på én rad til og med tre, så tre og tre, og fire i bredden fra sju, som i skissen.
const perRad = (antall: number) => (antall <= 3 ? antall : antall <= 6 ? 3 : 4)

// De åpne droppene først, så de som kommer. Innenfor hver gruppe står de som Medusa gir dem, det som haster mest først.
export const apneForst = (dropp: Droppkort[]) =>
  [...dropp].sort((a, b) => Number(b.status === "apent") - Number(a.status === "apent"))

export default function Droppliste({ dropp }: { dropp: Droppkort[] }) {
  const t = useTranslations("dropp.kort")

  if (!dropp.length) {
    return (
      <div className="dtom">
        <span className="dtom-tegning" aria-hidden="true" />
        <div>
          <h3>{t("tom.tittel")}</h3>
          <p>{t("tom.tekst")}</p>
          <p className="dtom-valg">
            <Link className="knapp" href="/#nyhetsbrev">
              {t("tom.brev")}
            </Link>
            <Link className="pil" href="/bonde">
              {t("tom.bonder")}
            </Link>
          </p>
        </div>
      </div>
    )
  }

  // Merkelappen sier hvor mye det haster.
  const merkelapp = (d: Droppkort) => {
    if (d.status === "apent") {
      return d.frist_at ? t("igjen", { dager: dagerTil(d.frist_at) }) : t("apentNa")
    }
    return d.apner_at ? t("apnerOm", { dager: dagerTil(d.apner_at) }) : t("kommer")
  }

  return (
    <ul className="dkortliste">
      {apneForst(dropp).map((d, i) => {
        const apent = d.status === "apent"
        const vises = d.hoder.filter((h) => h.portrett).slice(0, HOYST)
        const flere = d.hoder.length - vises.length
        const navnId = `dkort-${d.handle}`
        return (
          <li key={d.handle} data-vis="" style={{ "--i": i % 3 } as CSSProperties}>
            <article className="dkort">
              <div className="kortlinje">
                <h3 id={navnId}>{d.navn}</h3>
                <span className={apent ? "lapp hast" : "lapp"}>{merkelapp(d)}</span>
              </div>
              <p className="droppom">
                {t("sendes")} <b>{d.sendes}</b>
              </p>
              {d.bonde && (
                <p className="dbonde">
                  <span className="dportrett">
                    {d.bonde.bilde ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={d.bonde.bilde} alt="" loading="lazy" style={utsnitt(d.bonde)} />
                    ) : (
                      <span aria-hidden="true">{d.bonde.merke.charAt(0)}</span>
                    )}
                  </span>
                  <span>
                    <b>{d.bonde.merke}</b>
                    {d.bonde.sted}
                  </span>
                </p>
              )}
              <div className="klynge">
                {vises.length > 0 ? (
                  <ul
                    className="sorthoder"
                    style={{ "--per": perRad(vises.length) } as CSSProperties}
                    aria-label={t("sortene", { navn: d.navn })}
                  >
                    {vises.map((h, j) => (
                      <li key={j}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={h.portrett!.url} alt={h.navn} loading="lazy" />
                      </li>
                    ))}
                    {flere > 0 && (
                      <li className="flere" aria-label={t("flere", { antall: flere })}>
                        +{flere}
                      </li>
                    )}
                  </ul>
                ) : (
                  d.hoder.length > 0 && <p className="bare-tall">{t("sorter", { antall: d.hoder.length })}</p>
                )}
              </div>
              <div className="droppfot">
                <Kortknapp
                  dropp={d.handle}
                  href={droppadresse(d.handle)}
                  tekst={apent ? t("gaTil") : t("se")}
                  className={apent ? "knapp kortlenke" : "knapp lett kortlenke"}
                  beskrevetAv={navnId}
                />
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}
