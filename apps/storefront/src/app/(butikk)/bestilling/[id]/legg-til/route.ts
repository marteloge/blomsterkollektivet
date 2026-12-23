import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { brettkake, settBestillingskake, settBrettkake } from "@lib/bk/brettkake"
import type { Kvittering } from "@lib/bk/kasse-typer"
import { droppadresse, kasseadresse } from "@lib/bk/nettsted"
import type { Brett } from "@lib/bk/typer"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale } from "next-intl/server"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import type { NextRequest } from "next/server"

// LEGG TIL PÅ BESTILLINGEN (/bestilling/<id>/legg-til?nokkel=). Lenken står i kvitteringen og i e-postene til dem som
// har bestilt i et dropp som fortsatt er åpent. Brettet kunden har i droppet, blir et tillegg til bestillingen, eller
// hun får et nytt brett til det. Så sendes hun til droppet, der hun velger plugger som før, uten ny frakt.
// Reglene og tilgangen holdes av Medusa (apps/backend/src/workflows/kasse/tillegg.ts): kontoen som bestilte, eller
// nøkkelen fra e-posten. ?til=kasse sender henne rett til kassen, når brettet alt har noe på seg.
// ?kode= er rabattkoden fra e-posten om sluttsalget (apps/backend/src/lib/epost/sluttsalg.ts): den legges på brettet
// her. Gjelder den ikke, sendes den videre til droppet, som sier hvorfor (dropp/rabattkode.tsx).

const ID = /^[A-Za-z0-9_]+$/

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const nokkel = req.nextUrl.searchParams.get("nokkel") ?? undefined
  const tilKassen = req.nextUrl.searchParams.get("til") === "kasse"
  const kode = req.nextUrl.searchParams.get("kode")?.slice(0, 40) || null
  const kvittering = `/bestilling/${encodeURIComponent(id)}${nokkel ? `?nokkel=${encodeURIComponent(nokkel)}` : ""}`
  if (!ID.test(id)) {
    redirect("/")
  }
  const hoder = { ...(await getAuthHeaders()), "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] }
  const kaker = await cookies()
  let mal: string
  try {
    // Bestillingen sier hvilket dropp det gjelder, og dermed hvilket brett nettleseren har fra før.
    const { bestilling } = await sdk.client.fetch<{ bestilling: Kvittering }>(`/store/bestilling/${encodeURIComponent(id)}`, {
      query: nokkel ? { nokkel } : undefined,
      headers: hoder,
      cache: "no-store",
    })
    const dropp = bestilling.dropp.handle
    const { brett } = await sdk.client.fetch<{ brett: Brett }>(`/store/bestilling/${encodeURIComponent(id)}/tillegg`, {
      method: "POST",
      headers: hoder,
      body: { nokkel, brett_id: kaker.get(brettkake(dropp))?.value },
      cache: "no-store",
    })
    settBrettkake(kaker, dropp, brett.id)
    let kodeLagtPa = !kode
    if (kode) {
      try {
        await sdk.client.fetch(`/store/brett/${encodeURIComponent(brett.id)}/rabattkode`, {
          method: "POST",
          headers: hoder,
          body: { kode },
          cache: "no-store",
        })
        kodeLagtPa = true
      } catch (feil) {
        if (!(feil instanceof FetchError) || !feil.status || feil.status >= 500) {
          throw feil
        }
      }
    }
    if (nokkel) {
      settBestillingskake(kaker, dropp, id, nokkel)
    }
    // Droppet ligger under bonden. Uten henne sender snarveien videre til riktig adresse.
    const bonde = bestilling.selger?.handle
    mal =
      tilKassen && brett.linjer.length && bonde
        ? kasseadresse(bonde, dropp)
        : `${droppadresse(bonde, dropp)}?tillegg=${brett.tillegg?.nummer ?? ""}${kode && !kodeLagtPa ? `&kode=${encodeURIComponent(kode)}` : ""}`
  } catch (feil) {
    if (!(feil instanceof FetchError) || !feil.status || feil.status >= 500) {
      throw feil
    }
    // Bestillingen hører til en konto: logg inn, og kom tilbake hit. Ellers er den pakket, droppet er stengt, eller
    // lenken er feil. Kvitteringen sier hva som gjelder, eller at den ikke finnes.
    mal = feil.status === 401 ? `/logg-inn?neste=${encodeURIComponent(`${req.nextUrl.pathname}${req.nextUrl.search}`)}` : kvittering
  }
  redirect(mal)
}
