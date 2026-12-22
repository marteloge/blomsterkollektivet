import { hentKandidater } from "@lib/bk/foresporsel"
import { sidedata } from "@lib/bk/nettsted"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import Foresporsel from "@modules/bk/foresporsel/foresporsel"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import "styles/foresporsel.css"

// FORESPØRSEL (/foresporsel): kunden forteller hva hun ønsker seg, og velger selv opptil fem bønder som får det
// (docs/design.md, «Forespørsel»). Søkemotorene ser trinn 1. Trinnene er på samme adresse.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("foresporsel.meta")
  return sidedata({ tittel: t("tittel"), beskrivelse: t("beskrivelse"), sti: "/foresporsel", bilde: null })
}

export default async function ForesporselSide() {
  // Bøndene uten svar ennå, og slektene de dyrker: valgene under «Hvilke blomster?».
  const start = await hentKandidater()
  return (
    <>
      <Hode />
      <Foresporsel start={start} />
      <Bunn />
    </>
  )
}
