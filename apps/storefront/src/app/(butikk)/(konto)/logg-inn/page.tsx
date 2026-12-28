import { harGoogle, hentKunde } from "@lib/bk/api"
import { trygg } from "@lib/bk/innlogging"
import { loggInn, loggInnMedGoogle, sendInnloggingslenke } from "@lib/bk/konto"
import { GoogleIkon } from "@modules/bk/konto/google-ikon"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { redirect } from "next/navigation"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("konto")
  return { title: t("loggInn.tittel") }
}

const MELDINGER = ["passord", "google"] as const
const erMelding = (m: string | undefined): m is (typeof MELDINGER)[number] => MELDINGER.includes(m as never)

export default async function LoggInn(props: { searchParams: Promise<{ neste?: string; melding?: string }> }) {
  const { neste, melding } = await props.searchParams
  const [kunde, google] = await Promise.all([hentKunde(), harGoogle()])
  if (kunde) {
    redirect(trygg(neste))
  }
  const t = await getTranslations("konto")
  const videre = neste ? `?neste=${encodeURIComponent(neste)}` : ""

  return (
    <div className="konto-dor">
      <h1>{t("loggInn.tittel")}</h1>
      {erMelding(melding) && (
        <p className="konto-ok" role="status">
          {t(`loggInn.melding.${melding}`)}
        </p>
      )}
      <Skjema handling={loggInn} knapp={t("loggInn.knapp")} annen={{ knapp: t("loggInn.lenke"), handling: sendInnloggingslenke }}>
        <input type="hidden" name="neste" value={neste ?? ""} />
        <Felt tittel={t("felt.epost")} name="epost" type="email" autoComplete="email" required />
        <Felt tittel={t("felt.passord")} name="passord" type="password" autoComplete="current-password" required />
      </Skjema>
      {google && (
        <>
          <p className="konto-eller">{t("loggInn.eller")}</p>
          <Skjema handling={loggInnMedGoogle} knapp={t("loggInn.google")} ikon={<GoogleIkon />}>
            <input type="hidden" name="neste" value={neste ?? ""} />
          </Skjema>
        </>
      )}
      <p className="konto-lenker">
        <Link className="lenke" href={`/ny-konto${videre}`}>
          {t("loggInn.nyKonto")}
        </Link>
        <Link className="lenke" href="/glemt-passord">
          {t("loggInn.glemt")}
        </Link>
      </p>
    </div>
  )
}
