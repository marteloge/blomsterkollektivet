import { hentBonder } from "@lib/bk/api"
import { slaOppPostnummer } from "@lib/bk/kart"
import { kartadresse, lesKartfilter, tolkPostnummer } from "@lib/bk/kart-typer"
import { absolutt, bondeadresse, NETTSTED, sidedata } from "@lib/bk/nettsted"
import { delProve, erProvebonde } from "@lib/bk/prove"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import Bondekart from "@modules/bk/bondekart/bondekart"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"
import "maplibre-gl/dist/maplibre-gl.css"
import "styles/bondekart.css"

// Alle bøndene: /bonde, med listen til venstre og kartet til høyre (docs/kart.md, skissen design/blaatrykk/bonder.html).
// Adressen deles med bondens side (/bonde/<handle>). Listen lages her med filteret fra adressen, så den står i HTML-en
// for søkemotorene. Kartet lastes etter, i nettleseren.

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

const tekster = async () => {
  const t = await getTranslations("bonde.kart")
  return { tittel: t("tittel"), beskrivelse: t("beskrivelse", { nettsted: NETTSTED }) }
}

// Filtrerte adresser kan deles, men blir ikke egne treff: «noindex, follow» og canonical til /bonde.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [{ tittel, beskrivelse }, filter] = await Promise.all([tekster(), searchParams.then(lesKartfilter)])
  const data = await sidedata({ tittel, beskrivelse, sti: "/bonde", bilde: null })
  return kartadresse(filter, true) === "/bonde" ? data : { ...data, robots: { index: false, follow: true } }
}

export default async function Bondene({ searchParams }: Props) {
  const filter = lesKartfilter(await searchParams)
  const post = tolkPostnummer(filter.post, filter.land)
  // Svarer ikke Medusa på postnummeret, vises listen uten «Nær meg», og nettleseren prøver igjen.
  const [alle, { tittel, beskrivelse }, punkt, sprak] = await Promise.all([
    hentBonder(),
    tekster(),
    post ? slaOppPostnummer(post.land, post.nr).catch(() => undefined) : undefined,
    getLocale(),
  ])
  // Prøvebøndene (lib/bk/prove.ts) teller ikke i antallet, i filtertallene eller i «Har åpent dropp nå», og er ikke
  // nåler i kartet. De står for seg nederst i listen. Droppet deres er ikke salg, så det tas bort her.
  const { ekte: bonder, prove } = delProve(alle, (bonde) => erProvebonde(bonde.handle))

  return (
    <>
      <Hode />
      <Bondekart
        bonder={bonder}
        prove={prove.map((bonde) => ({ ...bonde, dropp: null }))}
        start={filter}
        startpost={post && punkt !== undefined ? { nokkel: `${post.land}${post.nr}`, punkt } : null}
      />
      {/* Alle bøndene, alfabetisk, uansett filter. Prøvebøndene er ikke med. */}
      <StrukturertData
        data={{
          "@type": "CollectionPage",
          name: tittel,
          description: beskrivelse,
          url: absolutt("/bonde"),
          inLanguage: sprak,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: bonder.length,
            itemListElement: [...bonder]
              .sort((a, b) => a.merke.localeCompare(b.merke, sprak))
              .map((bonde, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: bonde.merke,
                url: absolutt(bondeadresse(bonde.handle)),
              })),
          },
        }}
      />
      <Bunn />
    </>
  )
}
