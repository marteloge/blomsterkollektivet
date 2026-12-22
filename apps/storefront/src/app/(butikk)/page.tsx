import { hentDroppliste } from "@lib/bk/api"
import { absolutt, NETTSTED } from "@lib/bk/nettsted"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { EPOST } from "@modules/bk/felles/bunn"
import Droppliste from "@modules/bk/forside/droppliste"
import Nyhetsbrev from "@modules/bk/forside/nyhetsbrev"
import Landingsbunn from "@modules/bk/landing/bunn"
import Kapittellinje from "@modules/bk/landing/kapittellinje"
import Landingskript from "@modules/bk/landing/landingskript"
import Landingstopp from "@modules/bk/landing/topp"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/landing.css"

// FORSIDEN, for den som har hage. Fra design/runde13/anbefalt/index.html. Siden for blomsterbønder er /for-bonder,
// og velgeren i toppen og i kapittellinjen går mellom de to. Klassene er de samme som i skissen.

// Nettstedet og hvem som står bak, for søkemotorene. Bare det vi vet: navnet, adressen og e-posten.
const NETTSTEDET = {
  "@type": "WebSite",
  name: NETTSTED,
  url: absolutt("/"),
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${absolutt("/blomst")}?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
}

const ORGANISASJONEN = { "@type": "Organization", name: NETTSTED, url: absolutt("/"), email: EPOST }

export default async function Forside() {
  const [dropp, t] = await Promise.all([hentDroppliste(), getTranslations("forside")])
  const apent = dropp.some((ett) => ett.status === "apent")
  return (
    <div className="landing">
      <Landingstopp les="hage" apent={apent} />
      <main>
        <Kapittellinje
          les="hage"
          kapitler={[
            { id: "dropp", navn: t("dropp.tittel") },
            { id: "nyhetsbrev", navn: t("brev.tittel") },
          ]}
        />
        <section className="kapittel forst bredde" id="dropp">
          <header className="kapittelhode">
            <h2>{t("dropp.tittel")}</h2>
            <p>{t("dropp.tekst")}</p>
          </header>
          <Droppliste dropp={dropp} />
        </section>
      </main>
      <Landingsbunn>
        <section className="bredde tekst">
          <h2>{t("bonde.tittel")}</h2>
          <p>{t("bonde.tekst")}</p>
          <Link className="knapp" href="/for-bonder">
            {t("bonde.blimed")}
          </Link>
        </section>
        <section className="bredde brev" id="nyhetsbrev">
          <h2>{t("brev.tittel")}</h2>
          <Nyhetsbrev />
        </section>
      </Landingsbunn>
      <Landingskript />
      <StrukturertData data={NETTSTEDET} />
      <StrukturertData data={ORGANISASJONEN} />
    </div>
  )
}
