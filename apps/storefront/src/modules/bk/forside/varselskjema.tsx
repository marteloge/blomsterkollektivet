"use client"

import { meldPaVarsel } from "@lib/bk/brett"
import { FormEvent, useState, useTransition } from "react"

// «Si fra til meg.» Ingen e-post sendes ennå: adressen lagres bare, så vi kan sende beskjed senere.
export default function Varselskjema() {
  const [ferdig, settFerdig] = useState(false)
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()

  if (ferdig) {
    return <p className="epost">Takk. Vi sier fra når neste dropp åpner.</p>
  }

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const epost = new FormData(e.currentTarget).get("epost") as string
    start(async () => {
      const svar = await meldPaVarsel(epost)
      if ("ok" in svar) {
        settFerdig(true)
      } else {
        settFeil(svar.feil)
      }
    })
  }

  return (
    <>
      <form className="epost" id="varsel" onSubmit={send}>
        <input
          type="email"
          name="epost"
          required
          placeholder="E-postadressen din"
          aria-label="E-postadresse"
          autoComplete="email"
          aria-invalid={feil ? true : undefined}
        />
        <button className="knapp" disabled={venter}>
          Si fra til meg
        </button>
      </form>
      {feil && <p role="alert">{feil}</p>}
    </>
  )
}
