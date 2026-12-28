import "server-only"
import { sdk } from "@lib/config"
import { setAuthToken } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { finnSprak } from "@i18n/request"
import { cookies } from "next/headers"
import { brettkake, erBrettkake, settBrettkake } from "./brettkake"
import { tryggSti } from "./trygg-sti"

// Det som skjer når noen har bevist hvem de er, med passord, hos Google eller med en lenke på e-post. Bare på serveren.

// Bare adresser i butikken (trygg-sti.ts). Ellers kunne en lenke sendt kunden videre til et annet nettsted.
export const trygg = (neste: string | undefined) => tryggSti(neste, "/konto")

// Husker hvor kunden skulle, mens hun er hos Google eller venter på lenken i e-posten. Kaken heter det samme som før.
export const NESTE_ETTER_INNLOGGING = "_bk_neste"
// Så lenge kaken over lever, og like lenge som lenken i e-posten virker.
export const KAKE_LEVETID = 15 * 60
// Nøkkelen fra lenken i e-posten og adressen lenken ble sendt til, til hun trykker på knappen. Nøkkelen skal ikke stå
// i adressefeltet, der PostHog og loggene ser den. Bare sidene under /logg-inn får kaken.
export const LENKEKAKE = "_bk_lenke"
// Adressen kommer fra lenken og er ikke kontrollert. Den vises bare som tekst, og blir aldri lengre enn en e-postadresse kan være.
const LENGSTE_EPOST = 254

export type Lenke = { nokkel: string; epost?: string }

export const skrivLenkekake = (nokkel: string, epost: string | null): string =>
  JSON.stringify({ nokkel, epost: epost?.trim().slice(0, LENGSTE_EPOST) || undefined })

// Kaken kan være skrevet av noen annen enn oss, så alt som ikke har formen over, regnes som ingen lenke.
export function lesLenkekake(verdi: string | undefined): Lenke | null {
  try {
    const { nokkel, epost } = JSON.parse(verdi ?? "") as Partial<Record<keyof Lenke, unknown>>
    if (typeof nokkel !== "string" || !nokkel) {
      return null
    }
    return { nokkel, epost: typeof epost === "string" && epost ? epost.slice(0, LENGSTE_EPOST) : undefined }
  } catch {
    return null
  }
}

type Bevis = { user_metadata?: { email?: string; given_name?: string; family_name?: string } }

// Hvem beviset gjelder, slik Google eller lenken oppga det. Beviset er signert av Medusa og kommer rett derfra,
// så her leses bare innholdet.
export const lesBevis = (token: string): NonNullable<Bevis["user_metadata"]> =>
  (JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()) as Bevis).user_metadata ?? {}

type Nykunde = { email: string; first_name?: string; last_name?: string }

// Tar imot et bevis fra Medusa og logger kunden inn i butikken.
// En innlogging kan finnes uten kundekonto: rett etter registrering, første gang med Google eller lenke, eller når
// administrator logger inn i butikken. Da lages kontoen, og beviset fornyes så det gjelder kunden.
// Har adressen en konto fra før, kobler Medusa Google eller lenken til den (/store/konto/koble). Bare identiteter
// med bevist adresse kobles, aldri passord. Medusa avgjør det, og svarer koblet: false ellers.
export async function taImot(token: string, kunde: Nykunde) {
  const auth = { authorization: `Bearer ${token}` }
  const finnes = await sdk.store.customer
    .retrieve({}, auth)
    .then(() => true)
    .catch(() => false)
  if (!finnes) {
    // Språket hun bruker nå, blir språket i e-postene fra oss (metadata.sprak). /sprak oppdaterer det når hun bytter.
    try {
      await sdk.store.customer.create({ ...kunde, metadata: { sprak: await finnSprak() } }, {}, auth)
    } catch (feil) {
      // Feiler koblingen også, er det den første feilen som forklarer hva som gikk galt.
      const { koblet } = await sdk.client
        .fetch<{ koblet: boolean }>("/store/konto/koble", { method: "POST", headers: auth, cache: "no-store" })
        .catch(() => ({ koblet: false }))
      if (!koblet) {
        throw feil
      }
    }
    token = (await sdk.client.fetch<{ token: string }>("/auth/token/refresh", { method: "POST", headers: auth })).token
  }
  await setAuthToken(token)
  await hentBrettene(token)
}

// Brettet følger kunden. Det hun la på før hun logget inn, blir hennes. Og har hun et brett fra en annen enhet,
// henter vi det fram her, så sant hun ikke alt har et brett i det droppet på denne enheten.
async function hentBrettene(token: string) {
  const auth = { authorization: `Bearer ${token}` }
  const kaker = await cookies()
  for (const kake of kaker.getAll().filter((k) => erBrettkake(k.name))) {
    try {
      await sdk.store.cart.transferCart(kake.value, {}, auth)
    } catch (feil) {
      // Brettet er kjøpt eller finnes ikke lenger. Da er det ingenting å ta med.
      if (!(feil instanceof FetchError && feil.status && feil.status < 500)) {
        throw feil
      }
    }
  }
  const { brett } = await sdk.client.fetch<{ brett: { dropp: string; id: string }[] }>("/store/customers/me/brett", {
    headers: auth,
    cache: "no-store",
  })
  for (const b of brett) {
    if (!kaker.has(brettkake(b.dropp))) {
      settBrettkake(kaker, b.dropp, b.id)
    }
  }
}
