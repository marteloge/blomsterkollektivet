import { sidedata } from "@lib/bk/nettsted"
import { kursadresse } from "@modules/bk/hendelse/adresser"
import { finnKurs, hentBonde } from "@modules/bk/hendelse/felles"
import Kursside from "@modules/bk/hendelse/kursside"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

// /bonde/<bonde>/kurs/<kurs>: ett kurs hos bonden (modules/bk/hendelse/kursside.tsx). Et kurs som er passert eller
// slettet, eller en adresse som ikke finnes, gir 404.

type Props = { params: Promise<{ handle: string; kurs: string }> }

const les = async (props: Props) => {
  const { handle, kurs } = await props.params
  const bonde = await hentBonde(handle)
  return { bonde, kurs: bonde ? finnKurs(bonde, decodeURIComponent(kurs)) : null }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { bonde, kurs } = await les(props)
  if (!bonde || !kurs) {
    return {}
  }
  const t = await getTranslations("hendelse.kurs")
  const tittel = t("meta", { tittel: kurs.tittel, merke: bonde.merke })
  const bilde = kurs.bilde ?? bonde.side.topp.bilde?.fil ?? bonde.bilde
  const metadata = await sidedata({
    tittel,
    beskrivelse:
      kurs.tekst?.slice(0, 160) || t("beskrivelse", { tittel: kurs.tittel, merke: bonde.merke, sted: bonde.side.topp.sted || bonde.sted }),
    sti: kursadresse(bonde.handle, kurs.handle),
    bilde: bilde ? { url: bilde, alt: kurs.tittel } : null,
  })
  // Tittelen er hele, uten «— Blomsterkollektivet» etter, som på bondens side.
  return { ...metadata, title: { absolute: tittel } }
}

export default async function Kurs(props: Props) {
  const { bonde, kurs } = await les(props)
  if (!bonde || !kurs) {
    notFound()
  }
  return <Kursside bonde={bonde} kurs={kurs} />
}
