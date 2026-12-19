import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { NextRequest, NextResponse } from "next/server"

// POST /bonde/bilde: toppbildet bonden laster opp i oppsettet. Server actions tar høyst 1 MB, så bildet går hit og
// videre til Medusa som base64, med kundens innlogging.
const TYPER = ["image/jpeg", "image/png", "image/webp"]
const MAKS = 8 * 1024 * 1024

const feil = (melding: string, status: number) => NextResponse.json({ feil: melding }, { status })

export async function POST(req: NextRequest) {
  const auth = await getAuthHeaders()
  if (!("authorization" in auth)) {
    return feil("Du er ikke logget inn lenger. Logg inn og prøv igjen.", 401)
  }
  let fil: FormDataEntryValue | null
  try {
    fil = (await req.formData()).get("fil")
  } catch {
    return feil("Fant ikke noe bilde i opplastingen.", 400)
  }
  if (!(fil instanceof File)) {
    return feil("Fant ikke noe bilde i opplastingen.", 400)
  }
  if (!TYPER.includes(fil.type)) {
    return feil("Bildet må være jpeg, png eller webp.", 400)
  }
  if (fil.size > MAKS) {
    return feil("Bildet kan være høyst 8 MB.", 400)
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
      return feil(f.status === 401 ? "Du er ikke logget inn lenger. Logg inn og prøv igjen." : f.message, f.status)
    }
    throw f
  }
}
