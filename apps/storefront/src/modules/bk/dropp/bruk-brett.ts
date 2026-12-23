"use client"

import { settAntall } from "@lib/bk/brett"
import { Brett, Dropp } from "@lib/bk/typer"
import { useTranslations } from "next-intl"
import { useCallback, useRef, useState } from "react"

// Hvor mye kunden har av hver vare: antall plugger for en sort, antall pakker for en pakke.
export type Antall = Record<string, number>

const fraBrett = (brett: Brett | null): Antall =>
  Object.fromEntries((brett?.linjer ?? []).map((linje) => [linje.vare_id, linje.antall]))

// BRETTET i nettleseren. Antallene endres med en gang kunden trykker, så knappene og rutene svarer straks.
// Endringene sendes til Medusa én om gangen, og summen og rabatten er alltid den Medusa har regnet ut.
// Sier Medusa nei (for få igjen, fristen er ute), vises meldingen, og antallene settes tilbake til det som gjelder.
export function useBrett(dropp: Dropp, startbrett: Brett | null) {
  const t = useTranslations("dropp")
  const [brett, setBrett] = useState(startbrett)
  const [antall, setAntall] = useState<Antall>(() => fraBrett(startbrett))
  const [venter, setVenter] = useState(false)
  const [feil, setFeil] = useState<string | null>(null)
  // Det siste svaret fra Medusa, og endringene som ikke er sendt ennå. Trykker kunden flere ganger på samme vare
  // mens en endring er underveis, sendes bare det siste antallet.
  const gjeldende = useRef(startbrett)
  const usendt = useRef(new Map<string, number>())
  const sender = useRef(false)

  const send = useCallback(async () => {
    if (sender.current) {
      return
    }
    sender.current = true
    setVenter(true)
    try {
      while (usendt.current.size) {
        const [vare_id, n] = usendt.current.entries().next().value!
        usendt.current.delete(vare_id)
        const svar = await settAntall(dropp.handle, vare_id, n)
        if ("feil" in svar) {
          setFeil(svar.feil)
        } else {
          gjeldende.current = svar.brett
          setBrett(svar.brett)
        }
      }
    } catch {
      usendt.current.clear()
      setFeil(t("side.feil"))
    } finally {
      sender.current = false
      setVenter(false)
      setAntall(fraBrett(gjeldende.current))
    }
  }, [dropp.handle, t])

  const endre = useCallback(
    (vare_id: string, n: number) => {
      setFeil(null)
      setAntall((for_) => {
        const etter = { ...for_ }
        if (n > 0) {
          etter[vare_id] = n
        } else {
          delete etter[vare_id]
        }
        return etter
      })
      usendt.current.set(vare_id, n)
      void send()
    },
    [send]
  )

  // Et brett Medusa har regnet ut et annet sted, som når rabattkoden legges på eller tas bort (rabattkode.tsx).
  const nytt = useCallback((svar: Brett) => {
    gjeldende.current = svar
    setBrett(svar)
  }, [])

  return { brett, antall, venter, feil, endre, nytt, lukkFeil: useCallback(() => setFeil(null), []) }
}
