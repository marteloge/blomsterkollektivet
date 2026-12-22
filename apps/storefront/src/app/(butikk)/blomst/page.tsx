import { hentSlekter, sokSorter } from "@lib/bk/api"
import { sidedata } from "@lib/bk/nettsted"
import Filtre from "@modules/bk/bibliotek/filtre"
import Slektrad from "@modules/bk/bibliotek/slektrad"
import { adresse, lesSok, PER_SIDE, Sokeparametre } from "@modules/bk/bibliotek/sok"
import Sokefelt from "@modules/bk/bibliotek/sokefelt"
import Sortkort from "@modules/bk/bibliotek/sortkort"
import { somListe } from "@modules/bk/bibliotek/tekster"
import { Metadata } from "next"
import { getFormatter, getTranslations } from "next-intl/server"
import Link from "next/link"
import { redirect } from "next/navigation"
import { cache } from "react"

type Props = { searchParams: Promise<Sokeparametre> }

// Metadataene og siden trenger begge slektene. Slik hentes de bare én gang per visning.
const slekterNa = cache(hentSlekter)

// Et søk eller et filter gir en side med de samme sortene i et annet utvalg. Søkemotorene skal bare ha /blomst,
// men følge lenkene videre til sortene.
const SOKEPARAMETRE = ["q", "farge", "serie", "levetid", "side"]

// Med mange slekter blir listen for lang til en beskrivelse, så bare de første nevnes.
const FLEST_I_BESKRIVELSEN = 6

export async function generateMetadata(props: Props): Promise<Metadata> {
  const [parametre, slekter, t, format] = await Promise.all([
    props.searchParams,
    slekterNa(),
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
    robots: SOKEPARAMETRE.some((navn) => navn in parametre) ? { index: false, follow: true } : undefined,
  }
}

export default async function Plantebiblioteket(props: Props) {
  const tilstand = lesSok(await props.searchParams)
  const t = await getTranslations("bibliotek")
  const grunn = {
    q: tilstand.q || undefined,
    farge: tilstand.farge.join(",") || undefined,
    serie: tilstand.serie ?? undefined,
    levetid: tilstand.levetid ?? undefined,
  }
  // Fasettene fra API-et teller bare blant treffene. For en gruppe med noe valgt spør vi også uten den gruppen,
  // ellers kunne man ikke legge til en farge til eller bytte serie.
  const [slekter, svar, utenFarge, utenSerie, utenLevetid] = await Promise.all([
    slekterNa(),
    sokSorter({ ...grunn, limit: PER_SIDE, offset: (tilstand.side - 1) * PER_SIDE }),
    grunn.farge ? sokSorter({ ...grunn, farge: undefined, limit: 1 }) : null,
    grunn.serie ? sokSorter({ ...grunn, serie: undefined, limit: 1 }) : null,
    grunn.levetid ? sokSorter({ ...grunn, levetid: undefined, limit: 1 }) : null,
  ])
  const fasetter = {
    farge: (utenFarge ?? svar).facets.fargegrupper?.values ?? [],
    serie: (utenSerie ?? svar).facets.serie?.values ?? [],
    levetid: (utenLevetid ?? svar).facets.levetid?.values ?? [],
  }
  const sider = Math.ceil(svar.count / PER_SIDE)
  // En gammel lenke kan peke forbi siste side når det er færre sorter nå. Da går vi til den siste.
  if (svar.count > 0 && tilstand.side > sider) {
    redirect(adresse({ ...tilstand, side: sider }))
  }

  return (
    <div className="bredde bib-sokeside">
      <h1>{t("tittel")}</h1>
      <p className="bib-ingress">{t("ingress")}</p>
      <Slektrad slekter={slekter} />
      <Sokefelt tilstand={tilstand} />
      <Filtre tilstand={tilstand} fasetter={fasetter} />

      <p className="bib-antall" role="status">
        {svar.count ? t("antallSorter", { antall: svar.count }) : t("sok.ingen")}
      </p>
      {svar.count === 0 && (
        <p className="bib-tomt">
          <Link className="lenke" href="/blomst">
            {t("sok.nullstillSoket")}
          </Link>
        </p>
      )}
      {svar.sorter.length > 0 && (
        <ul className="sortliste bib-liste">
          {svar.sorter.map((sort) => (
            <Sortkort key={sort.id} sort={sort} slekt={sort.art.slekt.handle} />
          ))}
        </ul>
      )}

      {sider > 1 && (
        <nav className="bib-sider" aria-label={t("sok.sider")}>
          {tilstand.side > 1 ? (
            <Link className="lenke" href={adresse({ ...tilstand, side: tilstand.side - 1 })} rel="prev">
              {t("sok.forrige")}
            </Link>
          ) : (
            <span />
          )}
          <span>{t("sok.side", { side: tilstand.side, sider })}</span>
          {tilstand.side < sider ? (
            <Link className="lenke" href={adresse({ ...tilstand, side: tilstand.side + 1 })} rel="next">
              {t("sok.neste")}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  )
}
