import { sokSorter } from "@lib/bk/api"
import { flere } from "@modules/bk/felles/format"
import Filtre from "@modules/bk/bibliotek/filtre"
import { adresse, lesSok, PER_SIDE, Sokeparametre } from "@modules/bk/bibliotek/sok"
import Sokefelt from "@modules/bk/bibliotek/sokefelt"
import Sortkort from "@modules/bk/bibliotek/sortkort"
import { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Plantebiblioteket",
  description: "Et oppslagsverk over sortene blomsterbøndene dyrker.",
}

export default async function Plantebiblioteket(props: { searchParams: Promise<Sokeparametre> }) {
  const tilstand = lesSok(await props.searchParams)
  const grunn = {
    q: tilstand.q || undefined,
    farge: tilstand.farge.join(",") || undefined,
    serie: tilstand.serie ?? undefined,
    levetid: tilstand.levetid ?? undefined,
  }
  // Fasettene fra API-et teller bare blant treffene. For en gruppe med noe valgt spør vi også uten den gruppen,
  // ellers kunne man ikke legge til en farge til eller bytte serie.
  const [svar, utenFarge, utenSerie, utenLevetid] = await Promise.all([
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
      <h1>Plantebiblioteket</h1>
      <p className="bib-ingress">Et oppslagsverk over sortene blomsterbøndene dyrker.</p>
      <Sokefelt tilstand={tilstand} />
      <Filtre tilstand={tilstand} fasetter={fasetter} />

      <p className="bib-antall" role="status">
        {svar.count ? flere(svar.count, "sort", "sorter") : "Ingen sorter passer til søket."}
      </p>
      {svar.count === 0 && (
        <p className="bib-tomt">
          <Link className="lenke" href="/blomst">
            Nullstill søket
          </Link>
        </p>
      )}
      {svar.sorter.length > 0 && (
        <ul className="sortliste bib-liste">
          {svar.sorter.map((sort) => (
            <Sortkort key={sort.id} sort={sort} />
          ))}
        </ul>
      )}

      {sider > 1 && (
        <nav className="bib-sider" aria-label="Sider">
          {tilstand.side > 1 ? (
            <Link className="lenke" href={adresse({ ...tilstand, side: tilstand.side - 1 })} rel="prev">
              Forrige
            </Link>
          ) : (
            <span />
          )}
          <span>
            Side {tilstand.side} av {sider}
          </span>
          {tilstand.side < sider ? (
            <Link className="lenke" href={adresse({ ...tilstand, side: tilstand.side + 1 })} rel="next">
              Neste
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  )
}
