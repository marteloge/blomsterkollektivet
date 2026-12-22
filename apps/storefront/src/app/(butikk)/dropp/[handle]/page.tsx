import { hentDropp } from "@lib/bk/api"
import { droppadresse, sidedata } from "@lib/bk/nettsted"
import { hentBrett } from "@lib/bk/brett"
import Droppside from "@modules/bk/dropp/droppside"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import { dagerTil } from "@modules/bk/felles/format"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ handle: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dropp = await hentDropp((await params).handle)
  if (!dropp) {
    return {}
  }
  const t = await getTranslations("dropp.meta")
  const tittel = dropp.bonde ? t("tittelMedBonde", { navn: dropp.navn, bonde: dropp.bonde.merke }) : dropp.navn
  return sidedata({
    tittel,
    beskrivelse:
      dropp.ingress ||
      t("beskrivelse", { tittel, sendes: `${dropp.sendes.charAt(0).toLowerCase()}${dropp.sendes.slice(1)}` }),
    sti: droppadresse(dropp.handle),
    // Delingsbildet lages av opengraph-image.tsx ved siden av denne filen.
    bilde: null,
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
      hode={<Hode />}
      bunn={<Bunn />}
      startbrett={brett}
      // Regnes ut her, så serveren og nettleseren viser samme tall.
      dagerIgjen={dropp.frist_at ? dagerTil(dropp.frist_at) : null}
    />
  )
}
