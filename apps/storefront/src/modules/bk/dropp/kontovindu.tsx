"use client"

import { lagKontoOgLagreBrett, Lagring } from "@lib/bk/planlagt-brett"
import { Dropp } from "@lib/bk/typer"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { FormEvent, useEffect, useRef, useState, useTransition } from "react"
import "styles/kontovindu.css"
import { Antall } from "./bruk-brett"

// NY KONTO: vinduet som kommer opp når man lagrer et planlagt brett uten å være logget inn. Fra
// design/runde13/anbefalt/dropp.html (.kontovindu): sløret bak er knappefargen, vinduet har myk bølgekant, og
// blomstene fra brettet står øverst. Feltene og reglene er de samme som på /ny-konto.
// Den som ikke vil ha konto, kan lagre med bare e-post (utenKonto), slik planlegg.tsx ellers gjør.

// Der brettet huskes mens kunden er borte og logger inn. planlegg.tsx henter det fram når hun kommer tilbake.
export const brettnokkel = (dropp: string) => `bk-planlagt-${dropp}`

type Props = {
  dropp: Dropp
  antall: Antall
  lagring: Omit<Lagring, "epost">
  apen: boolean
  lukk: () => void
  utenKonto: () => void
  lagret: (epost: string) => void
}

export default function Kontovindu({ dropp, antall, lagring, apen, lukk, utenKonto, lagret }: Props) {
  const t = useTranslations("dropp.planlegg.konto")
  const tk = useTranslations("konto")
  const vindu = useRef<HTMLDialogElement>(null)
  const [feil, setFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  const sti = usePathname()

  // <dialog> åpnes med showModal(), som gir sløret, Escape og fokusfellen. Fokus går tilbake til knappen som åpnet.
  useEffect(() => {
    const d = vindu.current
    if (apen && d && !d.open) {
      d.showModal()
    } else if (!apen && d?.open) {
      d.close()
    }
  }, [apen])

  // Escape lukker vinduet (det gjør <dialog> selv), men skal ikke også lukke brettet bak: droppside.tsx lytter på
  // document. Reacts egne lyttere står også på document, så tasten må stoppes på vinduet, med en vanlig lytter.
  useEffect(() => {
    const d = vindu.current
    const stopp = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation()
      }
    }
    d?.addEventListener("keydown", stopp)
    return () => d?.removeEventListener("keydown", stopp)
  }, [])

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const skjema = new FormData(e.currentTarget)
    const felt = (navn: string) => String(skjema.get(navn) ?? "")
    setFeil(null)
    start(async () => {
      const svar = await lagKontoOgLagreBrett(
        dropp.handle,
        { fornavn: felt("fornavn"), etternavn: felt("etternavn"), epost: felt("epost"), passord: felt("passord") },
        lagring
      )
      if ("feil" in svar) {
        setFeil(svar.feil)
        return
      }
      lagret(svar.epost)
    })
  }

  // Blomstene på brettet, én per sort, høyst seks.
  const hoder = dropp.sorter.filter((sort) => antall[sort.id] && sort.portrett).slice(0, 6)

  return (
    <dialog
      ref={vindu}
      className="kontovindu"
      aria-labelledby="kv-tittel"
      onClose={lukk}
      // Et trykk på sløret lukker. Trykk inne i vinduet treffer .kv-inn, ikke <dialog>.
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          lukk()
        }
      }}
    >
      <div className="kv-inn">
        <button type="button" className="kv-lukk" aria-label={t("lukk")} onClick={lukk}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" />
          </svg>
        </button>
        {hoder.length > 0 && (
          <div className="kv-brett" aria-hidden="true">
            {hoder.map((sort) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={sort.id} src={sort.portrett!.url} alt="" />
            ))}
          </div>
        )}
        <h2 id="kv-tittel">{t("tittel")}</h2>
        <p className="kv-om">{t("om", { dropp: dropp.navn })}</p>
        <form onSubmit={send} aria-busy={venter}>
          <div className="kv-rad">
            <label>
              {tk("felt.fornavn")}
              <input name="fornavn" autoComplete="given-name" required autoFocus />
            </label>
            <label>
              {tk("felt.etternavn")}
              <input name="etternavn" autoComplete="family-name" required />
            </label>
          </div>
          <label>
            {tk("felt.epost")}
            <input type="email" name="epost" autoComplete="email" inputMode="email" required />
          </label>
          <label>
            {tk("felt.passord")}
            <input
              type="password"
              name="passord"
              autoComplete="new-password"
              minLength={8}
              required
              aria-describedby="kv-hjelp"
            />
            <span className="kv-hjelp" id="kv-hjelp">
              {tk("felt.minst8")}
            </span>
          </label>
          {feil && (
            <p className="kv-feil" role="alert">
              {feil}
            </p>
          )}
          <button className="knapp" disabled={venter}>
            {t("knapp")}
          </button>
          <p className="kv-samtykke">{lagring.samtykke}</p>
        </form>
        <p className="kv-lenker">
          {/* Brettet følger med til innloggingen og tilbake: det legges i nettleseren til hun er her igjen. */}
          <Link
            className="lenke"
            href={`/logg-inn?neste=${encodeURIComponent(sti)}`}
            onClick={() => {
              try {
                sessionStorage.setItem(brettnokkel(dropp.handle), JSON.stringify(antall))
              } catch {
                // Uten lagring i nettleseren må hun fylle brettet på nytt etter innloggingen.
              }
            }}
          >
            {tk("nyKonto.harKonto")}
          </Link>
          <button type="button" className="lenke" onClick={utenKonto}>
            {t("utenKonto")}
          </button>
        </p>
      </div>
    </dialog>
  )
}
