"use client"

import { pluggerIPlanen } from "@lib/bk/brettplan-lokal"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { useEffect, useState } from "react"

// Knappen nederst i droppkortet. Serveren tegner standardteksten. Har leseren planlagt et brett i droppet,
// byttes teksten etter hydrering til «Fortsett på brettet ditt (n)». Knappen står alene på sin linje, så kortet hopper ikke.
// Adressen kommer fra serveren (droppadresse i lib/bk/nettsted.ts, som bare kan brukes der).
export default function Kortknapp({
  dropp,
  href,
  tekst,
  className,
  beskrevetAv,
}: {
  dropp: string
  href: string
  tekst: string
  className: string
  beskrevetAv: string
}) {
  const t = useTranslations("dropp.kort")
  const [plugger, settPlugger] = useState(0)

  useEffect(() => {
    const les = () => settPlugger(pluggerIPlanen(dropp))
    les()
    // Planen kan endres i en annen fane.
    window.addEventListener("storage", les)
    return () => window.removeEventListener("storage", les)
  }, [dropp])

  return (
    <Link className={className} href={href} aria-describedby={beskrevetAv}>
      {plugger ? t("fortsett", { antall: plugger }) : tekst}
    </Link>
  )
}
