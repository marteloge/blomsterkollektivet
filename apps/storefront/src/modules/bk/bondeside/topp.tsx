import { Bilde, OPPSETT } from "@lib/bk/bondeside-typer"
import { Folgknapp } from "@modules/bk/folg/folgknapp"
import { useTranslations } from "next-intl"
import { CSSProperties } from "react"
import Hoydepunkter, { Hoydepunkt } from "./hoydepunkter"
import { Del, Instagram, Nett, Sted } from "./ikoner"
import { fokus, trygg } from "./lenker"
import { Delknapp } from "./sideramme"
import { Sidedata } from "./sidedata"

// TOPPEN. Tre oppsett (data-topp på rotelementet): «bue» (portrettet i en bue, med et bilde til lagt inntil),
// «bredt» (et liggende bilde over hele bredden, med et lite portrett) og «logo» (logoen stort i midten, tre bilder under).
// Bare elementene for oppsettet som er valgt, tegnes.

export type Oppsett = (typeof OPPSETT)[number]

// Neste hendelse i én rad: datoen, hva det er og handlingen. Uten noe som skjer, står bare handlingen.
export type Neste = {
  handling: { tekst: string; til: string }
  dato: { iso: string; dag: number; maned: string } | null
  tittel: string | null
  meta: string | null
}

const Bildet = ({ bilde, alt }: { bilde: Bilde; alt: string }) => (
  /* eslint-disable-next-line @next/next/no-img-element */
  <img src={bilde.fil} alt={alt} style={{ "--fokus": fokus(bilde.fokus) } as CSSProperties} />
)

export default function Topp(props: { data: Sidedata; oppsett: Oppsett; neste: Neste | null; hoydepunkter: Hoydepunkt[] }) {
  const { data, oppsett, neste, hoydepunkter } = props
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
          {/* Uten logo står bondens eget foto i sirkelen. Uten foto heller står forbokstaven, liten og rolig. */}
          {oppsett === "logo" && (
            <span className={`topplogo${topp.logo ? "" : portrett ? " foto" : " bokstav"}`}>
              {topp.logo ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={topp.logo} alt={t("logo", { merke: bonde.merke })} />
              ) : portrett ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={portrett.src}
                  alt={t("portrett", { navn: bonde.navn })}
                  style={{ "--fokus": portrett.fokus } as CSSProperties}
                />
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
          {neste && (
            <div className={`toppneste${neste.tittel ? "" : " bare"}`}>
              {neste.dato && (
                <time className="toppdato" dateTime={neste.dato.iso}>
                  <b>{neste.dato.dag}</b> <i>{neste.dato.maned}</i>
                </time>
              )}
              {neste.tittel && (
                <p className="toppnestetekst">
                  <b>{neste.tittel}</b>
                  {neste.meta && <span>{neste.meta}</span>}
                </p>
              )}
              <a className="knapp" href={neste.handling.til}>
                {neste.handling.tekst}
              </a>
            </div>
          )}
          <div className="handling">
            <Folgknapp
              variant="kontur"
              info={{ mal: { type: "bonde", handle: bonde.handle }, navn: bonde.merke }}
            />
            <Delknapp className="knapp sekundaer ikon">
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
