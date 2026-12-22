import { hentBonder } from "@lib/bk/api"
import { KOMMENDE } from "@lib/bk/kommende"
import { ANDELER, NIVAER } from "@lib/bk/niva"
import { bondeadresse, sidedata } from "@lib/bk/nettsted"
import { Nivakort, Salgstabell } from "@modules/bk/abonnement/nivaer"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import Inntoning from "@modules/bk/felles/inntoning"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { ReactNode } from "react"
import "styles/abonnement.css"
import "styles/for-bonder.css"

// FOR BØNDER: /for-bonder, siden som selger Blomsterkollektivet til blomsterbønder. Fra design/blaatrykk/for-bonder.html
// og docs/design.md, «Siden for bønder». Klassene er de samme som i skissen, utenom prisene: kortene og tabellen per
// salg er de samme som på /admin/abonnement (modules/bk/abonnement/nivaer.tsx), så tallene står ett sted.
//
// Skissen viser tre bondesider og redigeringen i admin i små rammer. Her er rammene ekte bondesider fra butikken
// (/bonde/<bonde>, som kan rammes inn av butikken selv, se next.config.js). Redigeringen i admin krever innlogging og
// kan ikke vises, så delen «Lett å holde ved like» viser i stedet en bondeside slik den ser ut på mobilen.

const SOK = "/konto/bli-bonde"
const BREDDE = 1440
const HOYDE = 900
// Rammene får ikke kjøre skript. Bondesiden står ferdig i HTML-en fra serveren og er synlig uten JavaScript, og
// skriptene der (snarveiene ruller seg inn med scrollIntoView) ville ellers rullet denne siden når rammen lastes.
// allow-same-origin lar rammen hente skriftene og bildene som en vanlig side fra butikken.
const UTEN_SKRIPT = "allow-same-origin"

// «Dette får du»: kortene med ikonene fra skissen, i rekkefølgen de står.
const KORT: Record<"side" | "dropp" | "folgere" | "skjer" | "foresporsler" | "bibliotek", ReactNode> = {
  side: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9h18M8 14h4" />
    </>
  ),
  dropp: (
    <>
      <path d="M4 7h16l-1.5 11a2 2 0 0 1-2 1.7h-9a2 2 0 0 1-2-1.7z" />
      <path d="M9 7V5a3 3 0 0 1 6 0v2" />
    </>
  ),
  folgere: <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" />,
  skjer: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  foresporsler: <path d="M4 5h16v11H9l-5 4z" />,
  bibliotek: (
    <>
      <path d="M12 21c4-3 7-6.5 7-10.5A7 7 0 0 0 5 10.5C5 14.5 8 18 12 21z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
}

const STEG = ["sok", "godkjent", "siden", "dropp"] as const
const SPORSMAL = ["foretak", "hvem", "pakker", "kundene", "prove"] as const

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("forbonder.meta")
  return sidedata({ tittel: t("tittel"), beskrivelse: t("beskrivelse"), sti: "/for-bonder", bilde: null })
}

export default async function ForBonder() {
  const [bonder, t, tn, tk] = await Promise.all([
    hentBonder(),
    getTranslations("forbonder"),
    getTranslations("admin.abonnement.nivaer"),
    getTranslations("admin.siden.kommer"),
  ])
  // Bondesidene i rammene: de med et åpent dropp og bilde først, fordi de har mest å vise.
  const vist = [...bonder]
    .sort((a, b) => Number(!!b.dropp) * 2 + Number(!!b.bilde) - (Number(!!a.dropp) * 2 + Number(!!a.bilde)))
    .slice(0, 3)
  const forste = vist[0]

  return (
    <>
      <Hode />
      <main className="forbonder">
        <section className="bredde fbtopp" data-uten-vifte={vist.length ? undefined : ""}>
          <div className="fbtekst">
            <p className="fbover">{t("topp.over")}</p>
            <h1>{t("topp.tittel")}</h1>
            <p className="fbingress">{t("topp.ingress")}</p>
            <div className="fbknapper">
              <Link className="knapp" href={SOK}>
                {t("topp.sok")}
              </Link>
              <Link className="knapp kontur" href={forste ? bondeadresse(forste.handle) : "/bonde"}>
                {t("topp.seSide")}
              </Link>
            </div>
            <ul className="fbfakta">
              {(["gratis", "vipps", "selger"] as const).map((n) => (
                <li key={n}>{t.rich(`topp.fakta.${n}`, { b: (del) => <b>{del}</b> })}</li>
              ))}
            </ul>
          </div>
          {vist.length > 0 && (
            // Bare til å se på: rammene er skjult for skjermlesere og kan ikke få fokus.
            <div className="forvifte" aria-hidden="true">
              {vist.map((bonde, i) => (
                <figure key={bonde.handle} className={`skjerm s${i + 1}`}>
                  <div className="skjerminni">
                    <iframe
                      src={bondeadresse(bonde.handle)}
                      width={BREDDE}
                      height={HOYDE}
                      tabIndex={-1}
                      loading="lazy"
                      sandbox={UTEN_SKRIPT}
                      title=""
                    />
                  </div>
                  <figcaption>{bonde.merke}</figcaption>
                </figure>
              ))}
            </div>
          )}
        </section>

        <section className="bredde fbdel" id="dette">
          <h2>{t("dette.tittel")}</h2>
          <p className="under">{t("dette.under")}</p>
          <ul className="fbkort">
            {Object.entries(KORT).map(([nokkel, ikon]) => (
              <li key={nokkel} data-vis="">
                <span className="ikon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {ikon}
                  </svg>
                </span>
                <h3>{t(`dette.${nokkel}.tittel`)}</h3>
                <p>{t(`dette.${nokkel}.tekst`)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="bredde fbbak" data-uten-bilde={forste ? undefined : ""}>
          <div>
            <h2>{t("admin.tittel")}</h2>
            <p className="under">{t("admin.tekst")}</p>
          </div>
          {forste && (
            <figure className="bakbilde" aria-hidden="true">
              <div className="skjerminni">
                <iframe
                  src={bondeadresse(forste.handle)}
                  width={390}
                  height={844}
                  tabIndex={-1}
                  loading="lazy"
                  sandbox={UTEN_SKRIPT}
                  title=""
                />
              </div>
            </figure>
          )}
        </section>

        <section className="bredde fbdel">
          <h2>{t("steg.tittel")}</h2>
          <ol className="steg">
            {STEG.map((steg) => (
              <li key={steg}>
                <b>{t(`steg.${steg}.tittel`)}</b>
                <span>{t(`steg.${steg}.tekst`)}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="bredde fbdel" id="pris">
          <h2>{t("pris.tittel")}</h2>
          <p className="under">{t("pris.under")}</p>
          <div className="priser">
            <Nivakort forsteSesong />
          </div>
          <div className="sammen abo-salg">
            <h3>{t("pris.perSalg")}</h3>
            <Salgstabell />
          </div>
          <div className="sammen abo-salg">
            <h3>{t("pris.sammen.tittel")}</h3>
            <div className="abo-tabell">
              <table>
                <thead>
                  <tr>
                    <td />
                    <th scope="col">{t("pris.sammen.iAaret")}</th>
                    <th scope="col">{t("pris.sammen.perSalg")}</th>
                    <th scope="col">{t("pris.sammen.kunder")}</th>
                  </tr>
                </thead>
                <tbody>
                  {(["wix", "shopify"] as const).map((andre) => (
                    <tr key={andre}>
                      <th scope="row">{t(`pris.sammen.${andre}`)}</th>
                      <td>{t(`pris.sammen.${andre}Aar`)}</td>
                      <td>{t(`pris.sammen.${andre}Salg`)}</td>
                      <td>{t("pris.sammen.selv")}</td>
                    </tr>
                  ))}
                  {NIVAER.map((niva) => {
                    const { andel_dropp: andel, fast_avgift_dropp: avgift } = ANDELER[niva]
                    return (
                      <tr key={niva}>
                        <th scope="row">{t("pris.sammen.oss", { niva: tn(`${niva}.navn`) })}</th>
                        <td>{tn(`${niva}.pris`)}</td>
                        <td>
                          {avgift
                            ? t("pris.sammen.ossSalgAvgift", { avgift, andel })
                            : t("pris.sammen.ossSalg", { andel })}
                        </td>
                        <td>{t("pris.sammen.ossKunder")}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="abo-liten">{t("pris.sammen.liten")}</p>
          </div>
        </section>

        <section className="bredde fbdel">
          <h2>{t("kommer.tittel")}</h2>
          <p className="under">{t("kommer.under")}</p>
          <ul className="kommerliste">
            {KOMMENDE.map((id) => (
              <li key={id}>
                {/* Plassholdere fra Unsplash (design/assets/KILDER.md, «gard/»). */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/for-bonder/${id}.jpg`} alt="" loading="lazy" />
                <b>{tk(`${id}.tittel`)}</b>
                <span className="kommer">{t("kommer.lapp")}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bredde fbdel fbsporsmal">
          <h2>{t("sporsmal.tittel")}</h2>
          <div>
            {SPORSMAL.map((sp, i) => (
              <details key={sp} open={i === 0}>
                <summary>{t(`sporsmal.${sp}.sp`)}</summary>
                <p>{t(`sporsmal.${sp}.svar`)}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bredde fbslutt">
          <h2>{t("slutt.tittel")}</h2>
          <Link className="knapp" href={SOK}>
            {t("topp.sok")}
          </Link>
        </section>
      </main>
      <Bunn />
      <Inntoning />
    </>
  )
}
