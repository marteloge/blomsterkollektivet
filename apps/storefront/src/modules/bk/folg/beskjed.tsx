"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Hake } from "./ikoner"
import "styles/folg.css"

// BESKJEDEN nederst på midten: «Lagret», «Du følger skabiosa». Leses opp av skjermlesere (role="status").
// Med en angrefunksjon står den i seks sekunder, ellers i to og et halvt.

type Innhold = { tekst: string; angre?: { tekst: string; gjor: () => void }; nr: number }

export function useBeskjed() {
  const [innhold, settInnhold] = useState<Innhold | null>(null)
  const tid = useRef<ReturnType<typeof setTimeout>>(undefined)

  const si = useCallback((tekst: string, angre?: Innhold["angre"]) => {
    clearTimeout(tid.current)
    settInnhold((forrige) => ({ tekst, angre, nr: (forrige?.nr ?? 0) + 1 }))
    tid.current = setTimeout(() => settInnhold(null), angre ? 6000 : 2500)
  }, [])

  useEffect(() => () => clearTimeout(tid.current), [])

  const beskjed = (
    <div className="folgbeskjed" role="status" aria-live="polite">
      {innhold && (
        <div className="beskjedinni inn" key={innhold.nr}>
          <Hake />
          <span>{innhold.tekst}</span>
          {innhold.angre && (
            <button
              type="button"
              onClick={() => {
                clearTimeout(tid.current)
                const gjor = innhold.angre?.gjor
                settInnhold(null)
                gjor?.()
              }}
            >
              {innhold.angre.tekst}
            </button>
          )}
        </div>
      )}
    </div>
  )
  return { si, beskjed }
}
