import { hentMinSide } from "@lib/bk/api"
import { hentFolgertall } from "@lib/bk/folging"
import { absolutt, bondeadresse } from "@lib/bk/nettsted"
import { krevBonde } from "@modules/bk/bonde/vakt"
import Sideredigering from "@modules/bk/siden/sideredigering"
import { skriftklasser } from "@modules/bk/siden/skrifter"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { redirect } from "next/navigation"
import "styles/siden.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.meta")
  return { title: t("siden") }
}

// SIDEN DIN: bonden redigerer sin egen side, /bonde/<bonde>, og ser den slik kundene vil se den.
export default async function Siden() {
  const bonde = await krevBonde("/admin/siden")
  const [side, folgertall] = await Promise.all([hentMinSide(), hentFolgertall().catch(() => null)])
  if (!side) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/admin/siden")}`)
  }
  return (
    <div className={`siden-rot ${skriftklasser}`}>
      <Sideredigering
        start={side}
        bonde={bonde}
        adresse={absolutt(bondeadresse(bonde.handle))}
        folgere={folgertall?.folgere ?? null}
      />
    </div>
  )
}
