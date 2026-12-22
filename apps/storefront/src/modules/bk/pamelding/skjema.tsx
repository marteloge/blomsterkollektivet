"use client"

import { meldPa } from "@lib/bk/pamelding"
import Personvernlenke from "@modules/bk/juss/personvernlenke"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useEffect, useRef, useState, useTransition } from "react"
import type { Pameldingsgang } from "./ganger"
import "styles/pamelding.css"

// SKJEMAET for påmelding: i dialogen på bondens side og på påmeldingssiden (/bonde/<handle>/pamelding/<id>, også
// fra widgetene). Hun velger dagen (når hendelsen gjentas), og skriver navn, e-post og hvor mange. Telefon og melding
// er valgfritt. Er det fullt, kan hun ikke sende. Det er ingen venteliste (docs/teknisk-plan.md, fase 6).

// Høyst så mange plasser i én påmelding (Medusa tillater 20). Flere enn ti går gjennom bonden.
const MAKS = 10

type Props = {
  handle: string
  hendelseId: string
  merke: string
  pris: string | null
  ganger: (Pameldingsgang & { tekst: string })[]
  valgt?: string
  // Prefiks for id-ene, så to skjema på samme side ikke krasjer.
  id: string
}

export default function Pameldingsskjema({ handle, hendelseId, merke, pris, ganger, valgt, id }: Props) {
  const t = useTranslations("pamelding.skjema")
  const router = useRouter()
  const [dato, settDato] = useState(ganger.find((g) => g.dato === valgt)?.dato ?? ganger[0]?.dato ?? "")
  const [sendt, settSendt] = useState<{ nokkel: string | null; epost: string } | null>(null)
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  const takk = useRef<HTMLDivElement>(null)

  const gang = ganger.find((g) => g.dato === dato)
  const ledige = gang?.ledige ?? null
  const fullt = ledige === 0
  const flest = Math.min(ledige ?? MAKS, MAKS)

  // Takken står der skjemaet sto. Fokus flyttes dit, så den som bruker tastatur eller skjermleser, ikke står i et
  // felt som er borte.
  useEffect(() => {
    if (sendt) {
      takk.current?.focus({ preventScroll: true })
    }
  }, [sendt])

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const verdi = (felt: string) => ((data.get(felt) as string | null) ?? "").trim()
    settFeil(null)
    start(async () => {
      const svar = await meldPa(handle, hendelseId, {
        dato,
        navn: verdi("navn"),
        epost: verdi("epost"),
        antall: Number(verdi("antall")) || 1,
        telefon: verdi("telefon") || undefined,
        melding: verdi("melding") || undefined,
        felle: verdi("felle") || undefined,
      })
      if ("feil" in svar) {
        settFeil(svar.feil)
        // Plassene kan ha endret seg mens hun skrev. Da viser siden de nye tallene.
        router.refresh()
        return
      }
      settSendt({ nokkel: svar.nokkel, epost: verdi("epost") })
      router.refresh()
    })
  }

  if (sendt) {
    return (
      <div className="pameldingstakk" ref={takk} tabIndex={-1} role="status">
        <h3>{t("takk")}</h3>
        <p>{t("takkTekst", { epost: sendt.epost })}</p>
        {sendt.nokkel && (
          <Link className="knapp" href={`/pamelding/${sendt.nokkel}`}>
            {t("sePamelding")}
          </Link>
        )}
      </div>
    )
  }

  return (
    <form className="pameldingsskjema" onSubmit={send}>
      {ganger.length > 1 ? (
        <label className="pfelt">
          <span>{t("gang")}</span>
          <select className="felt" value={dato} onChange={(e) => settDato(e.target.value)} name="dato">
            {ganger.map((g) => (
              <option key={g.dato} value={g.dato}>
                {g.ledige === null ? g.tekst : t("gangLedige", { tekst: g.tekst, ledige: g.ledige })}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {fullt ? (
        <p className="pfullt" role="status">
          {ganger.length > 1 ? t("fulltValg") : t("fullt")}
        </p>
      ) : (
        <>
          <div className="pfelter">
            <label className="pfelt">
              <span>{t("navn")}</span>
              <input className="felt" name="navn" required maxLength={100} autoComplete="name" />
            </label>
            <label className="pfelt">
              <span>{t("epost")}</span>
              <input className="felt" type="email" name="epost" required maxLength={200} autoComplete="email" />
            </label>
            <label className="pfelt">
              <span>{t("antall")}</span>
              <select className="felt" name="antall" defaultValue="1" key={dato}>
                {Array.from({ length: flest }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <label className="pfelt">
              <span>{t("telefon")}</span>
              <input className="felt" type="tel" name="telefon" maxLength={30} autoComplete="tel" />
            </label>
          </div>
          <label className="pfelt pmelding" htmlFor={`${id}-melding`}>
            <span>{t("melding", { merke })}</span>
            <textarea
              id={`${id}-melding`}
              name="melding"
              rows={3}
              maxLength={1000}
              placeholder={t("meldingPlass", { merke })}
            />
          </label>
          {/* Felle for roboter: mennesker ser ikke feltet og fyller det ikke ut. Ikke display:none, for det hopper mange roboter over. */}
          <input className="felle" name="felle" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <p className="psamtykke">
            {t("samtykke", { merke })}
            {pris ? ` ${t("gratisPamelding", { merke })}` : ""} <Personvernlenke />
          </p>
          {feil && (
            <p className="pfeil" role="alert">
              {feil}
            </p>
          )}
          <div className="psend">
            <button className="knapp" disabled={venter}>
              {venter ? t("sender") : t("send")}
            </button>
          </div>
        </>
      )}
    </form>
  )
}
