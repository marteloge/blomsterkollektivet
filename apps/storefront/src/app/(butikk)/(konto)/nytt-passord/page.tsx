import { settNyttPassord } from "@lib/bk/konto"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("konto")
  return { title: t("nyttPassord.tittel") }
}

// Hit kommer man fra lenken i e-posten. Lenken har et engangsbevis og e-postadressen.
export default async function NyttPassord(props: { searchParams: Promise<{ token?: string; email?: string }> }) {
  const { token, email } = await props.searchParams
  const t = await getTranslations("konto")

  return (
    <div className="konto-smal">
      <h1>{t("nyttPassord.tittel")}</h1>
      {token && email ? (
        <Skjema handling={settNyttPassord} knapp={t("nyttPassord.knapp")}>
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="epost" value={email} />
          <Felt
            tittel={t("nyttPassord.felt")}
            name="passord"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            hjelp={t("felt.minst8")}
          />
        </Skjema>
      ) : (
        <p className="konto-ingress">
          {t("nyttPassord.mangler")}{" "}
          <Link className="lenke" href="/glemt-passord">
            {t("nyttPassord.beOmNy")}
          </Link>
        </p>
      )}
    </div>
  )
}
