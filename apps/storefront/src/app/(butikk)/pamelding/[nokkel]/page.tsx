import { hentBondesideOffentlig } from "@lib/bk/api"
import { bondeadresse } from "@lib/bk/nettsted"
import { hentPamelding } from "@lib/bk/pamelding"
import { skrivOmPamelding } from "@lib/bk/samtale"
import { klokke, middag } from "@modules/bk/bondeside/tid"
import MinPameldingVisning from "@modules/bk/pamelding/min-pamelding"
import Pameldingsramme from "@modules/bk/pamelding/ramme"
import { Metadata } from "next"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"
import "styles/samtale.css"

// PÅMELDINGEN HENNES: /pamelding/<nokkel>, lenken i e-postene. Hun ser hva hun er påmeldt, og kan melde seg av.
// Adressen er hemmelig nok i seg selv, så siden skal aldri i søk, og ingen lenker herfra sender adressen videre.

type Props = { params: Promise<{ nokkel: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pamelding.min")
  return { title: t("meta"), robots: { index: false, follow: false }, referrer: "no-referrer" }
}

export default async function MinPameldingside(props: Props) {
  const { nokkel } = await props.params
  const t = await getTranslations("pamelding.min")
  const ts = await getTranslations("bonde.skjer")
  const pamelding = await hentPamelding(nokkel)
  if (!pamelding) {
    return (
      <Pameldingsramme bonde={null} tilbake={null}>
        <article className="pkort">
          <h1>{t("tittel")}</h1>
          <p className="pfullt">{t("fantIkke")}</p>
        </article>
      </Pameldingsramme>
    )
  }
  const format = await getFormatter()
  const sprak = await getLocale()
  const bonde = pamelding.bonde ? await hentBondesideOffentlig(pamelding.bonde.handle) : null
  const h = pamelding.hendelse
  const dag = format.dateTime(middag(pamelding.dato), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
  const tid =
    h?.fra && h.til
      ? ts("kl", { fra: klokke(h.fra, sprak), til: klokke(h.til, sprak) })
      : h?.fra
        ? ts("klFra", { fra: klokke(h.fra, sprak) })
        : null
  const hvor =
    h?.sted === "annet" && h.sted_tekst
      ? h.sted_tekst
      : [pamelding.bonde?.merke, bonde?.side.topp.sted || pamelding.bonde?.sted].filter(Boolean).join(", ")
  const fakta = [
    {
      nokkel: t("nar"),
      verdi: [dag.charAt(0).toLocaleUpperCase(sprak) + dag.slice(1), tid].filter(Boolean).join(", "),
    },
    ...(h ? [{ nokkel: t("hvor"), verdi: hvor }] : []),
    { nokkel: t("antall"), verdi: t("plasser", { antall: pamelding.antall }) },
    { nokkel: t("navn"), verdi: pamelding.navn },
    { nokkel: t("epost"), verdi: pamelding.epost },
    ...(h?.pris ? [{ nokkel: t("pris"), verdi: h.pris }] : []),
  ]

  return (
    <Pameldingsramme
      bonde={bonde}
      tilbake={
        pamelding.bonde
          ? { href: bondeadresse(pamelding.bonde.handle), tekst: t("seBonden", { merke: pamelding.bonde.merke }) }
          : null
      }
    >
      <article className="pkort">
        <p className="pover">{t("tittel")}</p>
        <h1>{h?.tittel ?? t("tittel")}</h1>
        <MinPameldingVisning nokkel={nokkel} pamelding={pamelding} fakta={fakta} />
        {pamelding.bonde && (
          <form action={skrivOmPamelding} className="sa-skrivtil">
            <input type="hidden" name="nokkel" value={nokkel} />
            <button className="knapp sa-kontur">
              {(await getTranslations("samtale.knapp"))("tilBonden", { navn: pamelding.bonde.merke })}
            </button>
          </form>
        )}
      </article>
    </Pameldingsramme>
  )
}
