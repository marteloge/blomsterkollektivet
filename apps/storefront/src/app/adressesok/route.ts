import { KARTVERKET_ADRESSESOK, lagAdressesok, lagAdresseUrl, lesAdressesvar } from "@lib/bk/adressesok"
import { NextRequest, NextResponse } from "next/server"

// GET /adressesok?q=Løkkeveien 10 stav: forslagene til adressefeltet i kassen (modules/bk/kasse/adressefelt.tsx).
// Tjeneren spør Kartverket, så Kartverket ser tjeneren vår og teksten, ikke kunden. Forslagene er bare en hjelp: går
// noe galt, svarer ruten med en tom liste, og kunden skriver adressen selv. Nettleseren husker et svar i et døgn.
// Tjeneren husker ingenting: hvert nytt søk ville blitt en fil i hurtiglageret til Next, og alle kan spørre ruten,
// så lageret kunne fylt disken. Kartverket svarer på under et tidels sekund.
// ADRESSESOK_URL bytter Kartverket ut med en annen adresse, bare for å prøve at kassen virker når oppslaget feiler.
const DOGN = 60 * 60 * 24

export const GET = async (foresporsel: NextRequest) => {
  const sok = lagAdressesok(foresporsel.nextUrl.searchParams.get("q"))
  if (!sok) {
    return NextResponse.json([])
  }
  try {
    const svar = await fetch(lagAdresseUrl(process.env.ADRESSESOK_URL || KARTVERKET_ADRESSESOK, sok), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    })
    if (!svar.ok) {
      return NextResponse.json([])
    }
    return NextResponse.json(lesAdressesvar(await svar.json()), {
      headers: { "Cache-Control": `private, max-age=${DOGN}` },
    })
  } catch {
    return NextResponse.json([])
  }
}
