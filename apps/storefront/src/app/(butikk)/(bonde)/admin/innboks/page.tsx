import Innboks, { type Filter } from "@modules/bk/samtale/innboks"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import "styles/samtale.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.meta")
  return { title: t("innboks") }
}

// INNBOKSEN: samtalene med kundene om bestillinger, forespørsler, påmeldinger, spørsmål og omtaler.
export default async function Innboksside({ searchParams }: { searchParams: Promise<Filter> }) {
  await krevBonde("/admin/innboks")
  const [filter, t] = await Promise.all([searchParams, getTranslations("admin.innboks")])
  return (
    <Innboks filter={filter}>
      <p className="sa-velg">{t("velg")}</p>
    </Innboks>
  )
}
