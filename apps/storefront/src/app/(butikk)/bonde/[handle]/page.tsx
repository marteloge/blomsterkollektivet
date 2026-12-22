import { hentBondesideOffentlig } from "@lib/bk/api"
import { bondeadresse, NETTSTED, sidedata } from "@lib/bk/nettsted"
import Bondesiden, { sidetittel } from "@modules/bk/bondeside/bondeside"
import { erTynnSide } from "@modules/bk/bondeside/tynn"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { cache } from "react"
import "styles/bondeside.css"

// Bondens side: /bonde/<handle>. Bare godkjente bønder har en side. Det som står her, fyller hun ut i admin (/admin/siden).
// ?utkast=1 er forhåndsvisningen i admin: er hun logget inn som eieren, vises utkastet hennes. Den skal ikke i søk.
// En side nesten uten innhold får «noindex, follow» (regelen står i modules/bk/bondeside/tynn.ts).
// Delingsbildet lages av opengraph-image.tsx ved siden av denne filen.

type Props = {
  params: Promise<{ handle: string }>
  searchParams: Promise<{ utkast?: string | string[] }>
}

// Metadataene og siden spør etter samme bonde. Slik hentes hun bare én gang per visning.
const hent = cache(hentBondesideOffentlig)

const les = async (props: Props) => {
  const [{ handle }, { utkast }] = await Promise.all([props.params, props.searchParams])
  const erUtkast = utkast === "1"
  return { bonde: await hent(handle, erUtkast), erUtkast }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { bonde, erUtkast } = await les(props)
  if (!bonde) {
    return {}
  }
  const t = await getTranslations("bonde.side")
  const topp = bonde.side.topp
  const metadata = await sidedata({
    tittel: await sidetittel(bonde),
    beskrivelse:
      topp.ingress ||
      bonde.omtale ||
      t("beskrivelse", { merke: bonde.merke, navn: bonde.navn, sted: topp.sted || bonde.sted, nettsted: NETTSTED }),
    sti: bondeadresse(bonde.handle),
    bilde: null,
  })
  return {
    ...metadata,
    // Tittelen er hele, uten «— Blomsterkollektivet» etter: siden er bondens egen.
    title: { absolute: metadata.title as string },
    ...(erUtkast
      ? { robots: { index: false, follow: false } }
      : erTynnSide(bonde)
        ? { robots: { index: false, follow: true } }
        : {}),
  }
}

export default async function Bondeside(props: Props) {
  const { bonde } = await les(props)
  if (!bonde) {
    notFound()
  }
  return <Bondesiden bonde={bonde} />
}
