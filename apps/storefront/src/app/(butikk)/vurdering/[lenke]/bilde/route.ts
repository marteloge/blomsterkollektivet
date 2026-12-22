import { sdk } from "@lib/config"
import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"
import { NextRequest, NextResponse } from "next/server"

// POST /vurdering/<lenke>/bilde: et bilde til vurderingen. Server actions tar høyst 1 MB, så bildet går hit og videre
// til Medusa som base64, med lenken som tilgang. Medusa sjekker lenken, typen og innholdet.
const TYPER = ["image/jpeg", "image/png", "image/webp"]
const MAKS = 8 * 1024 * 1024

const feil = (melding: string, status: number) => NextResponse.json({ feil: melding }, { status })

export async function POST(req: NextRequest, props: { params: Promise<{ lenke: string }> }) {
  const [{ lenke }, t, sprak] = await Promise.all([props.params, getTranslations("vurdering.bilder"), getLocale()])
  let fil: FormDataEntryValue | null
  try {
    fil = (await req.formData()).get("fil")
  } catch {
    return feil(t("mislyktes"), 400)
  }
  if (!(fil instanceof File) || !TYPER.includes(fil.type)) {
    return feil(t("feilType"), 400)
  }
  if (fil.size > MAKS) {
    return feil(t("forStort"), 400)
  }
  try {
    const { url } = await sdk.client.fetch<{ url: string }>(`/store/vurdering/${encodeURIComponent(lenke)}/bilder`, {
      method: "POST",
      body: { filnavn: fil.name, type: fil.type, innhold: Buffer.from(await fil.arrayBuffer()).toString("base64") },
      headers: { "x-medusa-locale": MEDUSA_LOCALE[sprak as Sprak] },
      cache: "no-store",
    })
    return NextResponse.json({ url })
  } catch (f) {
    if (f instanceof FetchError && f.status && f.status < 500) {
      return feil(f.message || t("mislyktes"), f.status)
    }
    throw f
  }
}
