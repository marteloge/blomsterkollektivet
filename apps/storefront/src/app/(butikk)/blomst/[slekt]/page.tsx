import { hentSlekt } from "@lib/bk/api"
import { absolutt, sidedata, slektsadresse, sortadresse } from "@lib/bk/nettsted"
import { Slekt } from "@lib/bk/typer"
import Artsavsnitt from "@modules/bk/bibliotek/artsavsnitt"
import Brodsmuler from "@modules/bk/bibliotek/brodsmuler"
import HvemSelger from "@modules/bk/bibliotek/hvem-selger"
import { slektssporsmal, sorterISlekten } from "@modules/bk/bibliotek/sporsmal"
import SporsmalOgSvar from "@modules/bk/bibliotek/sporsmal-og-svar"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { Folgknapp } from "@modules/bk/folg/folgknapp"
import { bildeMedRolle, navnPa, Oversetter, portrettAlt, somListe } from "@modules/bk/bibliotek/tekster"
import { Metadata } from "next"
import { getFormatter, getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { cache } from "react"

// Slektens side: /blomst/<slekt>. Artene er avsnitt her, med alle sortene sine.

type Props = { params: Promise<{ slekt: string }> }

// Metadataene og siden spør etter samme slekt. Slik hentes den bare én gang per visning.
const hent = cache(hentSlekt)

const alleSorter = (slekt: Slekt) => slekt.arter.flatMap((art) => art.sorter)

export async function generateMetadata(props: Props): Promise<Metadata> {
  const slekt = await hent((await props.params).slekt)
  if (!slekt) {
    return {}
  }
  const [t, format] = await Promise.all([getTranslations("bibliotek"), getFormatter()])
  const sorter = alleSorter(slekt)
  // Seriene i den rekkefølgen de står på siden, bare de som har sorter.
  const serier = slekt.arter.flatMap((art) =>
    art.serier
      .filter((serie) => art.sorter.some((sort) => sort.serie?.handle === serie.handle))
      .map((serie) => serie.navn)
  )
  const medPortrett = sorter.find((sort) => bildeMedRolle(sort.bilder, "portrett"))
  const portrett = medPortrett && bildeMedRolle(medPortrett.bilder, "portrett")
  return sidedata({
    tittel: t("slekt.metaTittel", { navn: slekt.navn, antall: sorter.length }),
    beskrivelse: [
      sorterISlekten(t, format, slekt),
      serier.length > 1 && t("slekt.serier", { serier: somListe(format, serier) }),
      serier.length === 1 && t("slekt.serien", { serie: serier[0] }),
      slekt.omtale,
    ]
      .filter(Boolean)
      .join(" "),
    sti: slektsadresse(slekt.handle),
    bilde: portrett && medPortrett ? { url: portrett.url, alt: portrettAlt(t, medPortrett.fullt_navn) } : null,
  })
}

// Slekten som Taxon med artene under seg, og sortene som en liste med adresser.
const strukturert = (t: Oversetter, slekt: Slekt) => {
  const adresse = absolutt(slektsadresse(slekt.handle))
  const sorter = alleSorter(slekt)
  const andreNavn = [slekt.navn !== slekt.latinsk_navn && slekt.navn, ...slekt.andre_navn].filter(Boolean)
  return [
    {
      "@type": "Taxon",
      name: slekt.latinsk_navn,
      taxonRank: "genus",
      alternateName: andreNavn.length ? andreNavn : undefined,
      url: adresse,
      description: slekt.omtale ?? undefined,
      childTaxon: slekt.arter.map((art) => {
        const navn = [art.navn, ...art.andre_navn].filter(Boolean)
        return {
          "@type": "Taxon",
          name: art.latinsk_navn,
          taxonRank: "species",
          alternateName: navn.length ? navn : undefined,
          url: `${adresse}#${art.handle}`,
          description: art.omtale ?? undefined,
        }
      }),
    },
    {
      "@type": "ItemList",
      name: t("slekt.sorterAv", { navn: slekt.navn }),
      numberOfItems: sorter.length,
      itemListElement: sorter.map((sort, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: sort.fullt_navn,
        url: absolutt(sortadresse(slekt.handle, sort.handle)),
      })),
    },
  ]
}

export default async function Slektsside(props: Props) {
  const slekt = await hent((await props.params).slekt)
  if (!slekt) {
    notFound()
  }
  const [t, format] = await Promise.all([getTranslations("bibliotek"), getFormatter()])
  const antall = alleSorter(slekt).length
  // Er navnet det latinske, står det latinske navnet bare én gang, som overskrift.
  const latinsk = slekt.navn === slekt.latinsk_navn
  const flereArter = slekt.arter.length > 1
  const tf = await getTranslations("folg.plante")
  // I en setning skrives det norske navnet med liten forbokstav: «Følg skabiosa».
  const isetning = latinsk ? slekt.navn : slekt.navn.toLocaleLowerCase()
  const hode = alleSorter(slekt)
    .map((sort) => bildeMedRolle(sort.bilder, "portrett"))
    .find(Boolean)

  return (
    <div className="bredde bib-slektside">
      <Brodsmuler
        ledd={[
          { navn: t("tittel"), sti: "/blomst" },
          { navn: slekt.navn, sti: slektsadresse(slekt.handle) },
        ]}
      />

      <header className="bib-slekttopp">
        <p className="serie">
          {flereArter
            ? t("slekt.toppArter", { antall, arter: slekt.arter.length })
            : t("slekt.topp", { antall })}
        </p>
        <h1 lang={latinsk ? "la" : undefined}>{slekt.navn}</h1>
        {!latinsk && (
          <p className="bib-arten">
            <i lang="la">{slekt.latinsk_navn}</i>
          </p>
        )}
        {slekt.andre_navn.length > 0 && <p className="bib-andre">{t("ogsaKalt", { navn: somListe(format, slekt.andre_navn) })}</p>}
        {slekt.omtale && <p className="bib-omtale">{slekt.omtale}</p>}
        <div className="folgfelt">
          <Folgknapp
            variant="stor"
            info={{ mal: { type: "slekt", handle: slekt.handle }, navn: isetning, bilde: hode?.url ?? null }}
          />
          <p className="folglinje">{tf("linje", { navn: isetning })}</p>
        </div>
      </header>

      {/* Med én art er arten selve siden. Med flere kan man hoppe til hver av dem. Levetiden står ved navnet:
          artene i en slekt kan være så ulike som ettårig og flerårig (Marte 2026-12-20), og det er det første
          kunden må vite. */}
      {flereArter && (
        <nav className="bib-artene" aria-label={t("slekt.artene")}>
          <ul>
            {slekt.arter.map((art) => (
              <li key={art.handle}>
                <a className="lenke" href={`#${art.handle}`}>
                  {art.navn ?? <i lang="la">{art.latinsk_navn}</i>}
                </a>
                <span className="bib-artlevetid"> {navnPa(t, "levetid", art.levetid).toLowerCase()}</span>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {slekt.arter.map((art) => (
        <Artsavsnitt key={art.handle} art={art} slekt={slekt.handle} />
      ))}

      <div className="bib-blokk">
        <HvemSelger selgesI={slekt.selges_i} navn={slekt.navn} />
      </div>

      <SporsmalOgSvar par={slektssporsmal(t, format, slekt)} />

      {strukturert(t, slekt).map((data) => (
        <StrukturertData key={String(data["@type"])} data={data} />
      ))}
    </div>
  )
}
