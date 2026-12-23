import type { Bondeoversikt } from "@lib/bk/oversikt"
import { getTranslations } from "next-intl/server"
import Link from "next/link"

type Punkt = { href: string; tekst: string; hvor?: string }

// GJØR NÅ: bare det som venter på henne, hvert punkt med lenke dit hun gjør det. Er alt null, én rolig linje.
export default async function GjorNa({ gjor, mangel }: { gjor: Bondeoversikt["gjor_na"]; mangel: string | null }) {
  const t = await getTranslations("admin.oversikt.gjorNa")
  const punkter: Punkt[] = []
  for (const dropp of gjor.per_dropp) {
    const href = `/admin/dropp/${dropp.handle}/ordre`
    if (dropp.a_pakke > 0) punkter.push({ href, tekst: t("aPakke", { antall: dropp.a_pakke }), hvor: dropp.navn })
    if (dropp.a_sende > 0) punkter.push({ href, tekst: t("aSende", { antall: dropp.a_sende }), hvor: dropp.navn })
  }
  if (gjor.uleste_samtaler > 0) {
    punkter.push({ href: "/admin/innboks?ulest=1", tekst: t("samtaler", { antall: gjor.uleste_samtaler }) })
  }
  if (gjor.nye_foresporsler > 0) {
    punkter.push({ href: "/admin/innboks?type=foresporsel", tekst: t("foresporsler", { antall: gjor.nye_foresporsler }) })
  }
  if (gjor.uleste_vurderinger > 0) {
    punkter.push({ href: "/admin/vurderinger", tekst: t("vurderinger", { antall: gjor.uleste_vurderinger }) })
  }
  if (gjor.soknader_a_rette > 0) {
    punkter.push({ href: "/admin/dropp", tekst: t("soknader", { antall: gjor.soknader_a_rette }) })
  }
  if (mangel) punkter.push({ href: "/admin/profil", tekst: t("profil", { deler: mangel }) })
  // Utbetaling: butikken tar kort, og kontoen hennes hos Stripe kan ikke ta imot betaling ennå.
  if (gjor.koble_stripe) punkter.push({ href: "/admin/utbetaling", tekst: t("stripe") })

  return (
    <section className="ov-del" aria-labelledby="ov-gjor">
      <h2 id="ov-gjor">{t("tittel")}</h2>
      {punkter.length === 0 ? (
        <p className="ov-ferdig">{t("alleGjort")}</p>
      ) : (
        <ul className="ov-gjor">
          {punkter.map((punkt) => (
            <li key={`${punkt.href}${punkt.tekst}`}>
              <Link href={punkt.href}>
                <span>{punkt.tekst}</span>
                {punkt.hvor && <span className="ov-hvor">{punkt.hvor}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
