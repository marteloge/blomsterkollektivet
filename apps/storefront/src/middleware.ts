import { NextRequest, NextResponse } from "next/server"

// Blomsterkollektivets egne sider: forsiden, droppene, plantebiblioteket, kontosidene og «Om oss».
const EGNE_SIDER = /^\/(?:$|(?:dropp|blomst|logg-inn|ny-konto|glemt-passord|nytt-passord|konto|bonde|bonder|forhandsvis|om-oss)(?:\/|$))/

// Filene søkemotorer og språkmodeller henter fra roten.
const FILER = /^\/(?:robots\.txt|sitemap\.xml|llms\.txt)$/

/**
 * Slipper bare fram våre egne sider. Sidene fra Medusas startmal (butikk, kurv, kasse og konto under en landkode),
 * /buy og agentgrensesnittet /ucp ligger fortsatt i koden, men er ikke en del av butikken, og kassen der har ingen
 * betaling. Alt annet enn våre egne sider svarer derfor som en side som ikke finnes.
 */
export function middleware(request: NextRequest) {
  const sti = request.nextUrl.pathname
  if (EGNE_SIDER.test(sti) || FILER.test(sti)) {
    return NextResponse.next()
  }
  return NextResponse.rewrite(new URL("/ikke-funnet", request.url))
}

export const config = {
  // Byggefilene til Next og bildene i public går utenom.
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:png|svg|jpg|jpeg|gif|webp|ico)$).*)"],
}
