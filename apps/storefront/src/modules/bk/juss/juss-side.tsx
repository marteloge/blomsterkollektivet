import { NETTSTED, sidedata } from "@lib/bk/nettsted"
import Brodsmuler from "@modules/bk/bibliotek/brodsmuler"
import Bunn, { EPOST } from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"
import Link from "next/link"
import { ReactNode } from "react"
import "styles/bibliotek.css"
import "styles/juss.css"

// VILKÅRENE OG PERSONVERNET: /vilkar, /personvern og /vilkar-for-bonder. Tekstene står i meldinger/<sprak>/juss.json,
// én del per overskrift, så innholdslisten og ankrene lages av de samme delene. Norsk er fasit (docs/vilkar.md).
//
// En del er en liste med blokker: en tekst er et avsnitt, og ellers en mellomtittel (h3), punkter, en tabell eller
// fakta (Hva, Hvorfor, Grunnlag … for hver behandling i personvernerklæringen). Tekstene kan ha lenkene i LENKER.

export type Jussside = "vilkar" | "personvern" | "bonder"

export const JUSSADRESSER: Record<Jussside, string> = {
  vilkar: "/vilkar",
  personvern: "/personvern",
  bonder: "/vilkar-for-bonder",
}

type Blokk =
  | string
  | { h3: string }
  | { punkter: string[] }
  | { tabell: { hode: string[]; rader: string[][] } }
  | { fakta: [string, string][] }

type Del = { id: string; tittel: string; innhold: Blokk[] }

// Lenkene tekstene kan bruke, som <navn>tekst</navn>. Adressene står her og ikke i tekstene, så de er like på alle språk.
const LENKER: Record<string, string> = {
  vilkar: JUSSADRESSER.vilkar,
  personvern: JUSSADRESSER.personvern,
  bonder: JUSSADRESSER.bonder,
  rangering: `${JUSSADRESSER.vilkar}#rangering`,
  dropp: "/dropp",
  kart: "/bonde",
  bibliotek: "/blomst",
  foresporsel: "/foresporsel",
  innstillinger: "/konto/varsler",
  soknad: "/konto/bli-bonde",
  forbonder: "/for-bonder",
  utbetaling: "/admin/utbetaling",
}

const UTE: Record<string, string> = {
  forbrukerradet: "https://www.forbrukerradet.no",
  fku: "https://www.forbrukerklageutvalget.no",
  datatilsynet: "https://www.datatilsynet.no",
  stripe: "https://stripe.com/privacy",
  stripevilkar: "https://stripe.com/legal/connect-account",
}

const merker = {
  b: (x: ReactNode) => <b>{x}</b>,
  epost: (x: ReactNode) => (
    <a className="lenke" href={`mailto:${EPOST}`}>
      {x}
    </a>
  ),
  ...Object.fromEntries(
    Object.entries(LENKER).map(([navn, href]) => [
      navn,
      (x: ReactNode) => (
        <Link className="lenke" href={href}>
          {x}
        </Link>
      ),
    ])
  ),
  ...Object.fromEntries(
    Object.entries(UTE).map(([navn, href]) => [
      navn,
      (x: ReactNode) => (
        <a className="lenke" href={href} target="_blank" rel="noopener">
          {x}
        </a>
      ),
    ])
  ),
}

export async function jussMetadata(side: Jussside): Promise<Metadata> {
  const t = await getTranslations(`juss.${side}.meta`)
  return sidedata({ tittel: t("tittel"), beskrivelse: t("beskrivelse"), sti: JUSSADRESSER[side], bilde: null })
}

export default async function JussSide({ side }: { side: Jussside }) {
  const [t, sprak] = await Promise.all([getTranslations("juss"), getLocale()])
  const deler = t.raw(`${side}.deler`) as Del[]
  // Hver tekst hentes med t.rich på sin egen sti, så lenkene og <b> virker.
  const rik = (sti: string) => t.rich(`${side}.deler.${sti}`, merker)
  const andre = (Object.keys(JUSSADRESSER) as Jussside[]).filter((annen) => annen !== side)
  // Innholdslisten står to ganger: fast ved siden av teksten på store skjermer, og foldet sammen over teksten på
  // små. Den ene er alltid skjult med display: none, så skjermlesere og tastatur møter bare én. Slik virker begge
  // uten JavaScript.
  const liste = (
    <>
      <ol>
        {deler.map((del) => (
          <li key={del.id}>
            <a href={`#${del.id}`}>{del.tittel}</a>
          </li>
        ))}
      </ol>
      <h2>{t("felles.lesOgsa")}</h2>
      <ul>
        {andre.map((annen) => (
          <li key={annen}>
            <Link href={JUSSADRESSER[annen]}>{t(`${annen}.tittel`)}</Link>
          </li>
        ))}
      </ul>
    </>
  )

  return (
    <>
      <Hode />
      <main className="bredde juss">
        <Brodsmuler
          ledd={[
            { navn: NETTSTED, sti: "/" },
            { navn: t(`${side}.tittel`), sti: JUSSADRESSER[side] },
          ]}
        />
        <h1>{t(`${side}.tittel`)}</h1>
        {/* Sidene endres ikke samtidig. En side med egen dato viser den, ellers gjelder den felles. */}
        <p className="gjelder">{t.has(`${side}.gjelderFra`) ? t(`${side}.gjelderFra`) : t("felles.gjelderFra")}</p>
        {sprak !== "nb" && <p className="oversatt">{t("felles.oversatt")}</p>}
        <p className="inn">{t(`${side}.inn`)}</p>

        <div className="jussoppsett">
          <nav className="jussinnhold stor" aria-labelledby="jussinnhold">
            <h2 id="jussinnhold">{t("felles.innhold")}</h2>
            {liste}
          </nav>
          <nav className="jussinnhold liten" aria-label={t("felles.innhold")}>
            <details>
              <summary>{t("felles.innhold")}</summary>
              {liste}
            </details>
          </nav>

          <div className="jusstekst">
            {deler.map((del, i) => (
              <section key={del.id} id={del.id} aria-labelledby={`${del.id}-tittel`}>
                <h2 id={`${del.id}-tittel`}>{del.tittel}</h2>
                {del.innhold.map((blokk, j) => {
                  const sti = `${i}.innhold.${j}`
                  if (typeof blokk === "string") {
                    return <p key={j}>{rik(sti)}</p>
                  }
                  if ("h3" in blokk) {
                    return <h3 key={j}>{blokk.h3}</h3>
                  }
                  if ("punkter" in blokk) {
                    return (
                      <ul key={j}>
                        {blokk.punkter.map((_, k) => (
                          <li key={k}>{rik(`${sti}.punkter.${k}`)}</li>
                        ))}
                      </ul>
                    )
                  }
                  if ("fakta" in blokk) {
                    return (
                      <dl key={j}>
                        {blokk.fakta.map(([navn], k) => (
                          <div key={k}>
                            <dt>{navn}</dt>
                            <dd>{rik(`${sti}.fakta.${k}.1`)}</dd>
                          </div>
                        ))}
                      </dl>
                    )
                  }
                  return (
                    <div key={j} className="jusstabell">
                      <table>
                        <thead>
                          <tr>
                            {blokk.tabell.hode.map((navn) => (
                              <th key={navn} scope="col">
                                {navn}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {blokk.tabell.rader.map((rad) => (
                            <tr key={rad[0]}>
                              {rad.map((celle, k) =>
                                k === 0 ? (
                                  <th key={k} scope="row">
                                    {celle}
                                  </th>
                                ) : (
                                  // Overskriften står foran cellen på små skjermer, der tabellen blir kort.
                                  <td key={k} data-navn={blokk.tabell.hode[k]}>
                                    {celle}
                                  </td>
                                )
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                })}
              </section>
            ))}
          </div>
        </div>
      </main>
      <Bunn />
    </>
  )
}
