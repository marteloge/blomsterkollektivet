import { lesBevis, NESTE_ETTER_INNLOGGING, taImot, trygg } from "@lib/bk/innlogging"
import { sdk } from "@lib/config"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { NextRequest } from "next/server"

// GET /logg-inn/google
// Hit sender Google kunden tilbake. Medusa kontrollerer svaret fra Google og gir et bevis på hvem hun er.
// Første gang lages kundekontoen med navnet og e-postadressen fra Google. Har adressen en konto fra før,
// kobles Google til den (taImot).

async function fullfor(svar: URLSearchParams): Promise<boolean> {
  let token: Awaited<ReturnType<typeof sdk.auth.callback>>
  try {
    token = await sdk.auth.callback("customer", "google", Object.fromEntries(svar))
  } catch {
    return false
  }
  if (typeof token !== "string") {
    return false
  }
  const google = lesBevis(token)
  if (!google.email) {
    return false
  }
  try {
    await taImot(token, {
      email: google.email.toLowerCase(),
      first_name: google.given_name,
      last_name: google.family_name,
    })
  } catch {
    return false
  }
  return true
}

export async function GET(req: NextRequest) {
  const kaker = await cookies()
  const neste = trygg(kaker.get(NESTE_ETTER_INNLOGGING)?.value)
  kaker.delete(NESTE_ETTER_INNLOGGING)
  redirect((await fullfor(req.nextUrl.searchParams)) ? neste : "/logg-inn?melding=google")
}
