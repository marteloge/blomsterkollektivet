import { NESTE_ETTER_GOOGLE, taImot, trygg } from "@lib/bk/innlogging"
import { sdk } from "@lib/config"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { NextRequest } from "next/server"

// GET /logg-inn/google
// Hit sender Google kunden tilbake. Medusa kontrollerer svaret fra Google og gir et bevis på hvem hun er.
// Første gang lages kundekontoen med navnet og e-postadressen fra Google.
// Prøvd lokalt 2026-12-28, både at en ny kunde blir laget, og at adressen har en konto fra før.

type Bevis = { user_metadata?: { email?: string; given_name?: string; family_name?: string } }

async function fullfor(svar: URLSearchParams): Promise<"inne" | "google" | "finnes"> {
  let token: Awaited<ReturnType<typeof sdk.auth.callback>>
  try {
    token = await sdk.auth.callback("customer", "google", Object.fromEntries(svar))
  } catch {
    return "google"
  }
  if (typeof token !== "string") {
    return "google"
  }
  // Beviset er signert av Medusa og kommer rett derfra. Her leses bare innholdet.
  const { user_metadata: google = {} }: Bevis = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString())
  if (!google.email) {
    return "google"
  }
  try {
    await taImot(token, {
      email: google.email.toLowerCase(),
      first_name: google.given_name,
      last_name: google.family_name,
    })
  } catch {
    // Adressen har en konto med passord fra før. De to slås ikke sammen av seg selv: da kunne den som først
    // registrerte adressen med passord, kommet inn på kontoen til den som eier adressen hos Google.
    return "finnes"
  }
  return "inne"
}

export async function GET(req: NextRequest) {
  const kaker = await cookies()
  const neste = trygg(kaker.get(NESTE_ETTER_GOOGLE)?.value)
  kaker.delete(NESTE_ETTER_GOOGLE)
  const utfall = await fullfor(req.nextUrl.searchParams)
  redirect(utfall === "inne" ? neste : `/logg-inn?melding=${utfall}`)
}
