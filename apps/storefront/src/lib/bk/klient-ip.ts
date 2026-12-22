import "server-only"

import { headers } from "next/headers"

// Kall til Medusa går fra butikkens tjener, så Medusa ser bare butikkens adresse. Der Medusa teller per besøkende
// (skjemaer med grense per time), sendes hennes adresse med i x-bk-klient-ip, sammen med hemmeligheten
// BUTIKK_INTERN_NOKKEL i x-bk-intern. Medusa stoler bare på adressen når hemmeligheten stemmer
// (apps/backend/src/lib/grense.ts).
//
// Adressen leses fra det proxyen foran butikken har satt, ikke det den besøkende har sendt: cf-connecting-ip
// (Cloudflare), så x-real-ip (Caddy), så den siste adressen i x-forwarded-for, som er den proxyen vår la til. Den
// første kan den besøkende ha skrevet selv. Hvilke headere Caddy og Cloudflare må sette, står i docs/drift.md.
// Uten hemmeligheten eller en adresse sendes ingenting, og Medusa teller butikken som én avsender.
export async function klientIpHode(): Promise<Record<string, string>> {
  const intern = process.env.BUTIKK_INTERN_NOKKEL
  const hode = await headers()
  const ip =
    hode.get("cf-connecting-ip")?.trim() ||
    hode.get("x-real-ip")?.trim() ||
    hode.get("x-forwarded-for")?.split(",").at(-1)?.trim()
  return ip && intern ? { "x-bk-klient-ip": ip, "x-bk-intern": intern } : {}
}
