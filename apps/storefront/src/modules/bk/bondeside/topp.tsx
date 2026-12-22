import { Bilde, OPPSETT } from "@lib/bk/bondeside-typer"
import { Folgknapp } from "@modules/bk/folg/folgknapp"
import { useTranslations } from "next-intl"
import { CSSProperties } from "react"
import Hoydepunkter, { Hoydepunkt } from "./hoydepunkter"
import { Del, Instagram, Kalender, Nett, Sted } from "./ikoner"
import { fokus, trygg } from "./lenker"
import { Delknapp } from "./sideramme"
import { Sidedata } from "./sidedata"

// TOPPEN. Tre oppsett (data-topp på rotelementet): «bue» (portrettet i en bue, med et bilde til lagt inntil),
// «bredt» (et liggende bilde over hele bredden, med et lite portrett) og «logo» (logoen stort i midten, tre bilder under).
// Bare elementene for oppsettet som er valgt, tegnes.

export type Oppsett = (typeof OPPSETT)[number]

const Bildet = ({ bilde, alt }: { bilde: Bilde; alt: string }) => (
  /* eslint-disable-next-line @next/next/no-img-element */
  <img src={bilde.fil} alt={alt} style={{ "--fokus": fokus(bilde.fokus) } as CSSProperties} />
)

export default function Topp(props: {
  data: Sidedata
  oppsett: Oppsett
  handling: { tekst: string; til: string } | null
  neste: string | null
  hoydepunkter: Hoydepunkt[]
}) {
  const { data, oppsett, handling, neste, hoydepunkter } = props
  const { bonde, side, sted, portrett } = data
  const topp = side.topp
  const t = useTranslations("bonde.topp")
  const facebook = trygg(bonde.facebook)
  const nettside = trygg(bonde.nettside)
  const initialer = topp.initialer || bonde.merke.slice(0, 1)

  const profiler = (
    <ul className="profiler">
      {bonde.instagram && (
        <li>
          <a href={`https://www.instagram.com/${encodeURIComponent(bonde.instagram)}/`} target="_blank" rel="noopener">
            <Instagram />@{bonde.instagram}
          </a>
        </li>
      )}
      {facebook && (
        <li>
          <a href={facebook} target="_blank" rel="noopener">
            <Nett />
            Facebook
          </a>
        </li>
      )}
      {nettside && (
        <li>
          <a href={nettside} target="_blank" rel="noopener">
            <Nett />
            {new URL(nettside).host.replace(/^www\./, "")}
          </a>
        </li>
      )}
      {neste && (
        <li>
          <a href="#skjer">
            <Kalender />
            <span>{neste}</span>
          </a>
        </li>
      )}
    </ul>
  )

  return (
    <section className="gardtopp" id="topp">
      {oppsett === "bredt" && topp.bredt && (
        <figure className="toppbredt">
          <Bildet bilde={topp.bredt} alt={t("bildeAv", { merke: bonde.merke })} />
        </figure>
      )}
      <div className="bredde toppgrid">
        <div className="gardtekst">
          {oppsett === "bredt" && portrett && (
            <span className="toppportrett">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={portrett.src} alt={bonde.navn} style={{ "--fokus": portrett.fokus } as CSSProperties} />
            </span>
          )}
          {oppsett === "logo" && (
            <span className="topplogo">
              {topp.logo ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={topp.logo} alt={t("logo", { merke: bonde.merke })} />
              ) : (
                <b aria-hidden="true">{initialer}</b>
              )}
            </span>
          )}
          <h1>{bonde.merke}</h1>
          <p className="gardtittel">
            {topp.tittel && <span id="gardtittel">{topp.tittel}</span>}
            <span id="gardsted">
              <Sted />
              <span>{sted}</span>
            </span>
          </p>
          {data.ingress && <p className="pitch">{data.ingress}</p>}
          <div className="handling">
            {handling && (
              <a className="knapp" href={handling.til}>
                {handling.tekst}
              </a>
            )}
            <Folgknapp
              variant="kontur"
              info={{ mal: { type: "bonde", handle: bonde.handle }, navn: bonde.merke }}
            />
            <Delknapp className="knapp kontur ikon">
              <Del />
              {t("del")}
            </Delknapp>
          </div>
          {profiler}
        </div>

        {oppsett === "bue" && portrett && (
          <div className="bue">
            <figure className="ramme">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={portrett.src}
                alt={t("portrett", { navn: bonde.navn })}
                style={{ "--fokus": portrett.fokus } as CSSProperties}
              />
            </figure>
            {topp.lapp && (
              <figure className="lappbilde">
                <Bildet bilde={topp.lapp} alt="" />
              </figure>
            )}
            {topp.stempel && (
              <div className="stempel" aria-hidden="true">
                <svg viewBox="0 0 132 132">
                  <defs>
                    <path id="stempelring" d="M66 66m-49 0a49 49 0 1 1 98 0a49 49 0 1 1-98 0" />
                  </defs>
                  <text>
                    <textPath href="#stempelring">{`${bonde.merke} · ${sted.split(",").pop()?.trim()} · ${t(
                      "stempelDropp"
                    )} · `}</textPath>
                  </text>
                </svg>
                <b>{initialer}</b>
              </div>
            )}
          </div>
        )}
        {oppsett === "logo" && data.bilder3.length > 0 && (
          <ul className="toppbilder" aria-hidden="true">
            {data.bilder3.map((b, i) => (
              <li key={i}>
                <Bildet bilde={b} alt="" />
              </li>
            ))}
          </ul>
        )}
      </div>

      <Hoydepunkter punkter={hoydepunkter} />
    </section>
  )
}
