import { bondeadresse } from "@lib/bk/nettsted"
import { hentOppdrag } from "@lib/bk/foresporsel"
import Oppdragsskjema from "@modules/bk/bonde/oppdragsskjema"
import Profilskjema from "@modules/bk/bonde/profilskjema"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/bondeprofil.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.meta")
  return { title: t("profil") }
}

// Profilen: det kundene ser om bonden. Hun fyller den ut selv, og kan lagre den halvferdig.
export default async function Profil() {
  const bonde = await krevBonde("/admin/profil")
  const [t, oppdrag] = await Promise.all([getTranslations("admin.profil"), hentOppdrag()])
  return (
    <div className="bonde-side">
      <h1>{t("tittel")}</h1>
      <div className="konto-ingress">
        <p>{t("ingress")}</p>
        <p>
          <Link className="lenke" href={bondeadresse(bonde.handle)}>
            {t("seSiden")}
          </Link>
        </p>
      </div>
      <Profilskjema bonde={bonde} />
      {/* Hva hun tar av oppdrag til forespørslene (/foresporsel), med egen lagring. */}
      {oppdrag && <Oppdragsskjema oppdrag={oppdrag} />}
    </div>
  )
}
