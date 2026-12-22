import { hentVurdering } from "@lib/bk/vurdering"
import Avmelding from "@modules/bk/vurdering/avmelding"
import Vurderingsramme from "@modules/bk/vurdering/ramme"
import { hentBondesideOffentlig } from "@lib/bk/api"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"

// MELD AV e-postene som ber om en vurdering: /vurdering/<lenke>/av, lenken nederst i e-posten. Hun melder seg av
// med én knapp, så et e-postprogram som åpner lenken for å sjekke den, ikke melder henne av.

type Props = { params: Promise<{ lenke: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("vurdering.av")
  return { title: t("meta"), robots: { index: false, follow: false }, referrer: "no-referrer" }
}

export default async function Avmeldingsside(props: Props) {
  const { lenke } = await props.params
  const t = await getTranslations("vurdering.av")
  const data = await hentVurdering(lenke)
  const bonde = data?.bonde ? await hentBondesideOffentlig(data.bonde.handle) : null
  return (
    <Vurderingsramme bonde={bonde} tilbake={null}>
      <div className="avboks">
        <h1>{t("tittel")}</h1>
        {data ? <Avmelding lenke={lenke} /> : <p>{t("fantIkke")}</p>}
      </div>
    </Vurderingsramme>
  )
}
