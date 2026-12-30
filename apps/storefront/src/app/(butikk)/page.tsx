import { hentBonder, hentDroppliste } from "@lib/bk/api"
import { hentDyrkere, utvalgteBonder, utvalgteDropp } from "@lib/bk/forside"
import { absolutt, NETTSTED } from "@lib/bk/nettsted"
import { erProvebonde, erProvedropp } from "@lib/bk/prove"
import { Dropppanelene } from "@modules/bk/alledropp/dropppanel"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { EPOST } from "@modules/bk/felles/bunn"
import Bondefliser from "@modules/bk/forside/bondefliser"
import HvemDyrker from "@modules/bk/forside/hvem-dyrker"
import Nyhetsbrev from "@modules/bk/forside/nyhetsbrev"
import VilSkape from "@modules/bk/forside/vil-skape"
import Landingsbunn from "@modules/bk/landing/bunn"
import Landingskript from "@modules/bk/landing/landingskript"
import { Svevhode, Svevtopp } from "@modules/bk/landing/svev"
import { Bondebryter, Bondeknapp } from "@modules/bk/landing/tmp-bondevei"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/landing.css"
import "styles/kommer.css"
import "styles/forside.css"
import "styles/svev.css"

// FORSIDEN, for den som har hage. Fra design/runde13/anbefalt/index.html, med toppen «Svev» fra 2026-12-29
// (landing/svev.tsx). Siden for blomsterbønder er /for-bonder, og lenken dit står i menyen. Menyen er den eneste
// raden med lenker: kapittellinjen og velgeren «For deg med hage | For bønder» er tatt ut (Svev 5, «Én meny holder»).
// Klassene er de samme som i skissen, og stilen som bare gjelder her, står i styles/forside.css under .forside og i
// styles/svev.css under .svev. Alt som ser ut som data, er data fra Medusa: sortene og hvem som dyrker dem, bøndene
// og droppene. Hver del har en tom tilstand, for i starten finnes det få eller ingen.
//
// PRØVEDATA (lib/bk/prove.ts) er ikke salg og står ikke på forsiden: droppene og bøndene som er prøve, tas ut før
// noe regnes ut, så «Se åpne dropp» aldri sender kunden til et prøvedropp. De vises for seg på /dropp og /bonde.

// Nettstedet og hvem som står bak, for søkemotorene. Bare det vi vet: navnet, adressen og e-posten.
const NETTSTEDET = {
  "@type": "WebSite",
  name: NETTSTED,
  url: absolutt("/"),
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${absolutt("/blomst")}?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
}

const ORGANISASJONEN = {
  "@type": "Organization",
  name: NETTSTED,
  url: absolutt("/"),
  email: EPOST,
}

// MIDLERTIDIG: ?vei=a til d velger mellom forslagene til veien over til siden for bønder (design/runde23/).
export default async function Forside({ searchParams }: { searchParams: Promise<{ vei?: string }> }) {
  const { vei } = await searchParams
  const [droppliste, bondeliste, dyrkere, t] = await Promise.all([
    hentDroppliste(),
    hentBonder(),
    hentDyrkere(),
    getTranslations("forside"),
  ])
  const alleDropp = droppliste.filter((ett) => !erProvedropp(ett))
  const apent = alleDropp.some((ett) => ett.status === "apent")
  const dropp = utvalgteDropp(alleDropp)
  const bonder = utvalgteBonder(bondeliste.filter((bonde) => !erProvebonde(bonde.handle)))
  // Klyngen viser bare sortene med frilagt blomsterhode. En prøvebonde står ikke som dyrker.
  const sorter = dyrkere
    .filter((sort) => sort.portrett)
    .map((sort) => ({ ...sort, bonder: sort.bonder.filter((bonde) => !erProvebonde(bonde.handle)) }))
  // Rekkefølgen (Marte 2026-12-29): er et dropp åpent, står droppene først, for det er det man kan kjøpe nå, og
  // knappen i toppen går dit. Ellers står blomstene først, så siden ikke åpner med «Ingen dropp er åpne».
  const rekkefolge = apent
    ? (["dropp", "planter", "bonder"] as const)
    : (["planter", "bonder", "dropp"] as const)

  const kapitler = {
    planter: (
      <section
        key="planter"
        className="kapittel k-planter"
        id="planter"
        aria-labelledby="h-planter"
      >
        <div className="bredde">
          {/* Bare overskriften, og lenken til plantebiblioteket til høyre (Marte 2026-12-30). Søk og filter står der. */}
          <div className="kapitteltopp">
            <header className="kapittelhode" data-vis="">
              <h2 id="h-planter">{t("planter.tittel")}</h2>
              {sorter.length === 0 && <p>{t("planter.tomt")}</p>}
            </header>
            <Link className="pil" href="/blomst">
              {t("planter.seBiblioteket")}
            </Link>
          </div>
          {sorter.length > 0 && <HvemDyrker sorter={sorter} />}
        </div>
      </section>
    ),
    bonder: (
      <section
        key="bonder"
        className="kapittel k-bonder"
        id="bonder"
        aria-labelledby="h-bonder"
      >
        <div className="bredde">
          <div className="kapitteltopp">
            <header className="kapittelhode" data-vis="">
              <h2 id="h-bonder">{t("bonder.tittel")}</h2>
              {/* Bare når ingen bønder er der ennå. Med bønder står overskriften alene (Marte 2026-12-30). */}
              {bonder.length === 0 && <p>{t("bonder.ingen")}</p>}
            </header>
            {bonder.length > 0 && (
              <Link className="pil" href="/bonde">
                {t("bonder.seAlle")}
              </Link>
            )}
          </div>
          <div className="finn" data-vis="">
            <Bondefliser bonder={bonder} />
          </div>
        </div>
      </section>
    ),
    dropp: (
      <section
        key="dropp"
        className="kapittel k-dropp"
        id="dropp"
        aria-labelledby="h-dropp"
      >
        <div className="bredde">
          <div className="kapitteltopp">
            <header className="kapittelhode" data-vis="">
              {apent && (
                <p className="kmerke">
                  <span className="status s-na">{t("droppene.apent")}</span>
                </p>
              )}
              <h2 id="h-dropp">
                {t(apent ? "droppene.tittelApent" : "droppene.tittel")}
              </h2>
              <p>{t("droppene.tekst")}</p>
            </header>
            <Link className="pil" href="/dropp">
              {t("droppene.seAlle")}
            </Link>
          </div>
          {dropp.length > 0 ? (
            <Dropppanelene dropp={dropp} />
          ) : (
            <div className="droppetom" data-vis="">
              <i className="m-knopp" aria-hidden="true"></i>
              <div>
                <h3>{t("droppene.tom")}</h3>
                <p>{t("droppene.tomTekst")}</p>
                <a className="pil" href="#nyhetsbrev">
                  {t("droppene.tomLenke")}
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
    ),
  }

  return (
    <div className="landing forside">
      <Svevhode hopp={`#${rekkefolge[0]}`} />
      <main>
        {/* Knappen går til droppene (#dropp) når et dropp er åpent, og ellers til blomstene (#planter)
            (Marte 2026-12-29). Ingressen sier da at man kan bestille nå, ikke at man får beskjed. */}
        <Svevtopp
          over={t("topp.over")}
          tittel={t.rich("topp.tittel", { k: (del) => <em>{del}</em> })}
          intro={t(apent ? "topp.tekstApent" : "topp.tekst")}
          knapp={{ tekst: t(apent ? "topp.knappApent" : "topp.knapp"), href: apent ? "#dropp" : "#planter", pil: "→" }}
          bryter={vei === "a" ? <Bondebryter side="kunde" /> : null}
        />
        {rekkefolge.map((id) => kapitler[id])}
        <VilSkape />
      </main>
      {vei === "b" || vei === "c" || vei === "d" ? <Bondeknapp side="kunde" utgave={vei} /> : null}
      <Landingsbunn>
        {/* Skjemaet har selv id="nyhetsbrev", så lenkene hit treffer det. */}
        <section className="bredde brev" aria-labelledby="h-brev">
          <h2 id="h-brev">{t("brev.tittel")}</h2>
          <p>{t("brev.tekst")}</p>
          <Nyhetsbrev />
        </section>
        <section className="bredde k-forbonder" aria-labelledby="h-forbonder">
          <div className="forbonderflate" data-vis="">
            <h2 id="h-forbonder">{t("forBonder.tittel")}</h2>
            <p>{t("forBonder.tekst")}</p>
            <div className="knapprad">
              <Link className="knapp" href="/for-bonder">
                {t("forBonder.knapp")}
              </Link>
              <Link className="pil" href="/konto/bli-bonde">
                {t("forBonder.sok")}
              </Link>
            </div>
          </div>
        </section>
      </Landingsbunn>
      <Landingskript />
      <StrukturertData data={NETTSTEDET} />
      <StrukturertData data={ORGANISASJONEN} />
    </div>
  )
}
