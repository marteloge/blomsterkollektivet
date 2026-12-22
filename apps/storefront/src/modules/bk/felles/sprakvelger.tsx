"use client"

import { SPRAK, SPRAKNAVN } from "@i18n/sprak"
import { useLocale, useTranslations } from "next-intl"
import { usePathname, useSearchParams } from "next/navigation"

// Språkvelgeren nederst på siden. Valget huskes i en informasjonskapsel (se app/sprak/route.ts), og kunden kommer
// tilbake til samme side. Vanlige lenker, så den virker uten JavaScript.
export default function Sprakvelger() {
  const t = useTranslations("felles")
  const gjeldende = useLocale()
  const sti = usePathname()
  const sok = useSearchParams().toString()
  const tilbake = encodeURIComponent(sok ? `${sti}?${sok}` : sti)

  return (
    <nav className="sprakvelger" aria-label={t("sprakvelger")}>
      {SPRAK.map((sprak) => (
        <a
          key={sprak}
          href={`/sprak?til=${sprak}&tilbake=${tilbake}`}
          lang={sprak}
          hrefLang={sprak}
          aria-current={sprak === gjeldende ? "true" : undefined}
        >
          {SPRAKNAVN[sprak]}
        </a>
      ))}
    </nav>
  )
}
