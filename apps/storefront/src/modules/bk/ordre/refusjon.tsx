"use client"

import { betalTilbake, type Refusjonssvar } from "@lib/bk/ordre"
import type { Kortbetaling } from "@lib/bk/ordre-typer"
import { kr } from "@modules/bk/felles/format"
import { useTranslations } from "next-intl"
import { FormEvent, useEffect, useId, useRef, useState, useTransition } from "react"

// «BETAL TILBAKE» på bondens ordreside: et lite skjema med beløpet (ferdig utfylt med det som er igjen), så en
// bekreftelse før pengene går. Medusa regner og kontrollerer alt på nytt (apps/backend/src/workflows/ordre/refusjon.ts).
//
// Nøkkelen lages når skjemaet åpnes. Samme nøkkel er samme trykk, så et dobbelt trykk betaler aldri tilbake to
// ganger. Den byttes etter en refusjon, og etter et sikkert nei. Vet vi ikke om Stripe gjorde det, står nøkkelen og
// beløpet fast (last) til vi får et svar, også om skjemaet lukkes og åpnes: da er neste trykk det samme trykket.

const nyNokkel = () => crypto.randomUUID()

// «150», «99,50» eller «99.50» til kroner. Null når det ikke er et beløp med høyst to desimaler.
function tilKroner(tekst: string) {
  const vasket = tekst.replace(/\s|kr/gi, "").replace(",", ".")
  if (!/^\d+(\.\d{1,2})?$/.test(vasket)) {
    return null
  }
  return Number(vasket)
}

// Feltet ferdig utfylt: «150» eller «99,50».
const somTekst = (belop: number) => (Number.isInteger(belop) ? String(belop) : belop.toFixed(2).replace(".", ","))

export function BetalTilbake(props: { dropp: string; navn: string; betaling: Kortbetaling; nummerVises: boolean }) {
  const t = useTranslations("ordre.bonde")
  const { betaling } = props
  // I øre, så resten ikke får avrundingsfeil.
  const rest = (Math.round(betaling.trukket * 100) - Math.round(betaling.refundert * 100)) / 100
  const id = useId()
  const [steg, settSteg] = useState<"lukket" | "skjema" | "bekreft">("lukket")
  const [tekst, settTekst] = useState(somTekst(rest))
  const [feltfeil, settFeltfeil] = useState<string | null>(null)
  const [svar, settSvar] = useState<Refusjonssvar | null>(null)
  const [nokkel, settNokkel] = useState(nyNokkel)
  const [last, settLast] = useState(false)
  const [venter, start] = useTransition()
  const apneknapp = useRef<HTMLButtonElement>(null)
  const felt = useRef<HTMLInputElement>(null)
  const sporsmal = useRef<HTMLParagraphElement>(null)
  const forrige = useRef(steg)

  // Fokus følger steget: feltet når skjemaet åpnes, spørsmålet ved bekreftelsen, og knappen når det lukkes.
  useEffect(() => {
    if (forrige.current === steg) {
      return
    }
    forrige.current = steg
    if (steg === "skjema") {
      felt.current?.focus()
    } else if (steg === "bekreft") {
      sporsmal.current?.focus()
    } else {
      apneknapp.current?.focus()
    }
  }, [steg])

  const belop = tilKroner(tekst)
  const nummer = betaling.nummer

  const apne = () => {
    if (!last) {
      settTekst(somTekst(rest))
      settSvar(null)
      settNokkel(nyNokkel())
    }
    settFeltfeil(null)
    settSteg("skjema")
  }

  const videre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (belop === null) {
      settFeltfeil(t("tilbakeFeilTall"))
    } else if (belop <= 0) {
      settFeltfeil(t("tilbakeFeilNull"))
    } else if (Math.round(belop * 100) > Math.round(rest * 100)) {
      settFeltfeil(t("tilbakeFeilOver", { rest: kr(rest) }))
    } else {
      settFeltfeil(null)
      settSvar(null)
      settSteg("bekreft")
    }
  }

  const send = () => {
    if (belop === null) {
      return
    }
    // Hele resten sendes uten beløp, så Medusa tar det som er igjen akkurat nå.
    const hele = Math.round(belop * 100) === Math.round(rest * 100)
    start(async () => {
      const ny = await betalTilbake(props.dropp, betaling.id, hele ? null : belop, nokkel)
      settSvar(ny)
      if ("ok" in ny) {
        settLast(false)
        settNokkel(nyNokkel())
        settSteg("lukket")
        return
      }
      settLast(ny.behold)
      if (!ny.behold) {
        settNokkel(nyNokkel())
      }
      settSteg("skjema")
    })
  }

  const feilId = `${id}-feil`
  const hjelpId = `${id}-hjelp`
  const serverfeil = svar && "feil" in svar ? svar.feil : null
  const synligFeil = feltfeil ?? serverfeil

  if (steg === "lukket") {
    return (
      <div className="ordre-tilbake">
        {rest > 0 && (
          <button ref={apneknapp} type="button" className="knapp konto-kontur" onClick={apne}>
            {props.nummerVises ? t("betalTilbakeNr", { nummer }) : t("betalTilbake")}
          </button>
        )}
        {svar && "ok" in svar && (
          <p className="konto-ok" role="status">
            {svar.ok}
          </p>
        )}
      </div>
    )
  }

  if (steg === "bekreft" && belop !== null) {
    return (
      <div
        className="ordre-tilbake ordre-sporsmal"
        role="alertdialog"
        aria-labelledby={`${id}-sporsmal`}
        aria-describedby={`${id}-vilkar`}
        onKeyDown={(e) => e.key === "Escape" && !venter && settSteg("skjema")}
      >
        <p id={`${id}-sporsmal`} ref={sporsmal} tabIndex={-1}>
          <b>{t("tilbakeSporsmal", { belop: kr(belop), navn: props.navn, nummer })}</b>
        </p>
        <p id={`${id}-vilkar`}>
          {t("tilbakeStripe")} {betaling.andel > 0 && t("tilbakeAndel")}
        </p>
        <div>
          <button type="button" className="knapp" disabled={venter} onClick={send}>
            {t("tilbakeJa", { belop: kr(belop) })}
          </button>
          <button type="button" className="knapp konto-kontur" disabled={venter} onClick={() => settSteg("skjema")}>
            {t("avbryt")}
          </button>
        </div>
        {venter && <p role="status">{t("tilbakeVenter")}</p>}
      </div>
    )
  }

  return (
    <form
      className="ordre-tilbake konto-skjema"
      onSubmit={videre}
      noValidate
      aria-labelledby={`${id}-tittel`}
      onKeyDown={(e) => e.key === "Escape" && settSteg("lukket")}
    >
      <h4 id={`${id}-tittel`}>{t("tilbakeTittel", { nummer })}</h4>
      <label className="konto-felt">
        <span>{t("tilbakeBelop")}</span>
        <input
          ref={felt}
          name="belop"
          inputMode="decimal"
          autoComplete="off"
          value={tekst}
          readOnly={last}
          onChange={(e) => settTekst(e.target.value)}
          aria-invalid={synligFeil ? true : undefined}
          aria-describedby={synligFeil ? `${hjelpId} ${feilId}` : hjelpId}
        />
        <small id={hjelpId}>{t("tilbakeHjelp", { rest: kr(rest) })}</small>
      </label>
      {synligFeil && (
        <p id={feilId} className="konto-feil" role="alert">
          {synligFeil}
        </p>
      )}
      <p className="ordre-tilbake-vilkar">
        {t("tilbakeStripe")} {betaling.andel > 0 && t("tilbakeAndel")}
      </p>
      <div className="ordre-tilbake-knapper">
        <button className="knapp">{t("tilbakeVidere")}</button>
        <button type="button" className="knapp konto-kontur" onClick={() => settSteg("lukket")}>
          {t("avbryt")}
        </button>
      </div>
    </form>
  )
}
