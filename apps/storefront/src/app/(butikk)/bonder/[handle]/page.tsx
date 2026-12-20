import { hentBondeside } from "@lib/bk/api"
import { absolutt, NETTSTED, sidedata } from "@lib/bk/nettsted"
import { Bondeside } from "@lib/bk/typer"
import Brodsmuler from "@modules/bk/bibliotek/brodsmuler"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import Droppliste from "@modules/bk/forside/droppliste"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"
import "styles/bibliotek.css"
import "styles/bondeprofil.css"

// Bondens side: /bonder/<handle>. Hvem hun er, hvor hun holder til, droppene hennes, og hvem kunden handler av.
// Bare godkjente bønder har en side. Det hun skriver her, fyller hun ut selv på «Bondens sider».

type Props = { params: Promise<{ handle: string }> }

// Metadataene og siden spør etter samme bonde. Slik hentes hun bare én gang per visning.
const hent = cache(hentBondeside)

const sti = (bonde: Bondeside) => `/bonder/${bonde.handle}`

// Norske numre skrives slik de leses: «912 34 567» for mobil, «51 23 45 67» ellers. Andre numre står som de er.
const telefonnummer = (nummer: string) => {
  const norsk = nummer.match(/^\+47(\d{8})$/)?.[1]
  if (!norsk) {
    return nummer
  }
  return /^[49]/.test(norsk)
    ? `${norsk.slice(0, 3)} ${norsk.slice(3, 5)} ${norsk.slice(5)}`
    : norsk.replace(/(\d{2})(?=\d)/g, "$1 ")
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const bonde = await hent((await props.params).handle)
  if (!bonde) {
    return {}
  }
  return sidedata({
    tittel: `${bonde.merke}, ${bonde.sted}`,
    beskrivelse: bonde.omtale ?? `${bonde.merke} er ${bonde.navn} i ${bonde.sted}, og selger gjennom ${NETTSTED}.`,
    sti: sti(bonde),
    bilde: bonde.bilde ? { url: bonde.bilde, alt: bonde.navn } : null,
  })
}

// Bonden som Organization for søkemotorene, med profilene hennes andre steder som sameAs.
const strukturert = (bonde: Bondeside) => {
  const profiler = [
    bonde.instagram && `https://www.instagram.com/${bonde.instagram}/`,
    bonde.facebook,
    bonde.nettside,
  ].filter((lenke): lenke is string => !!lenke)
  return {
    "@type": "Organization",
    name: bonde.merke,
    legalName: bonde.firmanavn ?? undefined,
    url: absolutt(sti(bonde)),
    description: bonde.omtale ?? undefined,
    image: bonde.bilde ? absolutt(bonde.bilde) : undefined,
    email: bonde.epost ?? undefined,
    telephone: bonde.telefon ?? undefined,
    identifier: bonde.orgnr
      ? { "@type": "PropertyValue", propertyID: "Organisasjonsnummer", value: bonde.orgnr }
      : undefined,
    address: bonde.poststed
      ? { "@type": "PostalAddress", addressLocality: bonde.poststed, addressCountry: "NO" }
      : undefined,
    sameAs: profiler.length ? profiler : undefined,
  }
}

export default async function Bondesiden(props: Props) {
  const bonde = await hent((await props.params).handle)
  if (!bonde) {
    notFound()
  }
  const harSelger = bonde.firmanavn || bonde.orgnr || bonde.poststed || bonde.epost || bonde.telefon

  return (
    <div className="bp-side">
      <Hode />
      <main className="bredde bp-bondeside">
        <Brodsmuler
          ledd={[
            { navn: NETTSTED, sti: "/" },
            { navn: bonde.merke, sti: sti(bonde) },
          ]}
        />

        <header className="bp-topp">
          {bonde.bilde && (
            <span className="bp-portrett">
              {/* Den store rammen viser mer av bildet enn det lille merket ved droppene, som på droppsiden. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bonde.bilde}
                alt={bonde.navn}
                style={utsnitt(bonde, bonde.bilde_zoom ? Math.max(1, bonde.bilde_zoom / 2) : null)}
              />
            </span>
          )}
          <div>
            <h1>{bonde.merke}</h1>
            <p className="bp-hvem">
              {bonde.navn}, {bonde.sted}
            </p>
            {bonde.omtale && <p className="bp-omtale">{bonde.omtale}</p>}
            {(bonde.instagram || bonde.facebook || bonde.nettside) && (
              <p className="bp-lenker">
                {bonde.instagram && (
                  <a
                    className="lenke"
                    href={`https://www.instagram.com/${bonde.instagram}/`}
                    target="_blank"
                    rel="noopener"
                  >
                    @{bonde.instagram}
                  </a>
                )}
                {bonde.facebook && (
                  <a className="lenke" href={bonde.facebook} target="_blank" rel="noopener">
                    Facebook
                  </a>
                )}
                {bonde.nettside && (
                  <a className="lenke" href={bonde.nettside} target="_blank" rel="noopener">
                    {new URL(bonde.nettside).host.replace(/^www\./, "")}
                  </a>
                )}
              </p>
            )}
          </div>
        </header>

        <section className="bp-droppene">
          <h2>Dropp fra {bonde.merke}</h2>
          <Droppliste dropp={bonde.dropp} />
        </section>

        {harSelger && (
          <section className="bp-selger">
            <h2>Selger</h2>
            <dl>
              {bonde.firmanavn && (
                <div>
                  <dt>Foretak</dt>
                  <dd>{bonde.firmanavn}</dd>
                </div>
              )}
              {bonde.orgnr && (
                <div>
                  <dt>Org.nr.</dt>
                  <dd>{bonde.orgnr.replace(/(\d{3})(?=\d)/g, "$1 ")}</dd>
                </div>
              )}
              {bonde.poststed && (
                <div>
                  <dt>Sted</dt>
                  <dd>{bonde.poststed}</dd>
                </div>
              )}
              {bonde.epost && (
                <div>
                  <dt>E-post</dt>
                  <dd>
                    <a className="lenke" href={`mailto:${bonde.epost}`}>
                      {bonde.epost}
                    </a>
                  </dd>
                </div>
              )}
              {bonde.telefon && (
                <div>
                  <dt>Telefon</dt>
                  <dd>
                    <a className="lenke" href={`tel:${bonde.telefon}`}>
                      {telefonnummer(bonde.telefon)}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </section>
        )}

        <StrukturertData data={strukturert(bonde)} />
      </main>
      <Bunn />
    </div>
  )
}
