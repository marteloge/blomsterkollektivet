import { hentForhandsvisning } from "@lib/bk/api"
import Droppside from "@modules/bk/dropp/droppside"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import { dagerTil } from "@modules/bk/felles/format"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import "styles/bonde.css"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ nokkel?: string | string[] }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dropp.forhandsvisning")
  return { title: t("tittel"), robots: { index: false, follow: false } }
}

// Bondens utkast vist som en droppside. Nøkkelen i adressen er det eneste som slipper inn, så hun kan dele lenken.
export default async function Forhandsvisning({ params, searchParams }: Props) {
  const [{ id }, { nokkel }] = await Promise.all([params, searchParams])
  if (typeof nokkel !== "string" || !nokkel) {
    notFound()
  }
  const [dropp, t] = await Promise.all([hentForhandsvisning(id, nokkel), getTranslations("dropp.forhandsvisning")])
  if (!dropp) {
    notFound()
  }
  return (
    <Droppside
      dropp={dropp}
      hode={<Hode />}
      bunn={<Bunn />}
      startbrett={null}
      forhandsvisning
      dagerIgjen={dropp.frist_at ? dagerTil(dropp.frist_at) : null}
      banner={
        <p className="bonde-stripe" role="status">
          {t("banner")}
        </p>
      }
    />
  )
}
