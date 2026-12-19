import "server-only"
import { cookies } from "next/headers"

// Nettleseren husker hvilket brett som er kundens, i en informasjonskapsel per dropp.
type Kaker = Awaited<ReturnType<typeof cookies>>

const FORSTAVELSE = "_bk_brett_"

export const brettkake = (dropp: string) => `${FORSTAVELSE}${dropp}`
export const erBrettkake = (navn: string) => navn.startsWith(FORSTAVELSE)

export const settBrettkake = (kaker: Kaker, dropp: string, id: string) =>
  kaker.set(brettkake(dropp), id, {
    maxAge: 60 * 60 * 24 * 60,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  })
