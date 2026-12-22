import { sidedata } from "@lib/bk/nettsted"
import { selvplukkadresse } from "@modules/bk/hendelse/adresser"
import { finnSelvplukk, hentBonde } from "@modules/bk/hendelse/felles"
import Selvplukkside from "@modules/bk/hendelse/selvplukkside"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

// /bonde/<bonde>/selvplukk: dagene og tidene for selvplukk i sesongen (modules/bk/hendelse/selvplukkside.tsx).
// Uten selvplukkdager som er igjen, gir den 404.

type Props = { params: Promise<{ handle: string }> }

const les = async (props: Props) => {
  const { handle } = await props.params
  const bonde = await hentBonde(handle)
  return { bonde, dager: bonde ? finnSelvplukk(bonde) : [] }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { bonde, dager } = await les(props)
  if (!bonde || !dager.length) {
    return {}
  }
  const t = await getTranslations("hendelse.selvplukk")
  const tittel = t("tittel", { merke: bonde.merke })
  const metadata = await sidedata({
    tittel,
    beskrivelse: t("beskrivelse", { merke: bonde.merke, sted: bonde.side.topp.sted || bonde.sted }),
    sti: selvplukkadresse(bonde.handle),
    bilde: null,
  })
  return { ...metadata, title: { absolute: tittel } }
}

export default async function Selvplukk(props: Props) {
  const { bonde, dager } = await les(props)
  if (!bonde || !dager.length) {
    notFound()
  }
  return <Selvplukkside bonde={bonde} dager={dager} />
}
