import { fullforEtterBanken } from "@lib/bk/kasse"
import { kasseadresse } from "@lib/bk/nettsted"
import { NextRequest, NextResponse } from "next/server"

// /bonde/<bonde>/dropp/<dropp>/kasse/betalt: Stripe sender kunden hit når banken har vist sin egen side (3D Secure)
// og ikke kunne gjøre det i en boks over kassen. Stripe legger på redirect_status. Sa ikke banken nei («failed»),
// prøves bestillingen fullført: backend sjekker selv at kortet er reservert. Går det, sendes kunden til kvitteringen.
// Ellers tilbake til kassen med beskjed om at ingenting er trukket.
// Lukker hun fanen før hun kommer hit, fullfører hendelsen fra Stripe bestillingen (apps/backend/src/api/hooks/stripe).
// Bare stien i Location: bak Caddy er forespørselens egen adresse tjenerens interne (AGENTS.md, 2026-12-22).
export const GET = async (forespørsel: NextRequest, { params }: { params: Promise<{ handle: string; dropp: string }> }) => {
  const { handle, dropp } = await params
  const kasse = kasseadresse(handle, dropp)
  const godkjent = forespørsel.nextUrl.searchParams.get("redirect_status") !== "failed"
  const sti = godkjent ? await fullforEtterBanken(dropp) : null
  return new NextResponse(null, {
    status: 303,
    headers: { Location: sti ?? `${kasse}?betaling=${godkjent ? "stoppet" : "avbrutt"}` },
  })
}
