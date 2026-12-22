import { Om } from "@lib/bk/bondeside-typer"
import { useTranslations } from "next-intl"
import { CSSProperties } from "react"
import { Instagram } from "./ikoner"
import { fokus } from "./lenker"

// OM GÅRDEN. Bondens egne ord, og faktaene i korte trekk. Faktaene er felt hun fyller ut i admin, så de står likt på
// alle bondesider og kan leses av søkemotorer og KI-tjenester.
export default function OmGarden({ om, navn, instagram }: { om: Om; navn: string; instagram: string | null }) {
  const t = useTranslations("bonde.om")
  const avsnitt = om.tekst
    .split(/\n\s*\n/)
    .map((a) => a.trim())
    .filter(Boolean)
  const fakta = [{ nokkel: t("bonde"), verdi: navn }, ...om.fakta.filter((f) => f.nokkel && f.verdi)]
  const harBilder = om.bilde1 || om.bilde2

  return (
    <section className="bredde omgarden" id="om" aria-labelledby="omtittel">
      <div className={`omgrid${harBilder ? "" : " utenbilder"}`}>
        {harBilder && (
          <div className="collage" data-vis>
            {om.bilde1 && (
              <figure className="stort">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={om.bilde1.fil}
                  alt=""
                  loading="lazy"
                  style={{ "--fokus": fokus(om.bilde1.fokus) } as CSSProperties}
                />
              </figure>
            )}
            {om.bilde2 && (
              <figure className="lite">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={om.bilde2.fil}
                  alt=""
                  loading="lazy"
                  style={{ "--fokus": fokus(om.bilde2.fokus) } as CSSProperties}
                />
              </figure>
            )}
          </div>
        )}
        <div>
          <h2 id="omtittel" data-vis>
            {t("tittel")}
          </h2>
          {om.sitat && (
            <p className="sitat" data-vis style={{ "--i": 1 } as CSSProperties}>
              {t("sitat", { sitat: om.sitat })}
            </p>
          )}
          {avsnitt.length > 0 && (
            <div className="brod" data-vis style={{ "--i": 2 } as CSSProperties}>
              {avsnitt.map((a, i) => (
                <p key={i}>{a}</p>
              ))}
            </div>
          )}
          {instagram && (
            <ul className="profiler" data-vis style={{ "--i": 3 } as CSSProperties}>
              <li>
                <a href={`https://www.instagram.com/${encodeURIComponent(instagram)}/`} target="_blank" rel="noopener">
                  <Instagram />@{instagram}
                </a>
              </li>
            </ul>
          )}
        </div>
      </div>
      <h3 className="smatittel" data-vis>
        {t("korte")}
      </h3>
      <dl className="gardfakta" data-vis style={{ "--i": 1 } as CSSProperties}>
        {fakta.map((f, i) => (
          <div key={i}>
            <dt>{f.nokkel}</dt>
            <dd>{f.verdi}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
