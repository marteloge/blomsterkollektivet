"use client"

import { ReactNode, useId, useState } from "react"

// Brettet i kassen på mobil: én linje med blomsterhodene, antall og summen. Et trykk viser linjene og summen.
// På stor skjerm står hele brettet i høyre kolonne, og knappen er skjult (kasse.css). Innholdet skjules bare under
// butikkens brytepunkt, så det står der fra første tegning på stor skjerm.
export default function Brettlinje({ linje, vis, skjul, children }: { linje: ReactNode; vis: string; skjul: string; children: ReactNode }) {
  const [apen, settApen] = useState(false)
  const id = useId()
  return (
    <>
      <button type="button" className="kasse-brettlinje" aria-expanded={apen} aria-controls={id} onClick={() => settApen(!apen)}>
        {linje}
        <span className="kasse-vis">{apen ? skjul : vis}</span>
      </button>
      <div id={id} className={`kasse-brettinnhold${apen ? " apen" : ""}`}>
        {children}
      </div>
    </>
  )
}
