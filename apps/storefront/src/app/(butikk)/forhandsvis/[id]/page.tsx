import { hentForhandsvisning } from "@lib/bk/api"
import Droppside from "@modules/bk/dropp/droppside"
import { dagerTil } from "@modules/bk/felles/format"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import "styles/bonde.css"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ nokkel?: string | string[] }> }

export const metadata: Metadata = { title: "Forhåndsvisning", robots: { index: false, follow: false } }

// Bondens utkast vist som en droppside. Nøkkelen i adressen er det eneste som slipper inn, så hun kan dele lenken.
export default async function Forhandsvisning({ params, searchParams }: Props) {
  const [{ id }, { nokkel }] = await Promise.all([params, searchParams])
  if (typeof nokkel !== "string" || !nokkel) {
    notFound()
  }
  const dropp = await hentForhandsvisning(id, nokkel)
  if (!dropp) {
    notFound()
  }
  return (
    <Droppside
      dropp={dropp}
      startbrett={null}
      dagerIgjen={dropp.frist_at ? dagerTil(dropp.frist_at) : null}
      banner={
        <p className="bonde-stripe" role="status">
          Forhåndsvisning. Droppet er ikke lagt ut.
        </p>
      }
    />
  )
}
