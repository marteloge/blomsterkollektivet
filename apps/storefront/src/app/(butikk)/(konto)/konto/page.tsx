import { hentKunde, hentMinBonde } from "@lib/bk/api"
import { lagreNavn, loggUt } from "@lib/bk/konto"
import { hentKundeSamtaler } from "@lib/bk/samtale"
import Bondestatus from "@modules/bk/konto/bondestatus"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { redirect } from "next/navigation"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("konto")
  return { title: t("minSide.tittel") }
}

export default async function MinSide() {
  const [kunde, bonde, samtaler] = await Promise.all([hentKunde(), hentMinBonde(), hentKundeSamtaler()])
  const t = await getTranslations("konto")
  const tb = await getTranslations("ordre.konto")
  if (!kunde) {
    redirect("/logg-inn")
  }

  return (
    <div className="konto-smal">
      <h1>{t("minSide.tittel")}</h1>
      <p className="konto-ingress">{t("minSide.innlogget", { epost: kunde.email })}</p>

      <section>
        <h2>{t("minSide.omDeg")}</h2>
        <Skjema handling={lagreNavn} knapp={t("minSide.lagre")} kontur>
          <div className="konto-rad">
            <Felt
              tittel={t("felt.fornavn")}
              name="fornavn"
              autoComplete="given-name"
              defaultValue={kunde.first_name ?? ""}
              required
            />
            <Felt
              tittel={t("felt.etternavn")}
              name="etternavn"
              autoComplete="family-name"
              defaultValue={kunde.last_name ?? ""}
              required
            />
          </div>
        </Skjema>
      </section>

      {/* Bestillingene (Kasse) */}
      <section>
        <h2>{tb("tittel")}</h2>
        <p>{tb("ingress")}</p>
        <p>
          <Link className="lenke" href="/konto/bestillinger">
            {tb("apne")}
          </Link>
        </p>
      </section>

      <section>
        <h2>{t("meldinger.tittel")}</h2>
        <p>{samtaler?.ulest ? t("meldinger.uleste", { antall: samtaler.ulest }) : t("meldinger.lenke")}</p>
        <p>
          <Link className="lenke" href="/konto/meldinger">
            {t("meldinger.apne")}
          </Link>
        </p>
      </section>

      <section>
        <h2>{t("varsler.tittel")}</h2>
        <p>{t("varsler.lenke")}</p>
        <p>
          <Link className="lenke" href="/konto/varsler">
            {t("varsler.apne")}
          </Link>
        </p>
      </section>

      <section>
        <h2>{t("minSide.bonde")}</h2>
        <Bondestatus bonde={bonde} />
      </section>

      <form action={loggUt}>
        <button className="lenke konto-loggut">{t("minSide.loggUt")}</button>
      </form>
    </div>
  )
}
