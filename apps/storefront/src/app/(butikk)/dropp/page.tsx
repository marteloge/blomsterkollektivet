import { hentDroppliste } from "@lib/bk/api"
import { absolutt, droppadresse, NETTSTED, sidedata } from "@lib/bk/nettsted"
import Brodsmuler from "@modules/bk/bibliotek/brodsmuler"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import Inntoning from "@modules/bk/felles/inntoning"
import Droppliste from "@modules/bk/forside/droppliste"
import { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/bibliotek.css"

// Alle dropp: /dropp, de åpne og kommende droppene fra alle bøndene (docs/sidekart.md). Samme liste og samme kort
// som på forsiden (#dropp). Søkemotorene får siden som CollectionPage med droppene som ItemList.

const tekster = async () => {
  const t = await getTranslations("dropp.liste")
  return { tittel: t("tittel"), beskrivelse: t("beskrivelse") }
}

export async function generateMetadata(): Promise<Metadata> {
  return sidedata({ ...(await tekster()), sti: "/dropp", bilde: null })
}

export default async function AlleDropp() {
  const [dropp, { tittel, beskrivelse }, t, felles, sprak] = await Promise.all([
    hentDroppliste(),
    tekster(),
    getTranslations("forside.dropp"),
    getTranslations("felles.hode"),
    getLocale(),
  ])

  return (
    <>
      <Hode />
      <main className="bredde alle-dropp">
        <Brodsmuler
          ledd={[
            { navn: NETTSTED, sti: "/" },
            { navn: felles("dropp"), sti: "/dropp" },
          ]}
        />
        <h1>{t("tittel")}</h1>
        <p className="under">{t("tekst")}</p>
        <Droppliste dropp={dropp} />
        <div className="varsle">
          <p>
            {t("varsle")}{" "}
            <Link className="lenke" href="/#nyhetsbrev">
              {t("meldPa")}
            </Link>
          </p>
        </div>
      </main>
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
              name: ett.bonde ? `${ett.navn}, ${ett.bonde.merke}` : ett.navn,
              url: absolutt(droppadresse(ett.bonde?.handle, ett.handle)),
            })),
          },
        }}
      />
    </>
  )
}
