"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

// TILBAKEKNAPPEN ETTER EN ANKERLENKE. En vanlig ankerlenke (<a href="#bonder">) lager et punkt i nettleserens
// historikk som Next ikke har laget. Går man derfra til en annen side og trykker tilbake, bytter nettleseren adressen,
// men Next ser bort fra punkter det ikke kjenner og tegner ingenting. Den forrige siden ble da stående under feil
// adresse (sett 2026-12-28: forsiden, knappen i toppen, en bonde, tilbake). Her lastes adressen på nytt når det skjer.
//
// Fram og tilbake mellom ankere på samme side er ikke berørt: da er stien den samme, og nettleseren ruller selv.
// Lenker som går gjennom next/link har Nexts tilstand i historikken og kommer aldri hit.
export default function Historievakt() {
  const sti = usePathname()
  // Stien nettleseren hadde sist Next tegnet en side. Leses fra location, så den kan sammenlignes med location.
  const tegnet = useRef("")
  useEffect(() => {
    tegnet.current = location.pathname
  }, [sti])
  useEffect(() => {
    const tilbake = (e: PopStateEvent) => {
      if (e.state === null && location.pathname !== tegnet.current) {
        location.reload()
      }
    }
    addEventListener("popstate", tilbake)
    return () => removeEventListener("popstate", tilbake)
  }, [])
  return null
}
