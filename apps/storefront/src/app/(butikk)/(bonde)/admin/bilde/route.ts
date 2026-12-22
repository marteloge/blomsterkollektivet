import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getTranslations } from "next-intl/server"
import { NextRequest, NextResponse } from "next/server"

// POST /admin/bilde: toppbildet bonden laster opp i oppsettet. Server actions tar høyst 1 MB, så bildet går hit og
// videre til Medusa som base64, med kundens innlogging.
const TYPER = ["image/jpeg", "image/png", "image/webp"]
const MAKS = 8 * 1024 * 1024

const feil = (melding: string, status: number) => NextResponse.json({ feil: melding }, { status })

export async function POST(req: NextRequest) {
  const [auth, t] = await Promise.all([getAuthHeaders(), getTranslations("admin.bilde")])
  if (!("authorization" in auth)) {
    return feil(t("ikkeInnlogget"), 401)
  }
  let fil: FormDataEntryValue | null
  try {
    fil = (await req.formData()).get("fil")
  } catch {
    return feil(t("ingenFil"), 400)
  }
  if (!(fil instanceof File)) {
    return feil(t("ingenFil"), 400)
  }
  if (!TYPER.includes(fil.type)) {
    return feil(t("feilType"), 400)
  }
  if (fil.size > MAKS) {
    return feil(t("forStort"), 400)
  }
  try {
    const { url } = await sdk.client.fetch<{ url: string }>("/store/bonde/bilder", {
      method: "POST",
      body: { filnavn: fil.name, type: fil.type, innhold: Buffer.from(await fil.arrayBuffer()).toString("base64") },
      headers: auth,
      cache: "no-store",
    })
    return NextResponse.json({ url })
  } catch (f) {
    if (f instanceof FetchError && f.status && f.status < 500) {
      return feil(f.status === 401 ? t("ikkeInnlogget") : f.message, f.status)
    }
    throw f
  }
}
