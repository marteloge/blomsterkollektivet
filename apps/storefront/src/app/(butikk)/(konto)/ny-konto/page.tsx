import { harGoogle, hentKunde } from "@lib/bk/api"
import { trygg } from "@lib/bk/innlogging"
import { lagKonto, loggInnMedGoogle } from "@lib/bk/konto"
import { GoogleIkon } from "@modules/bk/konto/google-ikon"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { redirect } from "next/navigation"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("konto")
  return { title: t("nyKonto.tittel") }
}

export default async function NyKonto(props: { searchParams: Promise<{ neste?: string }> }) {
  const { neste } = await props.searchParams
  const [kunde, google] = await Promise.all([hentKunde(), harGoogle()])
  if (kunde) {
    redirect(trygg(neste))
  }
  const t = await getTranslations("konto")

  return (
    <div className="konto-dor">
      <h1>{t("nyKonto.tittel")}</h1>
      <Skjema handling={lagKonto} knapp={t("nyKonto.knapp")}>
        <input type="hidden" name="neste" value={neste ?? ""} />
        <div className="konto-rad">
          <Felt tittel={t("felt.fornavn")} name="fornavn" autoComplete="given-name" required />
          <Felt tittel={t("felt.etternavn")} name="etternavn" autoComplete="family-name" required />
        </div>
        <Felt tittel={t("felt.epost")} name="epost" type="email" autoComplete="email" required />
        <Felt
          tittel={t("felt.passord")}
          name="passord"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          hjelp={t("felt.minst8")}
        />
      </Skjema>
      {/* Første gang lager Google-innloggingen kontoen, så den hører hjemme her også. */}
      {google && (
        <>
          <p className="konto-eller">{t("loggInn.eller")}</p>
          <Skjema handling={loggInnMedGoogle} knapp={t("loggInn.google")} ikon={<GoogleIkon />}>
            <input type="hidden" name="neste" value={neste ?? ""} />
          </Skjema>
        </>
      )}
      <p className="konto-lenker">
        <Link className="lenke" href={`/logg-inn${neste ? `?neste=${encodeURIComponent(neste)}` : ""}`}>
          {t("nyKonto.harKonto")}
        </Link>
      </p>
    </div>
  )
}
