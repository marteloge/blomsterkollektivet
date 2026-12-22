"use server"

import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import type { HttpTypes } from "@medusajs/types"
import { getLocale, getTranslations } from "next-intl/server"
import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { tilValgt, velgBetalingsmate, type ValgtBetaling } from "./betaling"
import { brettkake, lesBestillingskake, settBestillingskake } from "./brettkake"
import { droppadresse, kasseadresse } from "./nettsted"
import type { Kasse, Kassesvar, Kvittering } from "./kasse-typer"

// KASSEN: brettet i ett dropp blir en bestilling hos bonden (docs/kasse.md). Medusa holder reglene og regner summen.
// Her sendes bare det kunden skrev, og svaret vises. Trinnene:
//   1. lagreLevering: navn, adresse og e-post lagres på brettet, og droppets frakt legges på.
//   2. bestill: kunden har sett summen og krysset av for vilkårene. Betalingen startes hos leverandøren regionen har,
//      og brettet blir en ordre. Kunden sendes til kvitteringen (/bestilling/<id>?nokkel=).
// Et brett som er et tillegg til en bestilling kunden alt har i droppet, hopper over trinn 1: adressen er bestillingens,
// og det er ingen ny frakt (apps/backend/src/lib/tillegg.ts).

const HANDLE = /^[a-z0-9]+(-[a-z0-9]+)*$/
const ID = /^[A-Za-z0-9_]+$/

const hoder = async () => ({
  ...(await getAuthHeaders()),
  "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak],
})

const brettId = async (dropp: string) => (HANDLE.test(dropp) ? (await cookies()).get(brettkake(dropp))?.value : undefined)

// Meldingen fra Medusa når det er noe kunden kan rette (en regel i droppet, et felt). Ellers kastes feilen videre.
const kundefeil = (feil: unknown) => (feil instanceof FetchError && feil.status && feil.status < 500 ? feil.message : null)

// Kassen for brettet kunden har i droppet. Null når hun ikke har noe brett der, eller brettet er kjøpt.
export async function hentKasse(dropp: string): Promise<Kasse | null> {
  const id = await brettId(dropp)
  if (!id) {
    return null
  }
  try {
    return (
      await sdk.client.fetch<{ kasse: Kasse }>(`/store/brett/${encodeURIComponent(id)}/kasse`, {
        headers: await hoder(),
        cache: "no-store",
      })
    ).kasse
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}

// Betalingsmåten kassen bruker: den første regionen har som kan brukes her (src/lib/bk/betaling). Null når ingen kan.
const betalingsmate = async (region_id: string) =>
  velgBetalingsmate(
    (
      await sdk.client.fetch<HttpTypes.StorePaymentProviderListResponse>("/store/payment-providers", {
        query: { region_id },
        cache: "no-store",
      })
    ).payment_providers.map((p) => p.id)
  )

export async function hentBetalingsmate(region_id: string): Promise<ValgtBetaling | null> {
  const mate = await betalingsmate(region_id)
  return mate && tilValgt(mate)
}

const tekst = (skjema: FormData, navn: string) => {
  const verdi = skjema.get(navn)
  return typeof verdi === "string" ? verdi.trim() : ""
}

// Trinn 1. Lagrer adressen og legger på frakten. Etterpå tegnes kassen på nytt med summen fra Medusa.
export async function lagreLevering(dropp: string, skjema: FormData): Promise<Kassesvar> {
  const t = await getTranslations("kasse")
  const id = await brettId(dropp)
  if (!id) {
    return { feil: t("feil.ingenBrett") }
  }
  let selger: string | undefined
  try {
    const { kasse } = await sdk.client.fetch<{ kasse: Kasse }>(`/store/brett/${encodeURIComponent(id)}/kasse`, {
      method: "POST",
      headers: await hoder(),
      body: {
        epost: tekst(skjema, "epost") || undefined,
        fornavn: tekst(skjema, "fornavn"),
        etternavn: tekst(skjema, "etternavn"),
        adresse: tekst(skjema, "adresse"),
        postnummer: tekst(skjema, "postnummer"),
        poststed: tekst(skjema, "poststed"),
        telefon: tekst(skjema, "telefon") || undefined,
        melding: tekst(skjema, "melding") || undefined,
        uten_varsel: skjema.get("uten_varsel") === "on",
      },
      cache: "no-store",
    })
    selger = kasse.selger?.handle
  } catch (feil) {
    const melding = kundefeil(feil)
    if (melding) {
      return { feil: melding }
    }
    throw feil
  }
  // Kassen ligger under bonden (docs/sidekart.md). Uten selger går snarveien via droppet.
  redirect(selger ? kasseadresse(selger, dropp) : droppadresse(null, dropp))
}

// Fullfører brettet og sender kunden til kvitteringen. Medusa gir den samme ordren tilbake om det skjer to ganger.
async function fullfor(dropp: string, id: string): Promise<never> {
  const { ordre } = await sdk.client.fetch<{ ordre: { id: string; nokkel: string | null } }>(
    `/store/brett/${encodeURIComponent(id)}/fullfor`,
    { method: "POST", headers: await hoder(), body: { vilkar: true }, cache: "no-store" }
  )
  const kaker = await cookies()
  kaker.delete(brettkake(dropp))
  // Nettleseren husker bestillingen, så det hun legger på brettet senere, blir et tillegg til den.
  if (ordre.nokkel) {
    settBestillingskake(kaker, dropp, ordre.id, ordre.nokkel)
  }
  redirect(`/bestilling/${ordre.id}${ordre.nokkel ? `?nokkel=${encodeURIComponent(ordre.nokkel)}` : ""}`)
}

// Trinn 2. Kunden har krysset av for vilkårene og trykket «Bestill».
export async function bestill(dropp: string, skjema: FormData): Promise<Kassesvar> {
  const t = await getTranslations("kasse")
  const id = await brettId(dropp)
  if (!id) {
    return { feil: t("feil.ingenBrett") }
  }
  if (skjema.get("vilkar") !== "ja") {
    return { feil: t("feil.vilkar") }
  }
  try {
    const kasse = await hentKasse(dropp)
    // Brettet er alt kjøpt, for eksempel av et trykk til i en annen fane. Da gir Medusa tilbake den samme ordren.
    if (!kasse) {
      return await fullfor(dropp, id)
    }
    if (!kasse.klar) {
      return { feil: t("feil.ikkeKlar") }
    }
    const mate = await betalingsmate(kasse.region_id)
    if (!mate) {
      return { feil: t("betaling.ingen") }
    }
    // Et tillegg får fraktmåten sin, til 0 kr, før betalingen startes. Summen er den samme som kunden har sett.
    if (kasse.tillegg) {
      await sdk.client.fetch(`/store/brett/${encodeURIComponent(id)}/tillegg`, {
        method: "POST",
        headers: await hoder(),
        cache: "no-store",
      })
    }
    // Betalingen startes hos leverandøren, med summen Medusa har regnet. Er den startet før hos den samme, brukes den.
    const { payment_collection } = await sdk.client.fetch<HttpTypes.StorePaymentCollectionResponse>(
      "/store/payment-collections",
      { method: "POST", headers: await hoder(), body: { cart_id: id }, cache: "no-store" }
    )
    const okt =
      payment_collection.payment_sessions?.find((s) => s.provider_id === mate.id) ??
      (
        await sdk.client.fetch<HttpTypes.StorePaymentCollectionResponse>(
          `/store/payment-collections/${payment_collection.id}/payment-sessions`,
          { method: "POST", headers: await hoder(), body: { provider_id: mate.id }, cache: "no-store" }
        )
      ).payment_collection.payment_sessions?.find((s) => s.provider_id === mate.id)
    if (!okt) {
      return { feil: t("feil.betaling") }
    }
    const neste = mate.etterOkt(okt)
    if (neste.type === "videre") {
      redirect(neste.url)
    }
    return await fullfor(dropp, id)
  } catch (feil) {
    const melding = kundefeil(feil)
    if (melding) {
      return { feil: melding }
    }
    throw feil
  }
}

// Bestillingen nettleseren husker i droppet, når den fortsatt kan legges til på: droppet er åpent, og den er ikke
// pakket. Droppsiden sier da fra om at det kunden velger, legges til på den, uten ny frakt.
export async function hentApenBestilling(dropp: string): Promise<{ nummer: number } | null> {
  const husket = HANDLE.test(dropp) ? lesBestillingskake(await cookies(), dropp) : null
  const k = husket && (await hentKvittering(husket.id, husket.nokkel))
  return k?.kan_legge_til ? { nummer: Number(k.nummer) } : null
}

// Kunden slår av eller på e-posten om droppet hun har bestilt i, fra kvitteringen. Med nøkkelen fra lenken, eller
// kontoen som bestilte. Etterpå tegnes kvitteringen på nytt.
export async function settDroppvarsel(id: string, nokkel: string | undefined, pa: boolean) {
  if (!ID.test(id)) {
    return
  }
  await sdk.client.fetch(`/store/bestilling/${encodeURIComponent(id)}/varsel`, {
    method: "POST",
    headers: await hoder(),
    body: { nokkel, pa },
    cache: "no-store",
  })
  revalidatePath(nokkel ? `/bestilling/${id}` : `/konto/bestillinger/${id}`)
}

// Kvitteringen. Den innloggede kontoen som bestilte, ser den uten nøkkel. Null når den ikke finnes eller nøkkelen er feil.
export async function hentKvittering(id: string, nokkel: string | undefined): Promise<Kvittering | null> {
  if (!ID.test(id)) {
    return null
  }
  try {
    return (
      await sdk.client.fetch<{ bestilling: Kvittering }>(`/store/bestilling/${encodeURIComponent(id)}`, {
        query: nokkel ? { nokkel } : undefined,
        headers: await hoder(),
        cache: "no-store",
      })
    ).bestilling
  } catch (feil) {
    if (feil instanceof FetchError && feil.status === 404) {
      return null
    }
    throw feil
  }
}
