import { hentBondesideOffentlig } from "@lib/bk/api"
import { bondeadresse } from "@lib/bk/nettsted"
import { iOslo, klokke, middag } from "@modules/bk/bondeside/tid"
import { kommendeGanger } from "@modules/bk/pamelding/ganger"
import Pameldingsramme from "@modules/bk/pamelding/ramme"
import Pameldingsskjema from "@modules/bk/pamelding/skjema"
import { Metadata } from "next"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { cache } from "react"

// PÅMELDINGSSIDEN: /bonde/<handle>/pamelding/<hendelse>?dato=YYYY-MM-DD. Det samme skjemaet som dialogen på bondens
// side, på en egen side: lenken der virker uten JavaScript, og widgetene (/innebygd) åpner den i en ny fane.
// dato velger dagen når hendelsen gjentas. Siden skal ikke i søk; bondens side er den som skal finnes.

type Props = {
  params: Promise<{ handle: string; hendelseId: string }>
  searchParams: Promise<{ dato?: string | string[] }>
}

const hent = cache((handle: string) => hentBondesideOffentlig(handle))

const les = async (props: Props) => {
  const [{ handle, hendelseId }, { dato }] = await Promise.all([props.params, props.searchParams])
  const bonde = await hent(handle)
  const hendelse = bonde?.hendelser.find((h) => h.id === hendelseId) ?? null
  return { bonde, hendelse, dato: typeof dato === "string" ? dato : undefined }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { hendelse } = await les(props)
  const t = await getTranslations("pamelding.side")
  return {
    ...(hendelse ? { title: t("meta", { tittel: hendelse.tittel }) } : {}),
    robots: { index: false, follow: true },
  }
}

export default async function Pameldingsside(props: Props) {
  const { bonde, hendelse, dato } = await les(props)
  if (!bonde || !hendelse) {
    notFound()
  }
  const t = await getTranslations("pamelding")
  const ts = await getTranslations("bonde.skjer")
  const format = await getFormatter()
  const sprak = await getLocale()
  const ganger = hendelse.pamelding === "her" ? kommendeGanger(hendelse, iOslo()) : []
  const dag = (d: string) => {
    const tekst = format.dateTime(middag(d), { weekday: "long", day: "numeric", month: "long" })
    return tekst.charAt(0).toLocaleUpperCase(sprak) + tekst.slice(1)
  }
  const tid =
    hendelse.fra && hendelse.til
      ? ts("kl", { fra: klokke(hendelse.fra, sprak), til: klokke(hendelse.til, sprak) })
      : hendelse.fra
        ? ts("klFra", { fra: klokke(hendelse.fra, sprak) })
        : null
  const valgt = ganger.find((g) => g.dato === dato) ?? ganger[0]
  const hvor =
    hendelse.sted === "annet" && hendelse.sted_tekst
      ? hendelse.sted_tekst
      : [bonde.merke, bonde.side.topp.sted || bonde.sted].filter(Boolean).join(", ")

  return (
    <Pameldingsramme
      bonde={bonde}
      tilbake={{ href: `${bondeadresse(bonde.handle)}#skjer`, tekst: t("side.tilbake", { merke: bonde.merke }) }}
    >
      <article className="pkort">
        <p className="pover">{t("side.hos", { merke: bonde.merke })}</p>
        <h1>{hendelse.tittel}</h1>
        <dl className="pfakta">
          {valgt && (
            <>
              <dt>{ts("nar")}</dt>
              <dd>{[dag(valgt.dato), tid].filter(Boolean).join(", ")}</dd>
            </>
          )}
          <dt>{ts("hvor")}</dt>
          <dd>{hvor}</dd>
          {hendelse.pris && (
            <>
              <dt>{ts("pris")}</dt>
              <dd>{hendelse.pris}</dd>
            </>
          )}
          {valgt && valgt.ledige !== null && hendelse.plasser && (
            <>
              <dt>{ts("plasser")}</dt>
              <dd>
                {valgt.ledige > 0
                  ? t("skjer.ledige", { ledige: valgt.ledige, plasser: hendelse.plasser })
                  : t("skjer.fullt")}
              </dd>
            </>
          )}
        </dl>
        {hendelse.tekst && <p className="ptekst">{hendelse.tekst}</p>}
        {hendelse.pamelding !== "her" ? (
          <p className="pfullt">{t("side.ikkePamelding")}</p>
        ) : ganger.length === 0 ? (
          <p className="pfullt">{t("side.ingenGanger")}</p>
        ) : (
          <>
            <h2 className="pskjematittel">{t("skjema.tittel")}</h2>
            <Pameldingsskjema
              id="pamelding"
              handle={bonde.handle}
              hendelseId={hendelse.id}
              merke={bonde.merke}
              pris={hendelse.pris}
              ganger={ganger.map((g) => ({ ...g, tekst: dag(g.dato) }))}
              valgt={valgt?.dato}
            />
          </>
        )}
      </article>
    </Pameldingsramme>
  )
}
