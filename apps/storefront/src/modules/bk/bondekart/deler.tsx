"use client"

import { Tilbudstype } from "@lib/bk/bondeside-typer"
import { erLand, Kartbonde, visKm } from "@lib/bk/kart-typer"
import { droppadresse } from "@lib/bk/nettsted"
import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import { CSSProperties } from "react"

// DELENE AV BONDEKORTET, brukt både i listen og i kortet på kartet.

export const PIN = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.4" />
  </svg>
)
export const SIKTE = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="6.5" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
  </svg>
)
export const KARTIKON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z" />
    <path d="M9 4v14M15 6v14" />
  </svg>
)
export const LISTEIKON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M9 6h11M9 12h11M9 18h11" />
    <circle cx="4.5" cy="6" r="1.2" fill="currentColor" />
    <circle cx="4.5" cy="12" r="1.2" fill="currentColor" />
    <circle cx="4.5" cy="18" r="1.2" fill="currentColor" />
  </svg>
)
export const FILTERIKON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
)

// Bildet hennes i utsnittet hun har valgt, eller forbokstavene i merket når hun ikke har bilde.
export function Gardbilde({ bonde, className }: { bonde: Kartbonde; className: string }) {
  if (!bonde.bilde) {
    return (
      <span className={className}>
        <span className="initialer" aria-hidden="true">
          {bonde.merke
            .split(/\s+/)
            .filter(Boolean)
            .map((ord) => ord[0])
            .join("")
            .slice(0, 3)}
        </span>
      </span>
    )
  }
  const fokus = bonde.bilde_fokus ?? "50% 50%"
  const stil: CSSProperties = {
    objectPosition: fokus,
    ...(bonde.bilde_zoom && bonde.bilde_zoom > 1 ? { transform: `scale(${bonde.bilde_zoom})`, transformOrigin: fokus } : {}),
  }
  return (
    <span className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={bonde.bilde} alt="" loading="lazy" style={stil} />
    </span>
  )
}

// Stedet hun har skrevet, eller hele adressen når hun viser den. Landet står med når alle land vises.
export function Stedlinje({ bonde, medLand, km }: { bonde: Kartbonde; medLand: boolean; km: number | null }) {
  const t = useTranslations("bonde.kart")
  const land = medLand && erLand(bonde.land) ? `, ${t(`land.${bonde.land}`)}` : ""
  return (
    <p className="gardsted">
      {PIN}
      <span>
        {bonde.adresse ?? bonde.sted}
        {land}
      </span>
      {km !== null && <b className="km">{visKm(km)}</b>}
    </p>
  )
}

export function Tilbudlapper({ bonde, valgte }: { bonde: Kartbonde; valgte: Tilbudstype[] }) {
  const t = useTranslations("bonde.tilbud.navn")
  if (!bonde.tilbudstyper.length) {
    return null
  }
  return (
    <ul className="tilbudlapper">
      {bonde.tilbudstyper.map((type) => (
        <li key={type} className={valgte.includes(type) ? "treff" : undefined}>
          {t(type)}
        </li>
      ))}
    </ul>
  )
}

// Droppene er per land (docs/norden.md). En svensk bondes dropp sendes bare i Sverige, og det står på kortet.
// Merket er en lenke rett til droppet. Den ligger over lenken til bondens side, som dekker hele kortet.
export function Droppmerke({ bonde }: { bonde: Kartbonde }) {
  const t = useTranslations("bonde.kart")
  const ts = useTranslations("dropp.sluttsalg")
  const format = useFormatter()
  if (!bonde.dropp) {
    return null
  }
  const dag = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })
  // I sluttsalget står dagen droppet lukker for pakking, ikke bestillingsfristen som er passert.
  const tekst =
    bonde.dropp.fase === "sluttsalg" && bonde.dropp.stenger
      ? ts("kart", { navn: bonde.dropp.navn, dato: dag(bonde.dropp.stenger) })
      : bonde.dropp.frist
        ? t("kort.dropp", { navn: bonde.dropp.navn, frist: dag(bonde.dropp.frist) })
        : t("kort.droppUtenFrist", { navn: bonde.dropp.navn })
  const bareI = bonde.land !== "NO" && erLand(bonde.land) ? ` · ${t("kort.bareI", { land: t(`land.${bonde.land}`) })}` : ""
  return (
    <p className="droppmerke">
      <Link className="lenke" href={droppadresse(bonde.handle, bonde.dropp.handle)}>
        {tekst}
      </Link>
      {bareI}
    </p>
  )
}

// «Marte · Urban blomsterbonde». Uten tittel bare navnet.
export const hvemOgHva = (bonde: Kartbonde) => [bonde.navn, bonde.tittel].filter(Boolean).join(" · ")
