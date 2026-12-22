import { hentAvmelding } from "@lib/bk/folging"
import Avmeldt from "@modules/bk/folg/avmeldt"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"

type Props = { params: Promise<{ nokkel: string }>; searchParams: Promise<{ alt?: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("folg.av")
  return { title: t("metaTittel"), robots: { index: false, follow: false } }
}

// AVMELDINGEN. Hit sender Medusa (GET /varsler/av/<nøkkel>, 303) den som trykker «Få ikke flere e-poster om …» i en
// e-post. Siden melder ikke av når den åpnes: lenkeskannere (som Defender SafeLinks) åpner lenker i e-post, så hun
// trykker «Meld av» først, og ser så valgene. E-postprogrammets egen knapp (List-Unsubscribe-Post) melder av rett i
// Medusa. Åpnes lenken igjen, viser siden det hun valgte sist (Avmelding.tilstand). ?alt=1 er ukesamlingen, der
// knappen stopper all e-post.
export default async function Avmeldingsside(props: Props) {
  const [{ nokkel }, { alt }] = await Promise.all([props.params, props.searchParams])
  const nokkelen = decodeURIComponent(nokkel)
  const avmelding = await hentAvmelding(nokkelen)
  if (!avmelding) {
    const t = await getTranslations("folg.av")
    return (
      <div className="vs vs-ugyldig">
        <h1>{t("finnesIkke")}</h1>
        <p>{t("finnesIkkeLinje")}</p>
        <Link className="knapp" href="/logg-inn?neste=%2Fkonto%2Fvarsler">
          {(await getTranslations("folg.innstillinger"))("loggInnKnapp")}
        </Link>
      </div>
    )
  }
  return <Avmeldt nokkel={nokkelen} start={avmelding} alt={alt === "1"} />
}
