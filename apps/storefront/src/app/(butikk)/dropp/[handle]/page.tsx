import { hentDropp } from "@lib/bk/api"
import { droppadresse, sidedata } from "@lib/bk/nettsted"
import { hentBrett } from "@lib/bk/brett"
import Droppside from "@modules/bk/dropp/droppside"
import { dagerTil } from "@modules/bk/felles/format"
import { Metadata } from "next"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ handle: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dropp = await hentDropp((await params).handle)
  if (!dropp) {
    return {}
  }
  const tittel = dropp.bonde ? `${dropp.navn} fra ${dropp.bonde.merke}` : dropp.navn
  return sidedata({
    tittel,
    beskrivelse: dropp.ingress || `${tittel}. Sendes ${dropp.sendes.charAt(0).toLowerCase()}${dropp.sendes.slice(1)}.`,
    sti: droppadresse(dropp.handle),
    bilde: dropp.toppbilde && { url: dropp.toppbilde.url, alt: tittel },
  })
}

// Droppsiden: hit kommer man fra «Gå til droppet» på forsiden. Man legger ferdige pakker og enkeltsorter på brettet.
export default async function Side({ params }: Props) {
  const { handle } = await params
  const [dropp, brett] = await Promise.all([hentDropp(handle), hentBrett(handle)])
  if (!dropp) {
    notFound()
  }
  return (
    <Droppside
      dropp={dropp}
      startbrett={brett}
      // Regnes ut her, så serveren og nettleseren viser samme tall.
      dagerIgjen={dropp.frist_at ? dagerTil(dropp.frist_at) : null}
    />
  )
}
