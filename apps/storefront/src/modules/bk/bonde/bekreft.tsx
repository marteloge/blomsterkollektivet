"use client"

import { Skjemasvar } from "@lib/bk/konto"
import { useState, useTransition } from "react"

// En knapp for noe som ikke kan angres av bonden selv, som å trekke en søknad eller avslutte salget. Første trykk
// viser hva som skjer, og hun må trykke en gang til for å gjøre det.

type Props = {
  knapp: string
  sporsmal: string
  tekst: string
  ja: string
  avbryt: string
  handling: () => Promise<Skjemasvar | void>
}

export default function Bekreft(props: Props) {
  const [spor, settSpor] = useState(false)
  const [svar, settSvar] = useState<Skjemasvar | null>(null)
  const [venter, start] = useTransition()

  const gjor = () =>
    start(async () => {
      // Når handlingen sender henne videre til en annen side, kommer det ikke noe svar hit.
      const nytt = (await props.handling()) ?? null
      settSvar(nytt)
      if (nytt && "ok" in nytt) {
        settSpor(false)
      }
    })

  return (
    <div className="bonde-bekreft">
      {spor ? (
        <div className="bonde-beskjed" role="alertdialog" aria-labelledby="bonde-bekreft-sporsmal">
          <strong id="bonde-bekreft-sporsmal">{props.sporsmal}</strong>
          <p>{props.tekst}</p>
          <p className="bonde-knapper">
            <button type="button" className="knapp" disabled={venter} onClick={gjor}>
              {props.ja}
            </button>
            <button type="button" className="knapp konto-kontur" disabled={venter} onClick={() => settSpor(false)}>
              {props.avbryt}
            </button>
          </p>
        </div>
      ) : (
        <button type="button" className="knapp konto-kontur" onClick={() => settSpor(true)}>
          {props.knapp}
        </button>
      )}
      {svar && "feil" in svar && (
        <p className="konto-feil" role="alert">
          {svar.feil}
        </p>
      )}
      {svar && "ok" in svar && (
        <p className="konto-ok" role="status">
          {svar.ok}
        </p>
      )}
    </div>
  )
}
