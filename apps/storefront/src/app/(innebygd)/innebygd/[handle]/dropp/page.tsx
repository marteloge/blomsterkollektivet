import Droppwidget from "@modules/bk/innebygd/droppwidget"
import { hentWidgetbonde } from "@modules/bk/innebygd/hent"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ handle: string }> }

export async function generateMetadata(props: Props): Promise<Metadata> {
  const bonde = await hentWidgetbonde((await props.params).handle)
  const t = await getTranslations("bonde.dropp")
  return bonde ? { title: t("tittel", { merke: bonde.merke }) } : {}
}

// Det åpne droppet, til bondens egen nettside: /innebygd/<bonde>/dropp.
export default async function Droppside(props: Props) {
  const bonde = await hentWidgetbonde((await props.params).handle)
  if (!bonde) {
    notFound()
  }
  return <Droppwidget bonde={bonde} />
}
