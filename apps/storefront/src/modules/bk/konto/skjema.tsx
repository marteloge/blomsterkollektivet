"use client"

import { Skjemasvar } from "@lib/bk/konto"
import { FormEvent, InputHTMLAttributes, ReactNode, useState, useTransition } from "react"

// Skjemaene på kontosidene. Feltene beholder det kunden skrev når noe er feil, og knappen er sperret mens vi venter.

type Handling = (skjema: FormData) => Promise<Skjemasvar>

// `annen` er en knapp nummer to under hovedknappen, med sin egen handling og uten krav til feltene (handlingen
// sjekker dem selv). `ikon` står til venstre for teksten på hovedknappen, og gjør den hvit (innlogging hos andre).
export function Skjema(props: {
  handling: Handling
  knapp: string
  children: ReactNode
  kontur?: boolean
  ikon?: ReactNode
  annen?: { knapp: string; handling: Handling }
}) {
  const [svar, settSvar] = useState<Skjemasvar | null>(null)
  const [venter, start] = useTransition()

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const skjema = new FormData(e.currentTarget)
    const handling = props.annen && (e.nativeEvent as SubmitEvent).submitter?.dataset.annen ? props.annen.handling : props.handling
    // Når handlingen sender kunden videre til en annen side, kommer det ikke noe svar hit.
    start(async () => settSvar((await handling(skjema)) ?? null))
  }

  return (
    <form className="konto-skjema" onSubmit={send}>
      {props.children}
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
      <button
        className={props.ikon ? "knapp konto-ikonknapp" : props.kontur ? "knapp konto-kontur" : "knapp"}
        disabled={venter}
      >
        {props.ikon}
        {props.knapp}
      </button>
      {props.annen && (
        <button className="konto-annen" data-annen="ja" formNoValidate disabled={venter}>
          {props.annen.knapp}
        </button>
      )}
    </form>
  )
}

export function Felt({
  tittel,
  hjelp,
  ...felt
}: { tittel: string; hjelp?: string; name: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="konto-felt">
      <span>{tittel}</span>
      <input {...felt} />
      {hjelp && <small>{hjelp}</small>}
    </label>
  )
}

export function Tekstfelt(props: { tittel: string; hjelp?: string; name: string; maxLength?: number }) {
  return (
    <label className="konto-felt">
      <span>{props.tittel}</span>
      <textarea name={props.name} rows={4} maxLength={props.maxLength} />
      {props.hjelp && <small>{props.hjelp}</small>}
    </label>
  )
}
