"use client"

import { Kontakt } from "@lib/bk/bondeside-typer"
import Personvernlenke from "@modules/bk/juss/personvernlenke"
import { useTranslations } from "next-intl"
import { CSSProperties, FormEvent, useEffect, useRef, useState, useTransition } from "react"
import { Epost, Instagram, Klokke, Telefon } from "./ikoner"
import { sendKontakt } from "./send-kontakt"

// TA KONTAKT. Skjemaet sendes gjennom Blomsterkollektivet til bondens e-post, med kundens adresse som svaradresse, så
// bonden ikke må vise sin egen. E-post og telefon står bare om hun har slått dem på.

// Norske numre skrives slik de leses: «912 34 567» for mobil, «51 23 45 67» ellers. Andre numre står som de er.
const telefonnummer = (nummer: string) => {
  const norsk = nummer.match(/^\+47(\d{8})$/)?.[1]
  if (!norsk) {
    return nummer
  }
  return /^[49]/.test(norsk)
    ? `${norsk.slice(0, 3)} ${norsk.slice(3, 5)} ${norsk.slice(5)}`
    : norsk.replace(/(\d{2})(?=\d)/g, "$1 ")
}

export default function Kontaktdelen(props: {
  handle: string
  navn: string
  kontakt: Kontakt
  instagram: string | null
  epost: string | null
  telefon: string | null
}) {
  const { handle, navn, kontakt, instagram, epost, telefon } = props
  const t = useTranslations("bonde.kontakt")
  const emner = kontakt.emner.filter((e) => e.pa && e.navn)
  const [sendt, settSendt] = useState<string | null>(null)
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  const takk = useRef<HTMLDivElement>(null)

  // Takken står der skjemaet sto. Fokus flyttes dit, så den som bruker tastatur eller skjermleser, ikke blir stående
  // i et felt som er borte.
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
      const svar = await sendKontakt(handle, {
        navn: verdi("navn"),
        epost: verdi("epost"),
        emne: verdi("emne"),
        melding: verdi("melding"),
        felle: verdi("felle") || undefined,
      })
      if ("ok" in svar) {
        settSendt(verdi("epost"))
      } else {
        settFeil(svar.feil)
      }
    })
  }

  return (
    <section className="bredde kontakt" id="kontakt" aria-labelledby="kontakttittel">
      <div className="kontaktinfo">
        <h2 id="kontakttittel" data-vis>
          {t("tittel")}
        </h2>
        <p className="under" data-vis style={{ "--i": 1 } as CSSProperties}>
          {kontakt.ingress || t("ingress", { navn })}
        </p>
        <ul className="kontaktveier" data-vis style={{ "--i": 2 } as CSSProperties}>
          <li>
            <Klokke />
            <span>{t(`svartid.${kontakt.svartid}`)}</span>
          </li>
          {instagram && (
            <li>
              <a href={`https://www.instagram.com/${encodeURIComponent(instagram)}/`} target="_blank" rel="noopener">
                <Instagram />@{instagram}
              </a>
            </li>
          )}
          {kontakt.vis_telefon && telefon && (
            <li>
              <a href={`tel:${telefon}`}>
                <Telefon />
                {telefonnummer(telefon)}
              </a>
            </li>
          )}
          {kontakt.vis_epost && epost && (
            <li>
              <a href={`mailto:${epost}`}>
                <Epost />
                {epost}
              </a>
            </li>
          )}
        </ul>
      </div>
      {sendt ? (
        <div className="kontaktskjema">
          <div className="kontakttakk" ref={takk} tabIndex={-1} role="status">
            <h3>{t("takk")}</h3>
            <p>{t.rich(`svarer.${kontakt.svartid}`, { navn, epost: sendt, b: (tekst) => <b>{tekst}</b> })}</p>
          </div>
        </div>
      ) : (
        <form className="kontaktskjema" data-vis style={{ "--i": 1 } as CSSProperties} onSubmit={send}>
          {emner.length > 0 && (
            <fieldset className="emner">
              <legend>{t("emne")}</legend>
              <div id="kontaktemner">
                {emner.map((e, i) => (
                  <label key={e.navn}>
                    <input type="radio" name="emne" value={e.navn} defaultChecked={i === emner.length - 1} />
                    <span>{e.navn}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <div className="kontaktfelt">
            <label>
              <span>{t("navn")}</span>
              <input className="felt" name="navn" required maxLength={200} autoComplete="name" />
            </label>
            <label>
              <span>{t("epost")}</span>
              <input className="felt" type="email" name="epost" required maxLength={320} autoComplete="email" />
            </label>
          </div>
          <label className="kontaktmelding">
            <span>{t("melding")}</span>
            <textarea name="melding" rows={5} required maxLength={5000} />
          </label>
          {/* Felle for roboter: mennesker ser ikke feltet og fyller det ikke ut. Ikke display:none, for det hopper mange roboter over. */}
          <input className="felle" name="felle" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {feil && (
            <p className="kontaktfeil" role="alert">
              {feil}
            </p>
          )}
          <div className="kontaktsend">
            <button className="knapp" disabled={venter}>
              {venter ? t("sender") : t("send", { navn })}
            </button>
            <p>
              {t("gaarTil", { navn })} <Personvernlenke />
            </p>
          </div>
        </form>
      )}
    </section>
  )
}
