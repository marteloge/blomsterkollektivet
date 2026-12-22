"use client"

import type { Bondevalg } from "@lib/bk/folging"
import Personvernlenke from "@modules/bk/juss/personvernlenke"
import { useTranslations } from "next-intl"
import { FormEvent, useRef, useState } from "react"
import { folgFraWidget } from "./folg-handling"

// FØLG på bondens egen nettside. Som boksen i design/blaatrykk/bonde.html (folgboks), men rett i rammen: de tre
// valgene (alle på), e-postadressen, nyhetsbrevet som eget ja med tom boks, og etterpå «Du følger …». Det finnes ingen
// innlogget variant: informasjonskapslene våre virker ikke i en ramme på et annet nettsted.
// Fella mot roboter er et felt et menneske ikke ser. Grensen per besøkende holder Medusa.

const VALG: Bondevalg[] = ["dropp", "frist", "hendelser"]

export default function Folgwidget({ handle, merke, navn }: { handle: string; merke: string; navn: string }) {
  const t = useTranslations("innebygd.folg")
  const [valgt, settValgt] = useState<Set<Bondevalg>>(new Set(VALG))
  const [feil, settFeil] = useState<string | null>(null)
  const [sender, settSender] = useState(false)
  const [sendtTil, settSendtTil] = useState<string | null>(null)
  // Adressen hun sendte. «Skriv den på nytt» viser den igjen, markert, så hun kan rette den.
  const [forrige, settForrige] = useState("")
  const felt = useRef<HTMLInputElement>(null)
  const takk = useRef<HTMLHeadingElement>(null)

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const skjema = new FormData(e.currentTarget)
    const epost = String(skjema.get("epost") ?? "").trim()
    if (!felt.current?.validity.valid || !epost) {
      settFeil(epost ? t("ugyldigEpost") : t("skrivEpost"))
      felt.current?.focus()
      return
    }
    if (!valgt.size) {
      settFeil(t("velgMinstEtt"))
      return
    }
    settSender(true)
    settFeil(null)
    const svar = await folgFraWidget({
      handle,
      epost,
      valg: VALG.filter((v) => valgt.has(v)),
      nyhetsbrev: skjema.get("nyhetsbrev") === "on",
      felle: String(skjema.get("nettsted") ?? ""),
    })
    settSender(false)
    if ("feil" in svar) {
      settFeil(svar.feil)
      return
    }
    settSendtTil(epost)
    settForrige(epost)
    requestAnimationFrame(() => takk.current?.focus())
  }

  if (sendtTil) {
    return (
      <section className="ib-folg ib-takk" aria-labelledby="ib-tittel">
        <svg className="ib-konvolutt" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="6" y="11" width="36" height="26" rx="4" />
          <path d="M7 13l17 13 17-13" />
        </svg>
        <h2 id="ib-tittel" ref={takk} tabIndex={-1}>
          {t("folger", { merke })}
        </h2>
        <p>{t.rich("sendt", { epost: sendtTil, b: (tekst) => <b>{tekst}</b> })}</p>
        <p>{t("velgEtterpa")}</p>
        <button
          type="button"
          className="ib-lenke ib-panytt"
          onClick={() => {
            settSendtTil(null)
            requestAnimationFrame(() => felt.current?.select())
          }}
        >
          {t("panytt")}
        </button>
      </section>
    )
  }

  return (
    <section className="ib-folg" aria-labelledby="ib-tittel">
      <h2 id="ib-tittel">{t("tittel", { merke })}</h2>
      <form onSubmit={send} noValidate>
        <fieldset className="ib-valg">
          <legend>{t("legend")}</legend>
          {VALG.map((v) => (
            <label key={v}>
              <input
                type="checkbox"
                checked={valgt.has(v)}
                onChange={(e) => {
                  const neste = new Set(valgt)
                  if (e.target.checked) {
                    neste.add(v)
                  } else {
                    neste.delete(v)
                  }
                  settValgt(neste)
                  settFeil(null)
                }}
              />
              <span>
                <b>{t(`valg.${v}.tittel`, { navn })}</b>
                {t(`valg.${v}.tekst`)}
              </span>
            </label>
          ))}
        </fieldset>
        <label className="ib-feltnavn" htmlFor="ib-epost">
          {t("epost")}
        </label>
        <input
          ref={felt}
          className="ib-felt"
          id="ib-epost"
          type="email"
          name="epost"
          required
          autoComplete="email"
          placeholder={t("plassholder")}
          defaultValue={forrige}
          aria-invalid={feil ? true : undefined}
          aria-describedby="ib-feil"
          onInput={() => settFeil(null)}
        />
        {/* Fella: skjult for mennesker og skjermlesere. En robot fyller ut alt. */}
        <div className="ib-felle" aria-hidden="true">
          <label>
            Nettsted
            <input type="text" name="nettsted" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <p className="ib-feil" id="ib-feil" aria-live="polite">
          {feil}
        </p>
        <label className="ib-avkryss">
          <input type="checkbox" name="nyhetsbrev" />
          <span>{t("nyhetsbrev")}</span>
        </label>
        <button className="ib-knapp" disabled={sender}>
          {t("folg", { merke })}
        </button>
        <p className="ib-smaa">
          {t("samtykke")} <Personvernlenke nyFane />
        </p>
      </form>
    </section>
  )
}
