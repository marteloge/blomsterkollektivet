import { hentSortforslag } from "@lib/bk/api"
import Soknadsskjema from "@modules/bk/bonde/soknadsskjema"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/bonde.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.meta")
  return { title: t("nyttDropp") }
}

export default async function NyttDropp() {
  await krevBonde("/admin/dropp/ny")
  const [t, sortforslag] = await Promise.all([getTranslations("admin"), hentSortforslag()])
  return (
    <div className="bonde-side">
      <Link className="tilbake" href="/admin/dropp">
        <svg viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M32 8H1M8 1 1 8l7 7" />
        </svg>
        {t("droppene.droppeneDine")}
      </Link>
      <h1>{t("nyttDropp.tittel")}</h1>
      <p className="konto-ingress">{t("nyttDropp.ingress")}</p>
      <Soknadsskjema forslag={sortforslag?.forslag ?? []} arter={sortforslag?.arter ?? []} />
    </div>
  )
}
