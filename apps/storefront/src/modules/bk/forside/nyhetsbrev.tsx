"use client"

import { meldPaNyhetsbrev, Pamelding } from "@lib/bk/brett"
import { hendelse } from "@lib/bk/maling"
import Personvernlenke from "@modules/bk/juss/personvernlenke"
import { useTranslations } from "next-intl"
import { FormEvent, useEffect, useRef, useState, useTransition } from "react"

type Trinn = "adresse" | "onske" | "ferdig"

// Påmeldingen til nyhetsbrevet, fra design/blaatrykk/kommer.html. Først adressen og ett valg, så et ønske for den som har ett.
export default function Nyhetsbrev() {
  const t = useTranslations("forside.nyhetsbrev")
  const [trinn, settTrinn] = useState<Trinn>("adresse")
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  // Andre trinn sender adressen og valget på nytt, så tjeneren vet hvem ønsket hører til.
  const [pamelding, settPamelding] = useState<Pamelding | null>(null)
  const takk = useRef<HTMLDivElement>(null)

  // Takken står der skjemaet sto, så siden skal ikke rulle. Fokus flyttes dit, så den som bruker skjermleser eller tastatur,
  // ikke blir stående i et felt som er borte.
  useEffect(() => {
    if (trinn !== "adresse") {
      takk.current?.focus({ preventScroll: true })
    }
  }, [trinn])

  const send = (inn: Pamelding, neste: Trinn) => {
    settFeil(null)
    start(async () => {
      const svar = await meldPaNyhetsbrev(inn)
      if ("ok" in svar) {
        // Bare første trinn er en påmelding. Ønsket etterpå hører til samme påmelding.
        if (neste === "onske") {
          hendelse("nyhetsbrev_pameldt", { hvem: inn.hvem })
        }
        settTrinn(neste)
      } else {
        settFeil(svar.feil)
      }
    })
  }

  const meldPa = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const inn: Pamelding = {
      epost: data.get("epost") as string,
      hvem: data.get("hvem") as Pamelding["hvem"],
      felle: (data.get("felle") as string) || undefined,
    }
    settPamelding(inn)
    send(inn, "onske")
  }

  const sendOnske = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!pamelding) {
      return
    }
    send({ ...pamelding, onske: new FormData(e.currentTarget).get("onske") as string }, "ferdig")
  }

  const feilmelding = feil && (
    <p className="feil" role="alert">
      {feil}
    </p>
  )

  if (trinn === "adresse") {
    return (
      <form className="pamelding" id="nyhetsbrev" onSubmit={meldPa}>
        <input
          type="email"
          name="epost"
          required
          placeholder={t("epostPlassholder")}
          aria-label={t("epostEtikett")}
          autoComplete="email"
          aria-invalid={feil ? true : undefined}
        />
        {/* Felle for roboter: mennesker ser ikke feltet og fyller det ikke ut. Ikke display:none, for det hopper mange roboter over. */}
        <input className="felle" type="text" name="felle" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <fieldset className="hvem">
          <legend>{t("hvem")}</legend>
          <div>
            <label>
              <input type="radio" name="hvem" value="jobb" required />
              <span>{t("jobb")}</span>
            </label>
            <label>
              <input type="radio" name="hvem" value="hobby" />
              <span>{t("hobby")}</span>
            </label>
          </div>
        </fieldset>
        <button className="knapp" disabled={venter}>
          {t("send")}
        </button>
        {feilmelding}
        <p className="smatt">
          {t("smatt")} <Personvernlenke />
        </p>
      </form>
    )
  }

  return (
    <div className="takk" id="nyhetsbrev" role="status" tabIndex={-1} ref={takk}>
      <p className="takktekst">
        {t.rich("takk", { b: (tekst) => <b>{tekst}</b> })}
      </p>
      {trinn === "onske" ? (
        <form className="onske" onSubmit={sendOnske}>
          <label htmlFor="onsketekst">{t("onske")}</label>
          <textarea
            id="onsketekst"
            name="onske"
            rows={3}
            maxLength={1000}
            required
            placeholder={t("onskePlassholder")}
          />
          <button className="knapp lett" disabled={venter}>
            {t("sendOnske")}
          </button>
          {feilmelding}
        </form>
      ) : (
        <p className="takktekst">{t("takkOnske")}</p>
      )}
    </div>
  )
}
