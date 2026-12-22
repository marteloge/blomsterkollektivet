import "server-only"
import { cookies } from "next/headers"

// Nettleseren husker hvilket brett som er kundens, i en informasjonskapsel per dropp.
type Kaker = Awaited<ReturnType<typeof cookies>>

const FORSTAVELSE = "_bk_brett_"

export const brettkake = (dropp: string) => `${FORSTAVELSE}${dropp}`
export const erBrettkake = (navn: string) => navn.startsWith(FORSTAVELSE)

const valg = {
  maxAge: 60 * 60 * 24 * 60,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
}

export const settBrettkake = (kaker: Kaker, dropp: string, id: string) => kaker.set(brettkake(dropp), id, valg)

// Nettleseren husker også bestillingen kunden har gjort i droppet, med nøkkelen til den. Legger hun mer på brettet
// senere, blir det et tillegg til bestillingen, uten ny frakt (apps/backend/src/lib/tillegg.ts). Uten kapselen
// kommer hun dit med lenken i e-posten, eller ved å logge inn.
const BESTILLING = "_bk_bestilling_"

export const bestillingskake = (dropp: string) => `${BESTILLING}${dropp}`
export const erBestillingskake = (navn: string) => navn.startsWith(BESTILLING)

export const settBestillingskake = (kaker: Kaker, dropp: string, id: string, nokkel: string) =>
  kaker.set(bestillingskake(dropp), `${id}:${nokkel}`, valg)

export function lesBestillingskake(kaker: Kaker, dropp: string) {
  const [id, nokkel] = (kaker.get(bestillingskake(dropp))?.value ?? "").split(":")
  return id && nokkel ? { id, nokkel } : null
}
