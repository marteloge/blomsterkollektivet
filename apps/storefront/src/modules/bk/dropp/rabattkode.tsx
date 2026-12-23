"use client"

import { settRabattkode } from "@lib/bk/brett"
import { Brett } from "@lib/bk/typer"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { FormEvent, useEffect, useRef, useState, useTransition } from "react"
import "styles/sluttsalg.css"

// RABATTKODEN i brettet, under summen, både på droppsiden og i kassen. Bare i sluttsalget (brett.fase), lukket bak
// «Har du en rabattkode?». Medusa kontrollerer koden og sier hvorfor den ikke gjelder (apps/backend/src/lib/rabattkode.ts),
// og meldingen står rett under feltet med det kunden skrev.
//
// lenke: koden fra bondens lenke (?kode=). Den legges på av seg selv når brettet har plugger, én gang. Går det ikke,
// står feltet åpent med koden og meldingen.

type Props = {
  dropp: string
  brett: Brett | null
  lenke?: string | null
  ny: (brett: Brett) => void
  // Kunden tok bort koden fra lenken. Da skal den ikke legges på igjen.
  glemLenke?: () => void
}

export default function Rabattkodefelt({ dropp, brett, lenke = null, ny, glemLenke }: Props) {
  const t = useTranslations("dropp.sluttsalg.kode")
  const [apen, setApen] = useState(false)
  const [kode, setKode] = useState("")
  const [feil, setFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  const forsokt = useRef(new Set<string>())
  const lagt = brett?.rabattkode ?? null
  const harPlugger = (brett?.plugger ?? 0) > 0

  const legg = (verdi: string, fraLenke: boolean) =>
    start(async () => {
      const svar = await settRabattkode(dropp, verdi)
      if ("feil" in svar) {
        setFeil(svar.feil)
        if (fraLenke) {
          setKode(verdi)
          setApen(true)
        }
        return
      }
      setFeil(null)
      setKode("")
      setApen(false)
      ny(svar.brett)
    })

  useEffect(() => {
    if (lenke && harPlugger && brett?.fase === "sluttsalg" && lagt?.kode !== lenke && !forsokt.current.has(lenke)) {
      forsokt.current.add(lenke)
      legg(lenke, true)
    }
    // legg er ny for hver tegning, men gjør det samme. Det som avgjør, er koden og brettet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lenke, harPlugger, brett?.fase, lagt?.kode])

  if (brett?.fase !== "sluttsalg") {
    return null
  }

  const bruk = (e: FormEvent) => {
    e.preventDefault()
    if (kode.trim()) {
      legg(kode.trim().toUpperCase(), false)
    }
  }
  const taBort = () =>
    start(async () => {
      const svar = await settRabattkode(dropp, null)
      if ("brett" in svar) {
        glemLenke?.()
        ny(svar.brett)
      } else {
        setFeil(svar.feil)
      }
    })

  return (
    <div className="kode" aria-busy={venter}>
      {lagt ? (
        <>
          <div className="kodelagt">
            <span>
              <span className="navn">{lagt.kode}</span> · {t("lagt", { prosent: lagt.prosent })}
              {lenke === lagt.kode && <small>{t("fraLenke")}</small>}
            </span>
            <button type="button" aria-label={t("taBort", { kode: lagt.kode })} disabled={venter} onClick={taBort}>
              ×
            </button>
          </div>
          {!!brett?.linjer.length && lagt.belop === 0 && <p className="kodefeil">{t("barePakker")}</p>}
        </>
      ) : apen ? (
        <form onSubmit={bruk}>
          <label className="kodeetikett" htmlFor={`kode-${dropp}`}>
            {t("felt")}
          </label>
          <div className="kodefelt">
            <input
              id={`kode-${dropp}`}
              value={kode}
              maxLength={20}
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="characters"
              aria-invalid={!!feil}
              aria-describedby={feil ? `kodefeil-${dropp}` : undefined}
              onChange={(e) => {
                setKode(e.target.value.replace(/\s/g, "").toUpperCase())
                setFeil(null)
              }}
              autoFocus
            />
            <button type="submit" disabled={venter || !kode}>
              {t("bruk")}
            </button>
          </div>
          {feil && (
            <p className="kodefeil" id={`kodefeil-${dropp}`} role="alert">
              {feil}
            </p>
          )}
        </form>
      ) : (
        <button type="button" className="apne" onClick={() => setApen(true)}>
          {t("apne")}
        </button>
      )}
    </div>
  )
}

// I kassen er brettet tegnet på serveren. Når koden legges på eller tas bort, leses kassen på nytt.
export function KasseRabattkode({ dropp, brett }: { dropp: string; brett: Brett }) {
  const router = useRouter()
  return <Rabattkodefelt dropp={dropp} brett={brett} ny={() => router.refresh()} />
}
