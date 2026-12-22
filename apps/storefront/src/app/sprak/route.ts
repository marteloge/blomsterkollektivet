import { erSprak, SPRAKKAPSEL } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { tryggSti } from "@lib/bk/trygg-sti"
import { NextRequest, NextResponse } from "next/server"

// /sprak?til=sv&tilbake=/blomst: husker språket kunden har valgt i et år, og sender henne tilbake.
// Bare stier på vårt eget nettsted godtas som «tilbake» (trygg-sti.ts), så lenken ikke kan sende folk et annet sted.
// Er hun logget inn, lagres språket også på kundekontoen (metadata.sprak), så e-postene fra oss kommer på det språket.
export const GET = async (forespørsel: NextRequest) => {
  const til = forespørsel.nextUrl.searchParams.get("til")
  const trygg = tryggSti(forespørsel.nextUrl.searchParams.get("tilbake"), "/")

  // Stien alene, ikke en hel adresse: bak Caddy er forespørselens egen adresse tjenerens interne (0.0.0.0:8000), og
  // en videresending dit ender i en feilside hos kunden. Nettleseren legger selv stien til adressen hun står på.
  const svar = new NextResponse(null, { status: 303, headers: { Location: trygg } })
  if (erSprak(til)) {
    svar.cookies.set(SPRAKKAPSEL, til, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" })
    const auth = await getAuthHeaders()
    if ("authorization" in auth) {
      // Et utløpt bevis skal ikke stoppe språkbyttet. Da blir språket lagret neste gang hun bytter.
      await sdk.store.customer.update({ metadata: { sprak: til } }, {}, auth).catch(() => undefined)
    }
  }
  return svar
}
