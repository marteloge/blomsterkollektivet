import { hentOversikt, hentSlekter } from "@lib/bk/api"
import { absolutt, sidedata, slektsadresse, sortadresse } from "@lib/bk/nettsted"
import Feilmelding from "@modules/bk/bibliotek/feilmelding"
import { skillProve } from "@modules/bk/bibliotek/skillprove"
import Slektrad from "@modules/bk/bibliotek/slektrad"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { somListe } from "@modules/bk/bibliotek/tekster"
import Utforsker from "@modules/bk/bibliotek/utforsker"
import { KAPSEL_MENY, KAPSEL_VISNING, lesHusket, lesUtvalg, Parametre, UTVALGSPARAMETRE } from "@modules/bk/bibliotek/utvalg"
import { Metadata } from "next"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"
import { cookies } from "next/headers"
import { cache } from "react"
import "styles/bibliotek-oversikt.css"

// PLANTEBIBLIOTEKET: /blomst, alle sortene som blomsterhoder med navn (Svev, designmalen #bibliotek), med søk, filtre
// og panelet for den valgte sorten. Utvalget står i adressen og tegnes her første gang, så siden kan leses uten
// JavaScript og av søkemotorene. Etterpå filtreres det i nettleseren (Utforsker). Prøvedroppene skilles ut her.

type Props = { searchParams: Promise<Parametre> }

// Metadataene og siden trenger begge slektene. Slik hentes de bare én gang per visning.
const slekterNa = cache(hentSlekter)
const oversiktNa = cache(hentOversikt)

// Med mange slekter blir listen for lang til en beskrivelse, så bare de første nevnes.
const FLEST_I_BESKRIVELSEN = 6

// Et søk eller et filter gir en side med de samme sortene i et annet utvalg. Søkemotorene skal bare ha /blomst, men
// følge lenkene videre til sortene. En gammel lenke med ?serie= eller ?side= får siden uten utvalg, men samme regel.
export async function generateMetadata(props: Props): Promise<Metadata> {
  const [parametre, slekter, t, format] = await Promise.all([
    props.searchParams,
    slekterNa().catch(() => []),
    getTranslations("bibliotek"),
    getFormatter(),
  ])
  const antall = slekter.reduce((sum, slekt) => sum + slekt.antall_sorter, 0)
  const navn = slekter.map((slekt) => slekt.navn)
  const hvilke =
    slekter.length === 1
      ? t("meta.enSlekt", { navn: navn[0] })
      : slekter.length <= FLEST_I_BESKRIVELSEN
        ? t("meta.flereSlekter", { navn: somListe(format, navn) })
        : t("meta.mangeSlekter", {
            antall: slekter.length,
            navn: somListe(format, navn.slice(0, FLEST_I_BESKRIVELSEN)),
          })
  const medBilde = slekter.find((slekt) => slekt.portrett)
  return {
    ...(await sidedata({
      tittel: t("tittel"),
      beskrivelse: antall ? t("meta.beskrivelse", { antall, hvilke }) : t("ingress"),
      sti: "/blomst",
      bilde: medBilde?.portrett ? { url: medBilde.portrett, alt: t("meta.bildeAlt", { navn: medBilde.navn }) } : null,
    })),
    robots: UTVALGSPARAMETRE.some((navn) => navn in parametre) ? { index: false, follow: true } : undefined,
  }
}

export default async function Plantebiblioteket(props: Props) {
  const [parametre, kaker, t, sprak] = await Promise.all([
    props.searchParams,
    cookies(),
    getTranslations("bibliotek"),
    getLocale(),
  ])
  // Svarer ikke Medusa, står siden med en feilmelding i stedet for å feile helt.
  const [sorter, slekter] = await Promise.all([oversiktNa().catch(() => null), slekterNa().catch(() => [])])
  const husket = lesHusket(kaker.get(KAPSEL_VISNING)?.value, kaker.get(KAPSEL_MENY)?.value)

  return (
    <div className="bibside">
      {sorter ? (
        <Utforsker sorter={skillProve(sorter)} start={lesUtvalg(parametre)} husket={husket} sti="/blomst" slekt={null} />
      ) : (
        <Feilmelding tittel={t("tittel")} />
      )}

      <section className="bredde ombib" aria-labelledby="bib-om">
        <h2 id="bib-om">{t("om.tittel")}</h2>
        <p>{t("ingress")}</p>
        <Slektrad slekter={slekter} />
      </section>

      {sorter && (
        <StrukturertData
          data={{
            "@type": "CollectionPage",
            name: t("tittel"),
            description: t("ingress"),
            url: absolutt("/blomst"),
            inLanguage: sprak,
            hasPart: slekter.map((slekt) => ({ "@type": "Taxon", name: slekt.latinsk_navn, url: absolutt(slektsadresse(slekt.handle)) })),
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: sorter.length,
              itemListElement: sorter.map((sort, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: sort.fullt_navn,
                url: absolutt(sortadresse(sort.art.slekt.handle, sort.handle)),
              })),
            },
          }}
        />
      )}
    </div>
  )
}
