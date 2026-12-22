import { hentWidgetbonde } from "@modules/bk/innebygd/hent"
import Omtalewidget from "@modules/bk/innebygd/omtalewidget"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ handle: string }> }

export async function generateMetadata(props: Props): Promise<Metadata> {
  const bonde = await hentWidgetbonde((await props.params).handle)
  const t = await getTranslations("bonde.omtaler")
  return bonde ? { title: `${t("tittel")} — ${bonde.merke}` } : {}
}

// Omtalene til bonden, til hennes egen nettside: /innebygd/<bonde>/omtaler (bolk 5).
export default async function Omtaleside(props: Props) {
  const bonde = await hentWidgetbonde((await props.params).handle)
  if (!bonde) {
    notFound()
  }
  return <Omtalewidget bonde={bonde} />
}
