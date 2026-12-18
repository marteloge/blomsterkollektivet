import { hentSort } from "@lib/bk/api"
import { Sortoppslag } from "@lib/bk/typer"
import HvemSelger from "@modules/bk/bibliotek/hvem-selger"
import Kreditering from "@modules/bk/bibliotek/kreditering"
import { bildeMedRolle, BRUK, cm, LEVETIDER, navnPa, portrettAlt, stilkerAlt } from "@modules/bk/bibliotek/tekster"
import { stor } from "@modules/bk/felles/format"
import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache, ReactNode } from "react"

// Adressen /blomst/<art>/<sort> står trykket i QR-koder og må aldri endres.

type Props = { params: Promise<{ art: string; sort: string }> }

// Metadataene og siden spør etter samme sort. Slik hentes den bare én gang per visning.
const hent = cache(hentSort)

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { art, sort } = await props.params
  const oppslag = await hent(art, sort)
  if (!oppslag) {
    return {}
  }
  const arten = oppslag.art.norsk_navn ? `${oppslag.art.norsk_navn} (${oppslag.art.latinsk_navn})` : oppslag.art.latinsk_navn
  return {
    title: oppslag.fullt_navn,
    description: `${oppslag.fullt_navn}: ${arten}${oppslag.farge ? `, ${oppslag.farge}` : ""}.`,
  }
}

// Bare radene som har en verdi.
const fakta = (sort: Sortoppslag) =>
  (
    [
      ["Farge", sort.farge && stor(sort.farge)],
      ["Blomst", cm(sort.blomst_cm_min, sort.blomst_cm_max)],
      ["Høyde", cm(sort.hoyde_cm_min, sort.hoyde_cm_max)],
      ["Levetid", sort.art.levetid && navnPa(LEVETIDER, sort.art.levetid)],
      ["Bruk", sort.art.bruk.map((bruk) => navnPa(BRUK, bruk)).join(", ")],
      ["Egenskaper", sort.egenskaper.length > 0 && stor(sort.egenskaper.join(", "))],
      ["Familie", sort.art.familie],
      [
        "Serie",
        sort.serie && (
          <>
            {sort.serie.navn}
            {sort.serie.omtale && <span className="bib-mer">{sort.serie.omtale}</span>}
          </>
        ),
      ],
      ["Foredler", sort.serie?.foredler],
    ] as [string, ReactNode][]
  ).filter(([, verdi]) => verdi)

export default async function Sortside(props: Props) {
  const { art, sort: handle } = await props.params
  const sort = await hent(art, handle)
  if (!sort) {
    notFound()
  }
  const stilker = bildeMedRolle(sort.bilder, "stilker")
  const portrett = bildeMedRolle(sort.bilder, "portrett")
  const bilder = [
    stilker && { bilde: stilker, hva: "Stilkene", alt: stilkerAlt(sort.fullt_navn), klasse: "bib-stilker" },
    portrett && { bilde: portrett, hva: "Blomsterhodet", alt: portrettAlt(sort.fullt_navn), klasse: "bib-portrett" },
  ].filter((bilde) => bilde !== null)

  return (
    <div className="bredde bib-sortside">
      <Link className="tilbake" href="/blomst">
        <svg viewBox="0 0 32 16" aria-hidden="true">
          <path d="M32 8H2M9 1L2 8l7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        <span>Plantebiblioteket</span>
      </Link>

      <div className="bib-sortinn">
        <header className="bib-topp">
          {sort.serie && <p className="serie">{sort.serie.navn}</p>}
          <h1>{sort.fullt_navn}</h1>
          <p className="bib-arten">
            {sort.art.norsk_navn && <>{sort.art.norsk_navn} · </>}
            <i lang="la">{sort.art.latinsk_navn}</i>
          </p>
          {sort.omtale && <p className="bib-omtale">{sort.omtale}</p>}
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
            {fakta(sort).map(([navn, verdi]) => (
              <div key={navn}>
                <dt>{navn}</dt>
                <dd>{verdi}</dd>
              </div>
            ))}
          </dl>

          {sort.art.omtale && (
            <section className="bib-omarten" aria-labelledby="bib-omarten">
              <h2 id="bib-omarten">Om {sort.art.norsk_navn?.toLowerCase() ?? sort.art.latinsk_navn}</h2>
              <p>{sort.art.omtale}</p>
            </section>
          )}

          <HvemSelger selgesI={sort.selges_i} />
        </div>
      </div>
    </div>
  )
}
