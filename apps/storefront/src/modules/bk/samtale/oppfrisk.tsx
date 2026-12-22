"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

// Henter samtalen på nytt hvert 20. sekund mens siden er åpen og synlig.
// TAKET: dette er polling, som spør selv om ingenting er nytt. Neste steg er SSE fra Medusa, så nye meldinger kommer
// når de skrives.
export default function Oppfrisk() {
  const router = useRouter()
  useEffect(() => {
    const tid = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh()
    }, 20_000)
    return () => clearInterval(tid)
  }, [router])
  return null
}
