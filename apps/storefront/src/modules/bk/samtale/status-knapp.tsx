"use client"

import { settStatus } from "@lib/bk/samtale"
import { useActionState } from "react"

// «Lukk samtalen» eller «Åpne samtalen igjen» for bonden. Sier Medusa nei, står teksten derfra under knappen.
export default function Statusknapp({ id, handling, tekst }: { id: string; handling: "lukk" | "apne"; tekst: string }) {
  const [svar, send, venter] = useActionState(settStatus, null)
  return (
    <form action={send}>
      <input type="hidden" name="id" value={id} />
      <button className="bonde-tekstknapp" name="handling" value={handling} disabled={venter}>
        {tekst}
      </button>
      {svar && "feil" in svar && (
        <p className="konto-feil" role="alert">
          {svar.feil}
        </p>
      )}
    </form>
  )
}
