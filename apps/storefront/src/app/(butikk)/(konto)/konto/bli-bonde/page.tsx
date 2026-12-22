import { hentKunde, hentMinBonde } from "@lib/bk/api"
import { sokOmBonde } from "@lib/bk/konto"
import Bondestatus from "@modules/bk/konto/bondestatus"
import { Felt, Skjema, Tekstfelt } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { redirect } from "next/navigation"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("konto")
  return { title: t("bliBonde.tittel") }
}

export default async function BliBonde() {
  const [kunde, bonde] = await Promise.all([hentKunde(), hentMinBonde()])
  const [t, tj] = await Promise.all([getTranslations("konto.bliBonde"), getTranslations("juss.lenker")])
  if (!kunde) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/konto/bli-bonde")}`)
  }

  return (
    <div className="konto-smal">
      <Link className="tilbake" href="/konto">
        <svg viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M32 8H1M8 1 1 8l7 7" />
        </svg>
        {t("tilbake")}
      </Link>
      <h1>{t("tittel")}</h1>
      {bonde ? (
        <div className="konto-ingress">
          <Bondestatus bonde={bonde} />
        </div>
      ) : (
        <>
          <p className="konto-ingress">
            {t("ingress")}
          </p>
          <Skjema handling={sokOmBonde} knapp={t("knapp")}>
            <Felt
              tittel={t("merke")}
              name="merke"
              minLength={2}
              maxLength={60}
              required
              hjelp={t("merkeHjelp")}
            />
            <div className="konto-rad">
              <Felt
                tittel={t("navn")}
                name="navn"
                maxLength={60}
                defaultValue={kunde.first_name ?? ""}
                required
                hjelp={t("navnHjelp")}
              />
              <Felt tittel={t("sted")} name="sted" maxLength={60} required />
            </div>
            <Tekstfelt tittel={t("omtale")} name="omtale" maxLength={600} hjelp={t("valgfritt")} />
            <Felt
              tittel={t("instagram")}
              name="instagram"
              maxLength={200}
              hjelp={t("instagramHjelp")}
            />
            <p>
              {tj.rich("sokBonde", {
                lenke: (x) => (
                  <Link className="lenke" href="/vilkar-for-bonder">
                    {x}
                  </Link>
                ),
              })}
            </p>
          </Skjema>
        </>
      )}
    </div>
  )
}
