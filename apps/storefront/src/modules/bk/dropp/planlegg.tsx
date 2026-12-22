"use client"

import { lagrePlanlagtBrett, slettPlanlagtBrett } from "@lib/bk/planlagt-brett"
import { Brett, Dropp, Planlagtbrett } from "@lib/bk/typer"
import { useRouter } from "next/navigation"
import { FormEvent, useCallback, useEffect, useMemo, useState, useTransition } from "react"
import "styles/planlegg.css"
import { Antall } from "./bruk-brett"
import Kontovindu, { brettnokkel } from "./kontovindu"
import { useDroppTekst } from "./vare"

// PLANLEGG BRETTET (docs/slipp.md). Før droppet åpner, fyller kunden brettet som ellers, men det ligger bare i
// nettleseren til hun trykker «Lagre brettet». Da lagres det i Medusa, og hun får én e-post når droppet åpner, med
// lenken som henter brettet fram. Første gang skriver hun e-posten (eller kontoen brukes), etter det holder ett trykk.

const rund = (belop: number) => Math.round(belop * 100) / 100

// Summen og rabatten slik brettet vil bli, regnet ut her, for det finnes ingen handlekurv i Medusa ennå. Samme
// regler som Medusa (apps/backend/src/lib/brett.ts): pluggene hun velger selv og som er med i rabatten, avgjør trinnet,
// og prosenten gjelder bare dem. Frakten kommer i tillegg.
export function regnUt(dropp: Dropp, antall: Antall): Brett {
  const sorter = dropp.sorter.filter((sort) => antall[sort.id])
  const pakker = dropp.pakker.filter((pakke) => antall[pakke.id])
  const teller = sorter.reduce((sum, sort) => sum + (sort.med_i_rabatt ? antall[sort.id] : 0), 0)
  const trinn = dropp.rabattrinn.filter((r) => teller >= r.fra).sort((a, b) => b.fra - a.fra)[0] ?? null
  const neste = dropp.rabattrinn.filter((r) => teller < r.fra).sort((a, b) => a.fra - b.fra)[0] ?? null
  const prosent = trinn?.prosent ?? 0
  const linjer = [
    ...pakker.map((pakke) => {
      const sum = rund(antall[pakke.id] * pakke.pris)
      return { vare_id: pakke.id, type: "pakke" as const, antall: antall[pakke.id], plugger: antall[pakke.id] * pakke.plugger, sum, a_betale: sum }
    }),
    ...sorter.map((sort) => {
      const sum = rund(antall[sort.id] * sort.pris)
      const a_betale = sort.med_i_rabatt ? rund(sum * (1 - prosent / 100)) : sum
      return { vare_id: sort.id, type: "sort" as const, antall: antall[sort.id], plugger: antall[sort.id], sum, a_betale }
    }),
  ]
  const sum = rund(linjer.reduce((s, l) => s + l.sum, 0))
  const etterRabatt = rund(linjer.reduce((s, l) => s + l.a_betale, 0))
  return {
    id: "plan",
    dropp: dropp.handle,
    linjer,
    plugger: sorter.reduce((s, sort) => s + antall[sort.id], 0),
    pakker: pakker.reduce((s, pakke) => s + antall[pakke.id], 0),
    rabatt: {
      teller,
      prosent,
      belop: rund(sum - etterRabatt),
      neste: neste ? { fra: neste.fra, prosent: neste.prosent, mangler: neste.fra - teller } : null,
    },
    sum,
    frakt: dropp.frakt,
    tillegg: null,
    a_betale: linjer.length ? rund(etterRabatt + dropp.frakt) : 0,
  }
}

const tilAntall = (plan: Planlagtbrett | null): Antall =>
  Object.fromEntries((plan?.linjer ?? []).map((linje) => [linje.vare_id, linje.antall]))
const likt = (a: Antall, b: Antall) =>
  Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([id, n]) => b[id] === n)

// Brettet mens det planlegges: antallene i nettleseren, og det som sist ble lagret.
export function usePlanlagtBrett(dropp: Dropp, plan: Planlagtbrett | null) {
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
  const brett = useMemo(() => regnUt(dropp, antall), [dropp, antall])
  return { antall, endre, brett, lagret, setLagret }
}
export type Planlegging = ReturnType<typeof usePlanlagtBrett>

type Props = { dropp: Dropp; plan: Planlegging; innlogget: boolean }

// Det som står nederst i brettet før droppet åpner: «Lagre brettet», og når det er lagret, hvor e-posten går og
// «Slett brettet». Uten innlogging åpner knappen kontovinduet (kontovindu.tsx). Den som heller vil lagre med bare
// e-post, velger det der, og får feltet her.
export default function Planlegg({ dropp, plan, innlogget }: Props) {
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
        {lagret && !endret ? (
          <p className="planlegg-lagret" role="status">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span>{t("planlegg.lagret", { dropp: dropp.navn, epost: lagret.epost })}</span>
          </p>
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
            <button type="submit" className="knapp" id="videre" disabled={!noe || venter}>
              {lagret ? t("planlegg.lagreEndringer") : t("planlegg.lagre")}
            </button>
            <p className="smatt">
              {noe ? samtykke : t("planlegg.tomt", { dropp: dropp.navn })}
              {lagret && ` ${t("planlegg.ikkeLagret")}`}
            </p>
          </>
        )}
        {lagret && (
          <button type="button" className="planlegg-slett lenke" onClick={slett} disabled={venter}>
            {t("planlegg.slett")}
          </button>
        )}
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
