"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

// «Meny» på smale skjermer: knappen åpner og lukker lenkene i toppen (#hovedmeny i hode.tsx). På brede skjermer er
// knappen skjult av stilarket, og lenkene står på rad. Escape, et trykk utenfor og et bytte av side lukker.
// Uten JavaScript står lenkene synlige under logoen (html:not(.js) i blaatrykk.css).
export default function Menyknapp({ tekst }: { tekst: string }) {
  const [apen, settApen] = useState(false)
  const [apnetPa, settApnetPa] = useState("")
  const knapp = useRef<HTMLButtonElement>(null)
  const sti = usePathname()
  // Menyen er bare åpen på siden den ble åpnet på, så den er lukket når man kommer fram dit lenken gikk.
  const vist = apen && apnetPa === sti

  useEffect(() => {
    document.getElementById("hovedmeny")?.classList.toggle("apen", vist)
    if (!vist) {
      return
    }
    const tast = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        settApen(false)
        knapp.current?.focus()
      }
    }
    const trykk = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.(".hode")) {
        settApen(false)
      }
    }
    document.addEventListener("keydown", tast)
    document.addEventListener("click", trykk)
    return () => {
      document.removeEventListener("keydown", tast)
      document.removeEventListener("click", trykk)
    }
  }, [vist])

  return (
    <button
      ref={knapp}
      className="menyknapp"
      type="button"
      aria-expanded={vist}
      aria-controls="hovedmeny"
      onClick={() => {
        settApnetPa(sti)
        settApen(!vist)
      }}
    >
      <span className="menystrek" aria-hidden="true"></span>
      {tekst}
    </button>
  )
}
