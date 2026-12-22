import { Kartbonde } from "@lib/bk/kart-typer"
import { bondeadresse } from "@lib/bk/nettsted"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { Blomsterhode, Idag, Status } from "./deler"

// 01 BUTIKKEN: lappene med det bonden gjør selv i dag, som strykes én og én (pitchskript.tsx), en pil, og bondens side
// i et vindu. Under: fire løfter, og hva som virker nå.
//
// Vinduet viser en ekte bondeside når det finnes en godkjent bonde. Rammen er bare til å se på: den er skjult for
// skjermlesere, kan ikke få fokus og får ikke kjøre skript (skriptene der ruller seg inn med scrollIntoView og ville
// ellers rullet denne siden). allow-same-origin lar den hente skriftene og bildene. Rammen tegnes i 1440 × 900 og
// skaleres ned til vinduet (--s settes av pitchskript.tsx). Uten bonde står et eksempel bygget i HTML.

const LAPPER = ["1", "2", "3", "4", "5", "6"] as const
const LOFTER = ["gratis", "navn", "kundene", "blomster"] as const

export default function Butikken({ bonde }: { bonde: Kartbonde | null }) {
  const t = useTranslations("forbonder")
  return (
    <section className="kapittel forst k-hvorfor" id="butikken" data-pitch="" aria-labelledby="h-butikken">
      <div className="bredde">
        <header className="kapittelhode">
          <Idag>{t("butikken.idag")}</Idag>
          <h2 id="h-butikken">{t("butikken.tittel")}</h2>
        </header>
        <div className="forogetter">
          <div className="for">
            <p className="hvalapp">{t("butikken.slipper")}</p>
            <ul className="lapper">
              {LAPPER.map((lapp) => (
                <li key={lapp}>{t(`butikken.lapper.${lapp}`)}</li>
              ))}
            </ul>
          </div>
          <svg className="blir" viewBox="0 0 120 60" aria-hidden="true">
            <path d="M4 40C30 8 78 6 112 30" />
            <path d="M96 16 113 31 92 38" />
          </svg>
          <div className="etter">
            <p className="hvalapp">{t("butikken.far")}</p>
            {bonde ? (
              <figure className="bondevisning" aria-hidden="true">
                <div className="vindu">
                  <iframe
                    src={bondeadresse(bonde.handle)}
                    width={1440}
                    height={900}
                    tabIndex={-1}
                    loading="lazy"
                    sandbox="allow-same-origin"
                    title=""
                  />
                </div>
              </figure>
            ) : (
              <figure className="bondevisning">
                <p className="eksempel">{t("eksempel")}</p>
                <div className="vindu eksempelside">
                  <div className="es-tekst">
                    <p className="es-navn">{t("eksempelgard")}</p>
                    <p>{t("butikken.eksempelside.under")}</p>
                    <span className="es-folg">{t("butikken.eksempelside.folg")}</span>
                  </div>
                  {/* Fra Unsplash, under Unsplash-lisensen (design/runde13/assets/KILDER.md, «gard/»). */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="es-bilde" src="/landing/gard/georginer.jpg" alt="" width={720} height={480} />
                  <div className="es-dropp">
                    <span className="es-hoder">
                      {["candy", "lavender", "banana"].map((navn) => (
                        <Blomsterhode key={navn} navn={navn} />
                      ))}
                    </span>
                    <b>{t("butikken.eksempelside.dropp")}</b>
                    <span className="es-apent">{t("butikken.eksempelside.apent")}</span>
                  </div>
                </div>
                <figcaption className="skjult">{t("butikken.eksempelside.etikett")}</figcaption>
              </figure>
            )}
            <p className="etter-tekst">
              {t("butikken.etter")}
              {bonde && (
                <Link className="pil" href={bondeadresse(bonde.handle)}>
                  {t("butikken.seSide", { merke: bonde.merke })}
                </Link>
              )}
            </p>
          </div>
        </div>
        <ul className="lofter">
          {LOFTER.map((loft) => (
            <li key={loft}>
              <b>{t(`butikken.lofter.${loft}.tittel`)}</b>
              {t(`butikken.lofter.${loft}.tekst`)}
              {loft === "gratis" && (
                <>
                  {" "}
                  <Link className="lenke" href="/priser">
                    {t("sePrisene")}
                  </Link>
                </>
              )}
            </li>
          ))}
        </ul>
        <ul className="statuslinje">
          <li>
            <Status type="na">{t("status.na")}</Status> {t("butikken.virker")}
          </li>
          <li>
            <Status type="kommer">{t("status.kommer")}</Status> {t("butikken.kommer")}
          </li>
        </ul>
      </div>
    </section>
  )
}
