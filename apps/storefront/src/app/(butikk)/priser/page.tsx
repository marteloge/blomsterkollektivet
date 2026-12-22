import { ANDELER, NIVAER } from "@lib/bk/niva"
import { sidedata } from "@lib/bk/nettsted"
import { Nivakort, Salgstabell } from "@modules/bk/abonnement/nivaer"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import Inntoning from "@modules/bk/felles/inntoning"
import Regneeksempel from "@modules/bk/forbonder/regneeksempel"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/abonnement.css"
import "styles/landing.css"
import "styles/priser.css"

// PRISENE: /priser, hva det koster å selge i Blomsterkollektivet. En rolig side i samme uttrykk som /for-bonder, uten
// toppen med tegningene. Kortene og tabellen per salg er de samme som på /admin/abonnement
// (modules/bk/abonnement/nivaer.tsx), og regneeksempelet regner med ANDELER (lib/bk/niva.ts) og årsprisen i tekstene
// (admin.abonnement.nivaer.<niva>.pris), så tallene står ett sted. Satsene er et forslag (docs/prismodell.md).

const SPORSMAL = ["foretak", "betaling", "hvem", "pakker", "kundene", "prove"] as const

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("priser.meta")
  return sidedata({ tittel: t("tittel"), beskrivelse: t("beskrivelse"), sti: "/priser", bilde: null })
}

export default async function Priser() {
  const [t, tn] = await Promise.all([getTranslations("priser"), getTranslations("admin.abonnement.nivaer")])
  // Årsprisen står som tekst («1 490 kr»). Sifrene i den er tallet.
  const nivaer = NIVAER.map((niva) => ({
    niva,
    navn: tn(`${niva}.navn`),
    aarspris: Number(tn(`${niva}.pris`).replace(/\D/g, "")),
    andel: ANDELER[niva].andel_dropp,
    avgift: ANDELER[niva].fast_avgift_dropp,
  }))

  return (
    <>
      <Hode aktiv="forBonder" />
      <div className="landing">
        <main className="priser">
          <header className="bredde pristopp">
            <h1>{t("tittel")}</h1>
            <p className="ingress">{t("ingress")}</p>
            <p className="liten">{t("forslag")}</p>
          </header>

          <section className="bredde prisdel" aria-labelledby="p-nivaer" data-vis="">
            <h2 id="p-nivaer" className="skjult">
              {t("nivaer")}
            </h2>
            <Nivakort forsteSesong />
          </section>

          <section className="bredde prisdel abo-salg" aria-labelledby="p-salg" data-vis="">
            <h2 id="p-salg">{t("perSalg")}</h2>
            <Salgstabell />
          </section>

          <section className="bredde prisdel" aria-labelledby="p-regn" data-vis="">
            <h2 id="p-regn">{t("regn.tittel")}</h2>
            <p className="under">{t("regn.tekst")}</p>
            <Regneeksempel nivaer={nivaer} />
            <p className="liten">{t("regn.liten")}</p>
          </section>

          <section className="bredde prisdel abo-salg" aria-labelledby="p-sammen" data-vis="">
            <h2 id="p-sammen">{t("sammen.tittel")}</h2>
            <div className="abo-tabell">
              <table>
                <thead>
                  <tr>
                    <td />
                    <th scope="col">{t("sammen.iAaret")}</th>
                    <th scope="col">{t("sammen.perSalg")}</th>
                    <th scope="col">{t("sammen.kunder")}</th>
                  </tr>
                </thead>
                <tbody>
                  {(["wix", "shopify"] as const).map((andre) => (
                    <tr key={andre}>
                      <th scope="row">{t(`sammen.${andre}`)}</th>
                      <td>{t(`sammen.${andre}Aar`)}</td>
                      <td>{t(`sammen.${andre}Salg`)}</td>
                      <td>{t("sammen.selv")}</td>
                    </tr>
                  ))}
                  {nivaer.map(({ niva, navn, andel, avgift }) => (
                    <tr key={niva}>
                      <th scope="row">{t("sammen.oss", { niva: navn })}</th>
                      <td>{tn(`${niva}.pris`)}</td>
                      <td>
                        {avgift ? t("sammen.ossSalgAvgift", { avgift, andel }) : t("sammen.ossSalg", { andel })}
                      </td>
                      <td>{t("sammen.ossKunder")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="abo-liten">{t("sammen.liten")}</p>
          </section>

          <section className="bredde prisdel prissporsmal" aria-labelledby="p-sporsmal">
            <h2 id="p-sporsmal">{t("sporsmal.tittel")}</h2>
            <div>
              {SPORSMAL.map((sp, i) => (
                <details key={sp} open={i === 0}>
                  <summary>{t(`sporsmal.${sp}.sp`)}</summary>
                  <p>{t(`sporsmal.${sp}.svar`)}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="bredde prisslutt">
            <h2>{t("slutt.tittel")}</h2>
            <div className="knapprad">
              <Link className="knapp" href="/konto/bli-bonde">
                {t("slutt.sok")}
              </Link>
              <Link className="pil" href="/for-bonder">
                {t("slutt.tilbake")}
              </Link>
            </div>
          </section>
        </main>
      </div>
      <Bunn />
      <Inntoning />
    </>
  )
}
