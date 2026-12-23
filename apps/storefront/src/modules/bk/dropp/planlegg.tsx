"use client"

import { lagrePlanlagtBrett, slettPlanlagtBrett } from "@lib/bk/planlagt-brett"
import { Dropp, Planlagtbrett } from "@lib/bk/typer"
import { useRouter } from "next/navigation"
import { FormEvent, useCallback, useEffect, useState, useTransition } from "react"
import "styles/planlegg.css"
import { Antall } from "./bruk-brett"
import Kontovindu, { brettnokkel } from "./kontovindu"
import { useDroppTekst } from "./vare"

// PLANLEGG BRETTET (docs/slipp.md). Før droppet åpner, fyller kunden brettet på planflaten (planflate.tsx), men det
// ligger bare i nettleseren til hun trykker «Lagre brettet». Da lagres det i Medusa, og hun får én e-post når droppet
// åpner, med lenken som henter brettet fram. Første gang skriver hun e-posten (eller kontoen brukes), etter det holder
// ett trykk. Ingen priser før droppet åpner, så her regnes ingen sum.

const tilAntall = (plan: Planlagtbrett | null): Antall =>
  Object.fromEntries((plan?.linjer ?? []).map((linje) => [linje.vare_id, linje.antall]))
const likt = (a: Antall, b: Antall) =>
  Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([id, n]) => b[id] === n)

// Brettet mens det planlegges: antallene i nettleseren, og det som sist ble lagret. Rekkefølgen på nøklene er
// rekkefølgen varene først ble lagt i, og den følger med til Medusa og e-posten.
export function usePlanlagtBrett(plan: Planlagtbrett | null) {
  const [antall, setAntall] = useState<Antall>(() => tilAntall(plan))
  const [lagret, setLagret] = useState<{ antall: Antall; epost: string } | null>(() =>
    plan ? { antall: tilAntall(plan), epost: plan.epost } : null
  )
  const endre = useCallback((vare_id: string, n: number) => {
    setAntall((for_) => {
      const etter = { ...for_ }
      if (n > 0) {
        etter[vare_id] = n
      } else {
        delete etter[vare_id]
      }
      return etter
    })
  }, [])
  const tom = useCallback(() => setAntall({}), [])
  return { antall, endre, tom, lagret, setLagret }
}
export type Planlegging = ReturnType<typeof usePlanlagtBrett>

// tom: «Tøm brettet» står ved siden av «Lagre brettet», men det er planflaten som vet hvor fokus skal etterpå.
type Props = { dropp: Dropp; plan: Planlegging; innlogget: boolean; tom: () => void }

// Det som står under brettet på planflaten før droppet åpner: «Lagre brettet» og «Tøm brettet», og når det er
// lagret, hvor e-posten går og «Slett brettet». Uten innlogging åpner knappen kontovinduet (kontovindu.tsx). Den som
// heller vil lagre med bare e-post, velger det der, og får feltet her.
export default function Planlegg({ dropp, plan, innlogget, tom }: Props) {
  const { t } = useDroppTekst()
  const ruter = useRouter()
  const [venter, start] = useTransition()
  const [epost, setEpost] = useState("")
  const [feil, setFeil] = useState<string | null>(null)
  const [slettet, setSlettet] = useState(false)
  const [vindu, setVindu] = useState(false)
  const [utenKonto, setUtenKonto] = useState(false)
  const { antall, endre, lagret, setLagret } = plan
  const noe = Object.keys(antall).length > 0
  const endret = !lagret || !likt(antall, lagret.antall)
  const trengerEpost = !lagret && !innlogget
  const urort = !!lagret && !endret
  const tomKnapp = noe && (
    <button type="button" className="planlegg-tom" onClick={tom}>
      {t("planflate.tom")}
    </button>
  )
  const samtykke = t("planlegg.samtykke", { dropp: dropp.navn })
  const linjer = Object.entries(antall).map(([vare_id, n]) => ({ vare_id, antall: n }))

  // Brettet hun hadde da hun gikk for å logge inn («Jeg har konto fra før» i kontovinduet), hentes fram igjen.
  // Bare varer som finnes i droppet, og bare når hun ikke har lagret et brett fra før.
  useEffect(() => {
    let husket: unknown
    try {
      husket = JSON.parse(sessionStorage.getItem(brettnokkel(dropp.handle)) ?? "null")
      sessionStorage.removeItem(brettnokkel(dropp.handle))
    } catch {
      return
    }
    if (!husket || typeof husket !== "object" || lagret) {
      return
    }
    const varer = new Set([...dropp.sorter, ...dropp.pakker].map((vare) => vare.id))
    for (const [vare_id, n] of Object.entries(husket)) {
      if (varer.has(vare_id) && Number.isInteger(n) && (n as number) > 0) {
        endre(vare_id, n as number)
      }
    }
    // Bare første gang siden vises.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const lagre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Uten konto og uten valget «bare e-post»: kontovinduet tar over.
    if (trengerEpost && !utenKonto) {
      setVindu(true)
      return
    }
    const felle = new FormData(e.currentTarget).get("nettsted")
    setFeil(null)
    start(async () => {
      const svar = await lagrePlanlagtBrett(dropp.handle, {
        epost: trengerEpost ? epost : undefined,
        linjer,
        samtykke,
        felle: typeof felle === "string" ? felle : undefined,
      })
      if ("feil" in svar) {
        setFeil(svar.feil)
        if (svar.glemt) {
          setLagret(null)
        }
        return
      }
      setSlettet(false)
      setLagret({ antall: { ...antall }, epost: svar.epost })
    })
  }

  const slett = () => {
    setFeil(null)
    start(async () => {
      const svar = await slettPlanlagtBrett(dropp.handle)
      if ("feil" in svar) {
        setFeil(svar.feil)
        return
      }
      setLagret(null)
      setSlettet(true)
    })
  }

  const slettKnapp = (
    <button type="button" className="planlegg-slett lenke" onClick={slett} disabled={venter}>
      {t("planlegg.slett")}
    </button>
  )

  return (
    <>
      {/* Utenfor skjemaet under: vinduet har sitt eget skjema, og et skjema kan ikke stå inne i et annet. */}
      {trengerEpost && (
        <Kontovindu
          dropp={dropp}
          antall={antall}
          lagring={{ linjer, samtykke }}
          apen={vindu}
          lukk={() => setVindu(false)}
          utenKonto={() => {
            setVindu(false)
            setUtenKonto(true)
          }}
          lagret={(adresse) => {
            setVindu(false)
            setSlettet(false)
            setLagret({ antall: { ...antall }, epost: adresse })
            // Hun er logget inn nå: siden hentes på nytt, så «Min side» og resten vet det.
            ruter.refresh()
          }}
        />
      )}
      <form className="planlegg" onSubmit={lagre} aria-busy={venter}>
        {urort ? (
          <>
            <p className="planlegg-lagret" role="status">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
              <span>{t("planlegg.lagret", { dropp: dropp.navn, epost: lagret.epost })}</span>
            </p>
            <div className="planlegg-knapper">
              {slettKnapp}
              {tomKnapp}
            </div>
          </>
        ) : (
          <>
            {trengerEpost && utenKonto && noe && (
              <label className="planlegg-epost">
                <span>{t("planlegg.epost")}</span>
                <input
                  type="email"
                  name="epost"
                  required
                  autoComplete="email"
                  inputMode="email"
                  value={epost}
                  onChange={(e) => setEpost(e.target.value)}
                />
              </label>
            )}
            {/* Felle for roboter. Mennesker ser ikke feltet. */}
            <input className="planlegg-felle" type="text" name="nettsted" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="planlegg-knapper">
              <button type="submit" className="knapp" disabled={!noe || venter}>
                {lagret ? t("planlegg.lagreEndringer") : t("planlegg.lagre")}
              </button>
              {tomKnapp}
            </div>
            <p className="smatt">
              {noe ? samtykke : t("planlegg.tomt", { dropp: dropp.navn })}
              {lagret && ` ${t("planlegg.ikkeLagret")}`}
            </p>
          </>
        )}
        {lagret && !urort && slettKnapp}
        {slettet && !lagret && (
          <p className="smatt" role="status">
            {t("planlegg.slettet")}
          </p>
        )}
        {feil && (
          <p className="planlegg-feil" role="alert">
            {feil}
          </p>
        )}
      </form>
    </>
  )
}
