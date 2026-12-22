import { glemtPassord } from "@lib/bk/konto"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("konto.glemtPassord")
  return { title: t("tittel") }
}

export default async function GlemtPassord() {
  const t = await getTranslations("konto")
  return (
    <div className="konto-smal">
      <h1>{t("glemtPassord.tittel")}</h1>
      <p className="konto-ingress">{t("glemtPassord.ingress")}</p>
      <Skjema handling={glemtPassord} knapp={t("glemtPassord.knapp")}>
        <Felt tittel={t("felt.epost")} name="epost" type="email" autoComplete="email" required />
      </Skjema>
      <p className="konto-lenker">
        <Link className="lenke" href="/logg-inn">
          {t("glemtPassord.tilbake")}
        </Link>
      </p>
    </div>
  )
}
