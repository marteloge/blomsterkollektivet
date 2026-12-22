import { hentInnboks } from "@lib/bk/vurdering"
import { krevBonde } from "@modules/bk/bonde/vakt"
import Vurderingsinnboks from "@modules/bk/vurdering/innboks"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { redirect } from "next/navigation"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.vurderinger")
  return { title: t("meta") }
}

// VURDERINGER (bolk 5): det kundene sier om henne, sortene, kursene og hendelsene. Med for alle bønder, uten Pro.
export default async function Vurderingsside() {
  const bonde = await krevBonde("/admin/vurderinger")
  const t = await getTranslations("admin.vurderinger")
  const innboks = await hentInnboks()
  // krevBonde har sjekket at hun er logget inn og godkjent, så null her betyr at innloggingen gikk ut imellom.
  if (!innboks) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/admin/vurderinger")}`)
  }
  return (
    <div className="bonde-oversikt">
      <header className="bonde-topp">
        <div>
          <h1>{t("tittel")}</h1>
          <p className="konto-ingress">{t("ingress")}</p>
        </div>
      </header>
      <Vurderingsinnboks
        innboks={innboks}
        bonde={{ navn: bonde.navn, bilde: bonde.bilde ?? null, fokus: bonde.bilde_fokus ?? null }}
      />
    </div>
  )
}
