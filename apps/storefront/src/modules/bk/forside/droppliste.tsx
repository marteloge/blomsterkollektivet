import { droppadresse } from "@lib/bk/nettsted"
import { hentPlanlagtBrett } from "@lib/bk/planlagt-brett"
import { Droppkort } from "@lib/bk/typer"
import { bondeneI, utsnitt } from "@modules/bk/felles/bondemerke"
import { dagerTil } from "@modules/bk/felles/format"
import { getFormatter, getTranslations } from "next-intl/server"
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

// Droppene som ikke er åpnet, der leseren har lagret et brett («Planlegg brettet», lib/bk/planlagt-brett.ts).
// Brettet finnes med informasjonskapselen nettleseren har, eller med kontoen. Uten noen av delene spørres ikke Medusa.
// Kortet skal vises selv om oppslaget feiler, så da regnes droppet som uten brett.
// Taket: ett kall til Medusa per dropp for den som er logget inn. Derfor bare de første MAKS_OPPSLAG. Kommer det
// mange dropp samtidig, bør Medusa få én rute som gir alle brettene kunden har lagret.
const MAKS_OPPSLAG = 12
const medLagretBrett = async (dropp: Droppkort[]) => {
  const funnet = await Promise.all(
    dropp
      .filter((d) => d.status !== "apent")
      .slice(0, MAKS_OPPSLAG)
      .map(async (d) => {
        try {
          return (await hentPlanlagtBrett(d.handle))?.linjer.length ? d.handle : null
        } catch {
          return null
        }
      })
  )
  return new Set(funnet.filter((handle): handle is string => !!handle))
}

// Bare på serveren: listen leser informasjonskapslene for å finne brettene leseren har lagret.
export default async function Droppliste({ dropp }: { dropp: Droppkort[] }) {
  const [t, ts, format, lagret] = await Promise.all([
    getTranslations("dropp.kort"),
    getTranslations("dropp.sluttsalg"),
    getFormatter(),
    medLagretBrett(dropp),
  ])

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
      // I sluttsalget er det dagene til droppet lukker for pakking som teller (apps/backend/src/lib/fase.ts).
      if (d.fase === "sluttsalg" && d.stenger_at) {
        return ts("liste", { dager: dagerTil(d.stenger_at) })
      }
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
        const bonder = bondeneI(d)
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
              {bonder.length > 0 && (
                <p className="dbonde">
                  {/* Portrettene til alle bøndene i droppet, litt over hverandre når de er flere. */}
                  <span className="dportretter">
                    {bonder.map((bonde) => (
                      <span className="dportrett" key={bonde.handle}>
                        {bonde.bilde ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={bonde.bilde} alt="" loading="lazy" style={utsnitt(bonde)} />
                        ) : (
                          <span aria-hidden="true">{bonde.merke.charAt(0)}</span>
                        )}
                      </span>
                    ))}
                  </span>
                  <span>
                    <b>{format.list(bonder.map((bonde) => bonde.merke), { type: "conjunction" })}</b>
                    {[...new Set(bonder.map((bonde) => bonde.sted))].join(" · ")}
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
                {/* Har leseren lagret et brett i droppet, sier knappen det, så hun kan fortsette der hun slapp. */}
                <Link
                  className={apent ? "knapp kortlenke" : "knapp lett kortlenke"}
                  href={droppadresse(d.bonde?.handle, d.handle)}
                  aria-describedby={navnId}
                >
                  {apent ? t("gaTil") : lagret.has(d.handle) ? t("fortsett") : t("se")}
                </Link>
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}
