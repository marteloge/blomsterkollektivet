import { absolutt, bondeadresse } from "@lib/bk/nettsted"
import { hentAbonnement } from "@lib/bk/niva-handling"
import { kalenderadresse, widgetadresse, WIDGETER } from "@modules/bk/innebygd/adresser"
import Innebygging from "@modules/bk/innebygd/innebygging"
import { lagKode } from "@modules/bk/innebygd/kode"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { redirect } from "next/navigation"
import "styles/admin-innebygd.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.meta")
  return { title: t("innebygd") }
}

// Høyden rammen har før widgeten har meldt sin egen, så nettsiden ikke hopper mer enn nødvendig.
const HOYDE = { dropp: 560, skjer: 520, folg: 600, omtaler: 720 } as const

// BYGG INN: koden til widgetene bonden kan legge på sin egen nettside, med forhåndsvisning, og adressen til
// kalenderen hennes. Se docs/innebygd.md.
export default async function Innebygd() {
  const bonde = await krevBonde("/admin/innebygd")
  const abonnement = await hentAbonnement()
  if (!abonnement) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/admin/innebygd")}`)
  }
  const t = await getTranslations("admin.innebygd")
  const kalender = absolutt(kalenderadresse(bonde.handle))

  return (
    <div className="bonde-side ibadm">
      <h1>{t("tittel")}</h1>
      <div className="konto-ingress">
        <p>{t("ingress")}</p>
        <p>{t("hvor")}</p>
        <p>
          {t.rich("utseende", {
            lenke: (tekst) => (
              <Link className="lenke" href="/admin/siden">
                {tekst}
              </Link>
            ),
          })}{" "}
          {abonnement.tilganger.widget_uten_merke
            ? t("merkePro")
            : t.rich("merke", {
                lenke: (tekst) => (
                  <Link className="lenke" href="/admin/abonnement">
                    {tekst}
                  </Link>
                ),
              })}
        </p>
      </div>

      <Innebygging
        widgeter={WIDGETER.map((w) => ({
          id: w,
          sti: widgetadresse(bonde.handle, w),
          kode: lagKode({
            url: absolutt(widgetadresse(bonde.handle, w)),
            tittel: t(`ramme.${w}`, { merke: bonde.merke }),
            hoyde: HOYDE[w],
          }),
          hoyde: HOYDE[w],
        }))}
        kalender={kalender}
        side={absolutt(bondeadresse(bonde.handle))}
      />
    </div>
  )
}
