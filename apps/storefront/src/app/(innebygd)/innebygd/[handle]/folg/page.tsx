import { hentWidgetbonde } from "@modules/bk/innebygd/hent"
import Folgwidget from "@modules/bk/innebygd/folgwidget"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ handle: string }> }

export async function generateMetadata(props: Props): Promise<Metadata> {
  const bonde = await hentWidgetbonde((await props.params).handle)
  const t = await getTranslations("innebygd.folg")
  return bonde ? { title: t("tittel", { merke: bonde.merke }) } : {}
}

// Følg bonden, fra hennes egen nettside: /innebygd/<bonde>/folg.
export default async function Folgside(props: Props) {
  const bonde = await hentWidgetbonde((await props.params).handle)
  if (!bonde) {
    notFound()
  }
  return <Folgwidget handle={bonde.handle} merke={bonde.merke} navn={bonde.navn} />
}
