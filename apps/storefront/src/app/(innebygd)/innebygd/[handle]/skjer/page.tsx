import { hentWidgetbonde } from "@modules/bk/innebygd/hent"
import Skjerwidget from "@modules/bk/innebygd/skjerwidget"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ handle: string }> }

export async function generateMetadata(props: Props): Promise<Metadata> {
  const bonde = await hentWidgetbonde((await props.params).handle)
  const t = await getTranslations("bonde.skjer")
  return bonde ? { title: `${t("tittel")} — ${bonde.merke}` } : {}
}

// Det som skjer hos bonden, til hennes egen nettside: /innebygd/<bonde>/skjer.
export default async function Skjerside(props: Props) {
  const bonde = await hentWidgetbonde((await props.params).handle)
  if (!bonde) {
    notFound()
  }
  return <Skjerwidget bonde={bonde} />
}
