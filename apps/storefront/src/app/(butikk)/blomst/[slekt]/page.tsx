import { hentOversikt, hentSlekt } from "@lib/bk/api"
import { absolutt, sidedata, slektsadresse, sortadresse } from "@lib/bk/nettsted"
import { delProve, erProvedropp } from "@lib/bk/prove"
import { Slekt } from "@lib/bk/typer"
import Brodsmuler from "@modules/bk/bibliotek/brodsmuler"
import Droppene from "@modules/bk/bibliotek/droppene"
import Feilmelding from "@modules/bk/bibliotek/feilmelding"
import OmArtene from "@modules/bk/bibliotek/om-artene"
import { skillProve } from "@modules/bk/bibliotek/skillprove"
import { slektssporsmal, sorterISlekten } from "@modules/bk/bibliotek/sporsmal"
import SporsmalOgSvar from "@modules/bk/bibliotek/sporsmal-og-svar"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { bildeMedRolle, livsmerke, navnPa, Oversetter, portrettAlt, somListe } from "@modules/bk/bibliotek/tekster"
import Utforsker, { Slekthode } from "@modules/bk/bibliotek/utforsker"
import { KAPSEL_MENY, KAPSEL_VISNING, lesHusket, lesUtvalg, Parametre, UTVALGSPARAMETRE } from "@modules/bk/bibliotek/utvalg"
import { Metadata } from "next"
import { getFormatter, getTranslations } from "next-intl/server"
import { cookies } from "next/headers"
import { notFound } from "next/navigation"
import { cache } from "react"
import "styles/bibliotek-oversikt.css"

// SLEKTENS SIDE: /blomst/<slekt> (design/runde18/bibliotek-ny-slekt.html). Navnet med merkene og Følg øverst, artene
// som faner, sortene med filtrene og panelet som på oversikten, så droppene, artene, spørsmål og svar.

type Props = { params: Promise<{ slekt: string }>; searchParams: Promise<Parametre> }

// Metadataene og siden spør etter samme slekt. Slik hentes den bare én gang per visning.
const hent = cache(hentSlekt)
const oversiktNa = cache(hentOversikt)

const alleSorter = (slekt: Slekt) => slekt.arter.flatMap((art) => art.sorter)

export async function generateMetadata(props: Props): Promise<Metadata> {
  const [slekt, parametre] = await Promise.all([props.params.then(({ slekt }) => hent(slekt)), props.searchParams])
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
  const data = await sidedata({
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
  // Et filter på slekten gir de samme sortene i et annet utvalg: «noindex, follow» og canonical til slekten.
  return UTVALGSPARAMETRE.some((navn) => navn in parametre) ? { ...data, robots: { index: false, follow: true } } : data
}

// Slekten som Taxon med artene under seg, og sortene som en liste med adresser.
const strukturert = (t: Oversetter, slekt: Slekt) => {
  const adresse = absolutt(slektsadresse(slekt.handle))
  const sorter = alleSorter(slekt)
  const andreNavn = [!slekt.navn_latinsk && slekt.navn, ...slekt.andre_navn].filter(Boolean)
  return [
    {
      "@type": "Taxon",
      name: slekt.latinsk_navn,
      taxonRank: "genus",
      alternateName: andreNavn.length ? andreNavn : undefined,
      url: adresse,
      description: slekt.omtale ?? undefined,
      childTaxon: slekt.arter.map((art) => {
        const navn = [!art.navn_latinsk && art.navn, ...art.andre_navn].filter(Boolean)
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
  const [{ slekt: handle }, parametre, kaker] = await Promise.all([props.params, props.searchParams, cookies()])
  const [slekt, oversikt] = await Promise.all([hent(handle), oversiktNa().catch(() => null)])
  if (!slekt) {
    notFound()
  }
  const [t, format] = await Promise.all([getTranslations("bibliotek"), getFormatter()])
  const sorter = oversikt ? skillProve(oversikt.filter((sort) => sort.art.slekt.handle === slekt.handle)) : null
  // Prøvedroppene (lib/bk/prove.ts) står for seg under droppene, og spørsmålet om hvor slekten kan kjøpes, nevner dem
  // ikke. Sortene får prøvedroppene skilt ut i prove_i (skillProve).
  const dropp = delProve(slekt.selges_i, erProvedropp)
  const antall = alleSorter(slekt).length
  // Er navnet det latinske (også når navnet ikke er oversatt til språket), står det latinske navnet bare én gang,
  // som overskrift.
  const latinsk = slekt.navn_latinsk
  // I en setning skrives det norske navnet med liten forbokstav: «Følg skabiosa».
  const isetning = latinsk ? slekt.navn : slekt.navn.toLocaleLowerCase()
  const hode = alleSorter(slekt)
    .map((sort) => bildeMedRolle(sort.bilder, "portrett"))
    .find(Boolean)
  const bruk = Array.from(new Set(slekt.arter.flatMap((art) => art.bruk)))
  const en = slekt.arter.length === 1 ? slekt.arter[0] : null

  const slekthode: Slekthode = {
    navn: slekt.navn,
    latinsk: latinsk ? null : slekt.latinsk_navn,
    merker: [
      t("antallSorter", { antall }),
      ...(en ? [] : [t("slekt.antallArter", { antall: slekt.arter.length })]),
      ...bruk.map((verdi) => navnPa(t, "bruk", verdi)),
    ],
    artlinje: en ? { art: { navn: en.navn, navn_latinsk: en.navn_latinsk }, under: livsmerke(t, en) } : null,
    faner: slekt.arter.map((art) => ({
      handle: art.handle,
      navn: art.navn,
      latinsk: art.navn_latinsk,
      latinsk_navn: art.latinsk_navn,
      under: livsmerke(t, art),
      antall: sorter?.filter((sort) => sort.art.handle === art.handle).length ?? art.sorter.length,
    })),
    folg: { mal: { type: "slekt", handle: slekt.handle }, navn: isetning, bilde: hode?.url ?? null },
  }
  const husket = lesHusket(kaker.get(KAPSEL_VISNING)?.value, kaker.get(KAPSEL_MENY)?.value)

  return (
    <div className="bibside bib-slekt">
      <div className="bredde smulerad">
        <Brodsmuler
          ledd={[
            { navn: t("tittel"), sti: "/blomst" },
            { navn: slekt.navn, sti: slektsadresse(slekt.handle) },
          ]}
        />
      </div>

      {sorter ? (
        <Utforsker
          sorter={sorter}
          start={lesUtvalg(parametre)}
          husket={husket}
          sti={slektsadresse(slekt.handle)}
          slekt={slekthode}
        />
      ) : (
        <Feilmelding tittel={slekt.navn} />
      )}

      <Droppene selgesI={dropp.ekte} prove={dropp.prove} navn={slekt.navn} />

      <OmArtene slekt={slekt} />

      <div className="bredde">
        <SporsmalOgSvar par={slektssporsmal(t, format, { ...slekt, selges_i: dropp.ekte })} />
      </div>

      {strukturert(t, slekt).map((data) => (
        <StrukturertData key={String(data["@type"])} data={data} />
      ))}
    </div>
  )
}
