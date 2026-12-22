import "server-only"
import { sdk } from "@lib/config"
import { setAuthToken } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { finnSprak } from "@i18n/request"
import { cookies } from "next/headers"
import { brettkake, erBrettkake, settBrettkake } from "./brettkake"
import { tryggSti } from "./trygg-sti"

// Det som skjer når noen har bevist hvem de er, med passord eller hos Google. Bare på serveren.

// Bare adresser i butikken (trygg-sti.ts). Ellers kunne en lenke sendt kunden videre til et annet nettsted.
export const trygg = (neste: string | undefined) => tryggSti(neste, "/konto")

// Husker hvor kunden skulle, mens hun er hos Google.
export const NESTE_ETTER_GOOGLE = "_bk_neste"

type Nykunde = { email: string; first_name?: string; last_name?: string }

// Tar imot et bevis fra Medusa og logger kunden inn i butikken.
// En innlogging kan finnes uten kundekonto: rett etter registrering, første gang med Google, eller når
// administrator logger inn i butikken. Da lages kontoen, og beviset fornyes så det gjelder kunden.
export async function taImot(token: string, kunde: Nykunde) {
  const auth = { authorization: `Bearer ${token}` }
  const finnes = await sdk.store.customer
    .retrieve({}, auth)
    .then(() => true)
    .catch(() => false)
  if (!finnes) {
    // Språket hun bruker nå, blir språket i e-postene fra oss (metadata.sprak). /sprak oppdaterer det når hun bytter.
    await sdk.store.customer.create({ ...kunde, metadata: { sprak: await finnSprak() } }, {}, auth)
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
