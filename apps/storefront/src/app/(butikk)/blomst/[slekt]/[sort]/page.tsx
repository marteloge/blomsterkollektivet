import { hentSortISlekt } from "@lib/bk/api"
import { absolutt, sidedata, slektsadresse, sortadresse } from "@lib/bk/nettsted"
import { SortISlekt } from "@lib/bk/typer"
import Brodsmuler from "@modules/bk/bibliotek/brodsmuler"
import { artsfakta, hoydeFor } from "@modules/bk/bibliotek/fakta"
import HvemSelger from "@modules/bk/bibliotek/hvem-selger"
import Kreditering from "@modules/bk/bibliotek/kreditering"
import { hvaErSorten, sortssporsmal } from "@modules/bk/bibliotek/sporsmal"
import SporsmalOgSvar from "@modules/bk/bibliotek/sporsmal-og-svar"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { Folgknapp } from "@modules/bk/folg/folgknapp"
import {
  artsnavnMidt,
  bildeMedRolle,
  cm,
  Formaterer,
  navnPa,
  Oversetter,
  portrettAlt,
  stilkerAlt,
} from "@modules/bk/bibliotek/tekster"
import { stor } from "@modules/bk/felles/format"
import { Metadata } from "next"
import { getFormatter, getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache, ReactNode } from "react"

// Sortens side: /blomst/<slekt>/<sort>. Arten står ikke i adressen, den er et avsnitt på slektssiden.

type Props = { params: Promise<{ slekt: string; sort: string }> }

// Metadataene og siden spør etter samme sort. Slik hentes den bare én gang per visning.
const hent = cache(hentSortISlekt)

// Stilkene viser mest av planten, så de deles først. Uten dem blomsterhodet.
const delingsbilde = (t: Oversetter, sort: SortISlekt) => {
  const stilker = bildeMedRolle(sort.bilder, "stilker")
  if (stilker) {
    return { url: stilker.url, alt: stilkerAlt(t, sort.fullt_navn) }
  }
  const portrett = bildeMedRolle(sort.bilder, "portrett")
  return portrett ? { url: portrett.url, alt: portrettAlt(t, sort.fullt_navn) } : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slekt, sort: handle } = await props.params
  const sort = await hent(slekt, handle)
  if (!sort) {
    return {}
  }
  const t = await getTranslations("bibliotek")
  const blomst = cm(sort.blomst_cm_min, sort.blomst_cm_max)
  const kort = [
    sort.farge,
    blomst && t("sort.blomstKort", { blomst }),
    navnPa(t, "levetid", sort.art.levetid).toLowerCase(),
  ].filter(Boolean)
  return sidedata({
    tittel: `${sort.fullt_navn} (${sort.art.navn ?? sort.art.latinsk_navn})`,
    beskrivelse: [hvaErSorten(t, sort), `${stor(kort.join(", "))}.`, sort.omtale].filter(Boolean).join(" "),
    sti: sortadresse(sort.art.slekt.handle, sort.handle),
    bilde: delingsbilde(t, sort),
  })
}

// Bare radene som har en verdi.
const fakta = (t: Oversetter, format: Formaterer, sort: SortISlekt) =>
  (
    [
      [t("fakta.farge"), sort.farge && stor(sort.farge)],
      [t("fakta.blomst"), cm(sort.blomst_cm_min, sort.blomst_cm_max)],
      [t("fakta.egenskaper"), sort.egenskaper.length > 0 && stor(sort.egenskaper.join(", "))],
      ...artsfakta(t, format, sort.art, hoydeFor(sort, sort.art)),
      [
        t("fakta.serie"),
        sort.serie && (
          <>
            {sort.serie.navn}
            {sort.serie.omtale && <span className="bib-mer">{sort.serie.omtale}</span>}
          </>
        ),
      ],
      [t("fakta.foredler"), sort.serie?.foredler],
    ] as [string, ReactNode][]
  ).filter(([, verdi]) => verdi)

// Taxon med arten og slekten over seg, så svarmotorene ser hvor sorten hører hjemme.
const taxon = (sort: SortISlekt, bilder: string[]) => {
  const { art } = sort
  const { slekt } = art
  const artsnavn = [art.navn, ...art.andre_navn].filter(Boolean)
  return {
    "@type": "Taxon",
    name: sort.fullt_navn,
    taxonRank: "cultivar",
    alternateName: sort.andre_navn.length ? sort.andre_navn : undefined,
    image: bilder.length ? bilder.map(absolutt) : undefined,
    url: absolutt(sortadresse(slekt.handle, sort.handle)),
    description: sort.omtale ?? undefined,
    parentTaxon: {
      "@type": "Taxon",
      name: art.latinsk_navn,
      taxonRank: "species",
      alternateName: artsnavn.length ? artsnavn : undefined,
      url: absolutt(`${slektsadresse(slekt.handle)}#${art.handle}`),
      parentTaxon: {
        "@type": "Taxon",
        name: slekt.latinsk_navn,
        taxonRank: "genus",
        alternateName: slekt.navn !== slekt.latinsk_navn ? slekt.navn : undefined,
        url: absolutt(slektsadresse(slekt.handle)),
      },
    },
  }
}

export default async function Sortside(props: Props) {
  const { slekt: slekthandle, sort: handle } = await props.params
  const sort = await hent(slekthandle, handle)
  if (!sort) {
    notFound()
  }
  const [t, tf, format] = await Promise.all([
    getTranslations("bibliotek"),
    getTranslations("folg.plante"),
    getFormatter(),
  ])
  const { art } = sort
  const { slekt } = art
  const stilker = bildeMedRolle(sort.bilder, "stilker")
  const portrett = bildeMedRolle(sort.bilder, "portrett")
  const bilder = [
    stilker && {
      bilde: stilker,
      hva: t("bilde.stilkene"),
      alt: stilkerAlt(t, sort.fullt_navn),
      klasse: "bib-stilker",
    },
    portrett && {
      bilde: portrett,
      hva: t("bilde.blomsterhodet"),
      alt: portrettAlt(t, sort.fullt_navn),
      klasse: "bib-portrett",
    },
  ].filter((bilde) => bilde !== null)

  return (
    <div className="bredde bib-sortside">
      <Brodsmuler
        ledd={[
          { navn: t("tittel"), sti: "/blomst" },
          { navn: slekt.navn, sti: slektsadresse(slekt.handle) },
          { navn: sort.fullt_navn, sti: sortadresse(slekt.handle, sort.handle) },
        ]}
      />

      <div className="bib-sortinn">
        <header className="bib-topp">
          {sort.serie && <p className="serie">{sort.serie.navn}</p>}
          <h1>{sort.fullt_navn}</h1>
          <p className="bib-arten">
            {art.navn && <>{art.navn} · </>}
            <i lang="la">{art.latinsk_navn}</i>
          </p>
          {sort.omtale && <p className="bib-omtale">{sort.omtale}</p>}
          <div className="folgfelt">
            <Folgknapp
              variant="stor"
              info={{
                mal: { type: "sort", slekt: slekt.handle, handle: sort.handle },
                navn: sort.fullt_navn,
                bilde: portrett?.url ?? null,
              }}
            />
            <p className="folglinje">{tf("linje", { navn: sort.fullt_navn })}</p>
          </div>
        </header>

        {bilder.length > 0 && (
          <figure className="bib-bilder">
            <div className={`bib-ramme${bilder.length === 1 ? " bib-ett" : ""}`}>
              {bilder.map(({ bilde, alt, klasse }) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={bilde.url} className={klasse} src={bilde.url} alt={alt} />
              ))}
            </div>
            <figcaption>
              <Kreditering bilder={bilder} />
            </figcaption>
          </figure>
        )}

        <div className="bib-resten">
          <dl className="fakta bib-fakta">
            {fakta(t, format, sort).map(([navn, verdi]) => (
              <div key={navn}>
                <dt>{navn}</dt>
                <dd>{verdi}</dd>
              </div>
            ))}
          </dl>

          {(art.omtale || art.dyrkerad) && (
            <section className="bib-omarten" aria-labelledby="bib-omarten">
              <h2 id="bib-omarten">{t("sort.om", { art: artsnavnMidt(art) })}</h2>
              {art.omtale && <p>{art.omtale}</p>}
              {art.dyrkerad && (
                <>
                  <h3>{t("dyrkerad")}</h3>
                  <p>{art.dyrkerad}</p>
                </>
              )}
            </section>
          )}

          <HvemSelger selgesI={sort.selges_i} navn={sort.fullt_navn} />
        </div>
      </div>

      <section className="bib-blokk" aria-labelledby="bib-islekten">
        <h2 id="bib-islekten">
          {sort.i_slekten.length
            ? t("sort.flereSorter", { slekt: slekt.navn })
            : t("sort.slekten", { slekt: slekt.navn })}
        </h2>
        {sort.i_slekten.length > 0 && (
          <ul className="bib-naboer">
            {sort.i_slekten.map((nabo) => (
              <li key={nabo.handle}>
                <Link href={sortadresse(slekt.handle, nabo.handle)}>
                  {nabo.portrett ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={nabo.portrett} alt="" loading="lazy" />
                  ) : (
                    <span className="bib-utenbilde" />
                  )}
                  <span>{nabo.fullt_navn}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="bib-allesorter">
          <Link className="lenke" href={slektsadresse(slekt.handle)}>
            {sort.antall_i_slekten > 1
              ? t("sort.seAlle", { antall: sort.antall_i_slekten, slekt: slekt.navn })
              : t("sort.omSlekten", { slekt: slekt.navn })}
          </Link>
        </p>
      </section>

      <SporsmalOgSvar par={sortssporsmal(t, format, sort)} />

      <StrukturertData data={taxon(sort, bilder.map(({ bilde }) => bilde.url))} />
    </div>
  )
}
