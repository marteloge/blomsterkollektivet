"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders, removeAuthToken } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getTranslations } from "next-intl/server"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { erBestillingskake, erBrettkake } from "./brettkake"
import { NESTE_ETTER_GOOGLE, taImot, trygg } from "./innlogging"

// KONTOEN: registrering, innlogging og det kunden gjør med kontoen sin. Alt går til Medusa.
// Beviset på innloggingen ligger i en informasjonskapsel nettleseren ikke kan lese (@lib/data/cookies).

export type Skjemasvar = { feil: string } | { ok: string }

const tekst = (skjema: FormData, felt: string) => {
  const verdi = skjema.get(felt)
  return typeof verdi === "string" ? verdi.trim() : ""
}
// Passord trimmes ikke: mellomrom kan være en del av det.
const passordI = (skjema: FormData) => {
  const verdi = skjema.get("passord")
  return typeof verdi === "string" ? verdi : ""
}
const feiltekst = () => getTranslations("konto.feil")
const avvist = (feil: unknown): feil is FetchError => feil instanceof FetchError && !!feil.status && feil.status < 500

// Logger inn med e-post og passord. Gir en feilmelding til kunden, eller null når hun er inne.
async function loggInnMedPassord(epost: string, passord: string, navn?: { first_name: string; last_name: string }) {
  let svar: Awaited<ReturnType<typeof sdk.auth.login>>
  try {
    svar = await sdk.auth.login("customer", "emailpass", { email: epost, password: passord })
  } catch (feil) {
    if (avvist(feil)) {
      return (await feiltekst())("innlogging")
    }
    throw feil
  }
  if (typeof svar !== "string") {
    return (await feiltekst())("steg")
  }
  await taImot(svar, { email: epost, ...navn })
  return null
}

export async function loggInn(skjema: FormData): Promise<Skjemasvar> {
  const epost = tekst(skjema, "epost").toLowerCase()
  const passord = passordI(skjema)
  if (!epost || !passord) {
    return { feil: (await feiltekst())("epostOgPassord") }
  }
  const feil = await loggInnMedPassord(epost, passord)
  if (feil) {
    return { feil }
  }
  redirect(trygg(tekst(skjema, "neste")))
}

export type Nykonto = { fornavn: string; etternavn: string; epost: string; passord: string }

// Lager kontoen og logger inn. Gir en feilmelding til kunden, eller null når hun er inne.
// Feltene kommer rett fra nettleseren, så de leses som tekst uansett hva som er sendt.
export async function opprettKonto(felt: Nykonto): Promise<string | null> {
  const les = (verdi: unknown) => (typeof verdi === "string" ? verdi.trim() : "")
  const navn = { first_name: les(felt?.fornavn), last_name: les(felt?.etternavn) }
  const epost = les(felt?.epost).toLowerCase()
  // Passord trimmes ikke: mellomrom kan være en del av det.
  const passord = typeof felt?.passord === "string" ? felt.passord : ""
  if (!navn.first_name || !navn.last_name) {
    return (await feiltekst())("navn")
  }
  if (!/^\S+@\S+\.\S+$/.test(epost)) {
    return (await feiltekst())("epost")
  }
  if (passord.length < 8) {
    return (await feiltekst())("passord")
  }

  let finnes = false
  try {
    await sdk.auth.register("customer", "emailpass", { email: epost, password: passord })
  } catch (feil) {
    // Adressen har en innlogging fra før, for eksempel som administrator. Med riktig passord får den også en kundekonto.
    if (!(avvist(feil) && feil.message === "Identity with email already exists")) {
      throw feil
    }
    finnes = true
  }
  const feil = await loggInnMedPassord(epost, passord, navn)
  return feil ? (finnes ? (await feiltekst())("finnes") : feil) : null
}

export async function lagKonto(skjema: FormData): Promise<Skjemasvar> {
  const feil = await opprettKonto({
    fornavn: tekst(skjema, "fornavn"),
    etternavn: tekst(skjema, "etternavn"),
    epost: tekst(skjema, "epost"),
    passord: passordI(skjema),
  })
  if (feil) {
    return { feil }
  }
  redirect(trygg(tekst(skjema, "neste")))
}

// Sender kunden til Google. Hun kommer tilbake til /logg-inn/google.
export async function loggInnMedGoogle(skjema: FormData): Promise<Skjemasvar> {
  const svar = await sdk.auth.login("customer", "google", {})
  if (typeof svar !== "object" || !("location" in svar)) {
    return { feil: (await feiltekst())("google") }
  }
  ;(await cookies()).set(NESTE_ETTER_GOOGLE, trygg(tekst(skjema, "neste")), {
    maxAge: 600,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  })
  redirect(svar.location)
}

// Brettene blir stående i Medusa, men denne nettleseren glemmer dem, så nestemann på samme maskin ikke ser dem.
export async function loggUt() {
  await removeAuthToken()
  const kaker = await cookies()
  for (const kake of kaker.getAll()) {
    if (erBrettkake(kake.name) || erBestillingskake(kake.name)) {
      kaker.delete(kake.name)
    }
  }
  redirect("/")
}

// Svaret er det samme enten adressen har en konto eller ikke, så ingen kan bruke skjemaet til å finne ut hvem som har konto.
export async function glemtPassord(skjema: FormData): Promise<Skjemasvar> {
  const epost = tekst(skjema, "epost").toLowerCase()
  if (!/^\S+@\S+\.\S+$/.test(epost)) {
    return { feil: (await feiltekst())("epost") }
  }
  await sdk.auth.resetPassword("customer", "emailpass", { identifier: epost })
  return { ok: (await getTranslations("konto.ok"))("lenkeSendt") }
}

export async function settNyttPassord(skjema: FormData): Promise<Skjemasvar> {
  const passord = passordI(skjema)
  if (passord.length < 8) {
    return { feil: (await feiltekst())("passord") }
  }
  try {
    await sdk.auth.updateProvider(
      "customer",
      "emailpass",
      { email: tekst(skjema, "epost"), password: passord },
      tekst(skjema, "token")
    )
  } catch (feil) {
    if (avvist(feil)) {
      return { feil: (await feiltekst())("lenke") }
    }
    throw feil
  }
  redirect("/logg-inn?melding=passord")
}

export async function lagreNavn(skjema: FormData): Promise<Skjemasvar> {
  const navn = { first_name: tekst(skjema, "fornavn"), last_name: tekst(skjema, "etternavn") }
  if (!navn.first_name || !navn.last_name) {
    return { feil: (await feiltekst())("navn") }
  }
  try {
    await sdk.store.customer.update(navn, {}, await getAuthHeaders())
  } catch (feil) {
    if (avvist(feil)) {
      return { feil: (await feiltekst())("utlogget") }
    }
    throw feil
  }
  return { ok: (await getTranslations("konto.ok"))("lagret") }
}

// Søknaden om å bli bonde. Reglene holdes av Medusa, og meldingene derfra er skrevet for den som søker.
export async function sokOmBonde(skjema: FormData): Promise<Skjemasvar> {
  const soknad = {
    merke: tekst(skjema, "merke"),
    navn: tekst(skjema, "navn"),
    sted: tekst(skjema, "sted"),
    omtale: tekst(skjema, "omtale") || undefined,
    instagram: tekst(skjema, "instagram") || undefined,
  }
  if (soknad.merke.length < 2 || !soknad.navn || !soknad.sted) {
    return { feil: (await feiltekst())("soknad") }
  }
  // Medusa rydder «@navn» og adressen til profilen til bare navnet. Sjekken her er grov, og gjør at hun får
  // meldingen på sitt eget språk i stedet for Medusas egen når det hun skrev, ikke kan være noen av delene.
  if (soknad.instagram && !/^@*[a-z0-9._]{1,30}$/i.test(soknad.instagram) && !/instagram\.com\/[^/?#]+/i.test(soknad.instagram)) {
    return { feil: (await feiltekst())("instagram") }
  }
  try {
    await sdk.client.fetch("/store/bonde/soknad", {
      method: "POST",
      body: soknad,
      headers: await getAuthHeaders(),
      cache: "no-store",
    })
  } catch (feil) {
    if (avvist(feil)) {
      return { feil: feil.status === 401 ? (await feiltekst())("utlogget") : feil.message }
    }
    throw feil
  }
  redirect("/konto/bli-bonde")
}
