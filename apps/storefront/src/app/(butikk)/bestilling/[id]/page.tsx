import { hentDropp } from "@lib/bk/api"
import { hentKvittering, settDroppvarsel } from "@lib/bk/kasse"
import { skrivOmBestilling } from "@lib/bk/samtale"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import Kvittering from "@modules/bk/kasse/kvittering"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { cache } from "react"
import "styles/kasse.css"
import "styles/samtale.css"

// Siden og tittelen leser den samme kvitteringen. Én gang per visning.
const lesKvittering = cache(hentKvittering)

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ nokkel?: string }> }

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const k = await lesKvittering((await params).id, (await searchParams).nokkel)
  const t = await getTranslations("kasse.meta")
  return { title: k ? t("kvittering", { nummer: k.nummer }) : undefined, robots: { index: false, follow: false } }
}

// KVITTERINGEN for en bestilling. Skissen er design/blaatrykk/kvittering.html, se docs/kasse.md.
// Kontoen som bestilte, ser den uten nøkkel. Alle andre trenger nøkkelen fra lenken i e-posten, eller adressen
// kunden ble sendt til etter betalingen. Uten den finnes ikke siden.
export default async function Side({ params, searchParams }: Props) {
  const [{ id }, { nokkel }] = await Promise.all([params, searchParams])
  const k = await lesKvittering(id, nokkel)
  if (!k) {
    notFound()
  }
  const [dropp, t] = await Promise.all([hentDropp(k.dropp.handle), getTranslations("samtale.knapp")])
  return (
    <div className="kasse-side">
      <Hode />
      <main className="bredde">
        {/* Samtalen med bonden om bestillingen. Samme bevis som kvitteringen: nøkkelen, eller kontoen som bestilte. */}
        {k.selger && (
          <form action={skrivOmBestilling} className="sa-skrivtil sa-kvittering">
            <input type="hidden" name="ordre" value={k.id} />
            {nokkel && <input type="hidden" name="nokkel" value={nokkel} />}
            <button className="knapp sa-kontur">{t("tilBonden", { navn: k.selger.merke })}</button>
          </form>
        )}
        <Kvittering
          k={k}
          dropp={dropp}
          leggTil={`/bestilling/${encodeURIComponent(id)}/legg-til${nokkel ? `?nokkel=${encodeURIComponent(nokkel)}` : ""}`}
          varsel={settDroppvarsel.bind(null, id, nokkel, k.uten_droppvarsel)}
        />
      </main>
      <Bunn />
    </div>
  )
}
