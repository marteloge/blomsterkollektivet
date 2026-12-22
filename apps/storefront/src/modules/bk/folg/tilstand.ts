"use client"

import type { Folgemal } from "@lib/bk/folging"
import { useEffect, useSyncExternalStore } from "react"
import { Folgestatus, hentFolgestatus } from "./handlinger"

// Om kunden følger et mål, delt mellom knappene på samme side: følger hun fra knappen i toppen, viser delen
// nederst «Du følger» også. Hentes én gang per mål, og ikke på tjeneren (sidene er like for alle).

export const malnokkel = (mal: Folgemal) =>
  mal.type === "sort" ? `sort:${mal.slekt}/${mal.handle}` : mal.type === "nyhetsbrev" ? "nyhetsbrev" : `${mal.type}:${mal.handle}`

const statuser = new Map<string, Folgestatus>()
const henter = new Map<string, Promise<Folgestatus>>()
const lyttere = new Set<() => void>()

const lytt = (lytter: () => void) => {
  lyttere.add(lytter)
  return () => {
    lyttere.delete(lytter)
  }
}

export function settStatus(mal: Folgemal, status: Folgestatus) {
  statuser.set(malnokkel(mal), status)
  lyttere.forEach((lytter) => lytter())
}

// Statusen, hentet om den ikke finnes. Knappen venter på den før et trykk, så et trykk før svaret kom gjør det riktige.
export function lastStatus(mal: Folgemal) {
  const nokkel = malnokkel(mal)
  const kjent = statuser.get(nokkel)
  if (kjent) {
    return Promise.resolve(kjent)
  }
  let lasting = henter.get(nokkel)
  if (!lasting) {
    lasting = hentFolgestatus(mal).then(
      (status) => {
        if (!statuser.has(nokkel)) {
          settStatus(mal, status)
        }
        return statuser.get(nokkel) ?? status
      },
      // Svarte ikke tjeneren, spørres det på nytt ved neste trykk. Til da oppfører knappen seg som uten innlogging.
      (): Folgestatus => {
        henter.delete(nokkel)
        return { innlogget: false, folger: false, folging_id: null }
      }
    )
    henter.set(nokkel, lasting)
  }
  return lasting
}

// Null til svaret er kommet.
export function useFolgestatus(mal: Folgemal) {
  const nokkel = malnokkel(mal)
  const status = useSyncExternalStore(
    lytt,
    () => statuser.get(nokkel) ?? null,
    () => null
  )
  useEffect(() => {
    void lastStatus(mal)
    // Målet er det samme så lenge nøkkelen er den samme.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nokkel])
  return status
}
