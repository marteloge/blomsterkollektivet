import { useTranslations } from "next-intl"
import Link from "next/link"
import { CSSProperties } from "react"
import { Blomsterhode, Idag, Status } from "./deler"

// 03 PLUGGPLANTER: det bonden ser i et dropp, hvor mye som er bestilt av hver sort, som søyler. De vokser første gang
// de kommer til syne (pitchskript.tsx). Tallene er et eksempel, merket «Eksempel», og de samme som i samtalen i 05.
// Dropp kan settes opp i dag, og kortbetalingen med Stripe er bygget, men står i testmodus til ekte betaling slås på
// (docs/betaling-i-kassen.md). Det sier merket og linjen under.

// [blomsterhode, navnet på sorten, antall plugger]. Sortnavnene er egennavn og oversettes ikke.
const SOYLER: [string, string, number][] = [
  ["candy", "Candy", 42],
  ["lavender", "Lavender", 38],
  ["sensation", "Sensation", 31],
  ["marshmallow", "Marshmallow", 27],
  ["kornblomst", "Blue Boy", 24],
  ["banana", "Banana", 19],
]
const STOREST = Math.max(...SOYLER.map(([, , n]) => n))
const STEG = ["soknad", "sorter", "del"] as const

export default function Pluggsalg() {
  const t = useTranslations("forbonder")
  return (
    <section className="kapittel k-pluggsalg" id="pluggsalg" data-pitch="" aria-labelledby="h-pluggsalg">
      <div className="bredde pitchflate snudd">
        <header className="kapittelhode">
          <Idag>{t("pluggsalg.idag")}</Idag>
          <h2 id="h-pluggsalg">{t("pluggsalg.tittel")}</h2>
          <p>{t("pluggsalg.tekst")}</p>
          <ol className="steg">
            {STEG.map((steg) => (
              <li key={steg}>
                <b>{t(`pluggsalg.steg.${steg}.tittel`)}</b>
                {t(`pluggsalg.steg.${steg}.tekst`)}
              </li>
            ))}
          </ol>
          <p className="pitchvalg">
            <Link className="knapp" href="/konto/bli-bonde">
              {t("sok")}
            </Link>
            <Status type="forst">{t("pluggsalg.status")}</Status>
          </p>
          <p className="liten">{t("pluggsalg.betaling")}</p>
        </header>
        <figure className="bestillinger">
          <p className="eksempel">{t("eksempel")}</p>
          <div className="b-topp">
            <h3>{t("pluggsalg.eksempel.dropp")}</h3>
            <p>{t("pluggsalg.eksempel.tall")}</p>
            <span className="lapp">{t("pluggsalg.eksempel.igjen")}</span>
          </div>
          <ol className="soyler">
            {SOYLER.map(([hode, navn, n]) => (
              <li key={hode} style={{ "--n": n, "--maks": STOREST } as CSSProperties}>
                <Blomsterhode navn={hode} />
                <b>{navn}</b>
                <span className="soyle" />
                <i>{n}</i>
              </li>
            ))}
          </ol>
        </figure>
      </div>
    </section>
  )
}
