import { hentSortISlekt } from "@lib/bk/api"
import { sidedata, sortadresse } from "@lib/bk/nettsted"
import { SortISlekt } from "@lib/bk/typer"
import { hvaErSorten } from "@modules/bk/bibliotek/sporsmal"
import Sortsiden from "@modules/bk/bibliotek/sortside"
import { bildeMedRolle, cm, fargeord, navnPa, Oversetter, portrettAlt, stilkerAlt } from "@modules/bk/bibliotek/tekster"
import { stor } from "@modules/bk/felles/format"
import { Metadata } from "next"
import { getFormatter, getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { cache } from "react"

// Sortens side: /blomst/<slekt>/<sort>. Arten står ikke i adressen, den er et avsnitt på slektssiden.

type Props = { params: Promise<{ slekt: string; sort: string }> }

// Metadataene og siden spør etter samme sort. Slik hentes den bare én gang per visning.
const hent = cache(hentSortISlekt)

// Stilkene viser mest av planten, så de deles først. Uten dem blomsterhodet.
const delingsbilde = (t: Oversetter, sort: SortISlekt) => {
  const stilker = bildeMedRolle(sort.bilder, "stilker")
  if (stilker) {
    return { url: stilker.url, alt: stilkerAlt(t, sort.fullt_navn) }
  }
  const portrett = bildeMedRolle(sort.bilder, "portrett")
  return portrett ? { url: portrett.url, alt: portrettAlt(t, sort.fullt_navn) } : null
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slekt, sort: handle } = await props.params
  const sort = await hent(slekt, handle)
  if (!sort) {
    return {}
  }
  const [t, format] = await Promise.all([getTranslations("bibliotek"), getFormatter()])
  const blomst = cm(sort.blomst_cm_min, sort.blomst_cm_max)
  const kort = [
    fargeord(t, format, sort),
    blomst && t("sort.blomstKort", { blomst }),
    navnPa(t, "levetid", sort.art.levetid).toLowerCase(),
  ].filter(Boolean)
  return sidedata({
    tittel: `${sort.fullt_navn} (${sort.art.navn})`,
    beskrivelse: [hvaErSorten(t, sort), `${stor(kort.join(", "))}.`, sort.omtale].filter(Boolean).join(" "),
    sti: sortadresse(sort.art.slekt.handle, sort.handle),
    bilde: delingsbilde(t, sort),
  })
}

export default async function Sortside(props: Props) {
  const { slekt, sort: handle } = await props.params
  const sort = await hent(slekt, handle)
  if (!sort) {
    notFound()
  }
  return <Sortsiden sort={sort} />
}
