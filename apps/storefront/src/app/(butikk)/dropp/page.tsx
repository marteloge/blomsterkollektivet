import { hentDroppliste } from "@lib/bk/api"
import { absolutt, droppadresse, sidedata } from "@lib/bk/nettsted"
import { bondeneI } from "@modules/bk/felles/bondemerke"
import Pluggene from "@modules/bk/alledropp/pluggene"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import Inntoning from "@modules/bk/felles/inntoning"
import Droppliste, { apneForst } from "@modules/bk/forside/droppliste"
import { Metadata } from "next"
import { CSSProperties } from "react"
import { getLocale, getTranslations } from "next-intl/server"
import "styles/landing.css"
import "styles/alle-dropp.css"

// ALLE DROPP: /dropp, fra design/runde13/anbefalt/alle-dropp.html. Klassene er de samme som i skissen.
// Hva et dropp er, Martes animerte plugger (#plugg), slik virker et dropp, og droppene fra alle bøndene (#droppene):
// de åpne først, så de som kommer. Samme kort som på forsiden. Søkemotorene får siden som CollectionPage med droppene som ItemList.

const tekster = async () => {
  const t = await getTranslations("dropp.liste")
  return { tittel: t("tittel"), beskrivelse: t("beskrivelse") }
}

export async function generateMetadata(): Promise<Metadata> {
  return sidedata({ ...(await tekster()), sti: "/dropp", bilde: null })
}

const STEG = ["en", "to", "tre"] as const

export default async function AlleDropp() {
  const [hentet, { tittel, beskrivelse }, t, sprak] = await Promise.all([
    hentDroppliste(),
    tekster(),
    getTranslations("dropp.liste"),
    getLocale(),
  ])
  const dropp = apneForst(hentet)
  const apent = dropp.some((ett) => ett.status === "apent")

  return (
    <>
      <Hode aktiv="dropp" />
      <div className="landing">
        <main className="alledropp">
          <section className="sidetopp" aria-labelledby="alledropp-tittel">
            <div className="bredde">
              <h1 id="alledropp-tittel">{t("topp.tittel")}</h1>
              <p>{t("topp.tekst")}</p>
              <a className="knapp" href="#droppene">
                {apent ? t("topp.seApne") : t("topp.seKommende")}
              </a>
            </div>
          </section>

          <Pluggene />

          <section className="kapittel" aria-labelledby="alledropp-slik">
            <div className="bredde">
              <header className="kapittelhode" data-vis="">
                <h2 id="alledropp-slik">{t("slik.tittel")}</h2>
              </header>
              <ol className="steg">
                {STEG.map((steg, i) => (
                  <li key={steg} data-vis="" style={{ "--i": i } as CSSProperties}>
                    <b>{t(`slik.${steg}.tittel`)}</b>
                    {t(`slik.${steg}.tekst`)}
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="kapittel k-dropp" id="droppene" aria-labelledby="alledropp-droppene">
            <div className="bredde">
              <header className="kapittelhode" data-vis="">
                {dropp.length > 0 && (
                  <p className="kmerke">
                    {apent ? (
                      <span className="status s-na">{t("droppene.apent")}</span>
                    ) : (
                      <span className="status s-forst">{t("droppene.kommer")}</span>
                    )}
                  </p>
                )}
                <h2 id="alledropp-droppene">{apent ? t("droppene.tittelApne") : t("droppene.tittelKommer")}</h2>
                {dropp.length > 0 && <p>{t("droppene.tekst")}</p>}
              </header>
              <Droppliste dropp={dropp} />
            </div>
          </section>
        </main>
      </div>
      <Bunn />
      <Inntoning />
      <StrukturertData
        data={{
          "@type": "CollectionPage",
          name: tittel,
          description: beskrivelse,
          url: absolutt("/dropp"),
          inLanguage: sprak,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: dropp.length,
            itemListElement: dropp.map((ett, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: [ett.navn, ...bondeneI(ett).map((bonde) => bonde.merke)].join(", "),
              url: absolutt(droppadresse(ett.bonde?.handle, ett.handle)),
            })),
          },
        }}
      />
    </>
  )
}
