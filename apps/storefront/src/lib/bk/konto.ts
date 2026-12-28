"use server"

import { MEDUSA_LOCALE, Sprak } from "@i18n/sprak"
import { sdk } from "@lib/config"
import { getAuthHeaders, removeAuthToken } from "@lib/data/cookies"
import { FetchError } from "@medusajs/js-sdk"
import { getLocale, getTranslations } from "next-intl/server"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { erBestillingskake, erBrettkake } from "./brettkake"
import { KAKE_LEVETID, LENKEKAKE, lesBevis, lesLenkekake, NESTE_ETTER_INNLOGGING, taImot, trygg } from "./innlogging"
import { klientIpHode } from "./klient-ip"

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
// E-postene fra Medusa kommer på språket butikken viser.
const sprakhode = async () => ({ "x-medusa-locale": MEDUSA_LOCALE[(await getLocale()) as Sprak] })

// Logger inn med e-post og passord. Gir nøkkelen til en feilmelding (konto.feil), eller null når hun er inne.
// «finnes»: passordet stemte, men adressen har en kundekonto som ikke er koblet til passordet (laget med Google
// eller lenke). Passord kobles aldri til en konto som finnes (taImot), så da kommer hun ikke inn med passordet.
async function loggInnMedPassord(
  epost: string,
  passord: string,
  navn?: { first_name: string; last_name: string }
): Promise<"innlogging" | "steg" | "finnes" | null> {
  let svar: Awaited<ReturnType<typeof sdk.auth.login>>
  try {
    svar = await sdk.auth.login("customer", "emailpass", { email: epost, password: passord })
  } catch (feil) {
    if (avvist(feil)) {
      return "innlogging"
    }
    throw feil
  }
  if (typeof svar !== "string") {
    return "steg"
  }
  try {
    await taImot(svar, { email: epost, ...navn })
  } catch (feil) {
    if (avvist(feil)) {
      return "finnes"
    }
    throw feil
  }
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
    // Hun skal ikke få vite at adressen har en konto når passordet ikke gir tilgang til den.
    return { feil: (await feiltekst())(feil === "finnes" ? "innlogging" : feil) }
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
  return feil ? (await feiltekst())(finnes || feil === "finnes" ? "finnes" : feil) : null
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

// Husker hvor kunden skulle, til hun kommer tilbake fra Google eller fra lenken i e-posten.
async function huskNeste(skjema: FormData) {
  ;(await cookies()).set(NESTE_ETTER_INNLOGGING, trygg(tekst(skjema, "neste")), {
    maxAge: KAKE_LEVETID,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  })
}

// Sender kunden til Google. Hun kommer tilbake til /logg-inn/google.
export async function loggInnMedGoogle(skjema: FormData): Promise<Skjemasvar> {
  const svar = await sdk.auth.login("customer", "google", {})
  if (typeof svar !== "object" || !("location" in svar)) {
    return { feil: (await feiltekst())("google") }
  }
  await huskNeste(skjema)
  redirect(svar.location)
}

// Ber Medusa sende en lenke som logger inn uten passord. Svaret er det samme enten adressen har konto eller ikke:
// har den ingen, lages kontoen når lenken brukes. Lenken kommer til /logg-inn/lenke/<nøkkel>.
export async function sendInnloggingslenke(skjema: FormData): Promise<Skjemasvar> {
  const epost = tekst(skjema, "epost").toLowerCase()
  if (!/^\S+@\S+\.\S+$/.test(epost)) {
    return { feil: (await feiltekst())("epost") }
  }
  try {
    await sdk.client.fetch("/store/konto/lenke", {
      method: "POST",
      body: { epost },
      // Medusa teller lenkene per besøkende (klient-ip.ts), og skriver e-posten på språket hun leser.
      headers: { ...(await sprakhode()), ...(await klientIpHode()) },
      cache: "no-store",
    })
  } catch (feil) {
    if (avvist(feil)) {
      return { feil: (await feiltekst())(feil.status === 429 ? "forMange" : "epost") }
    }
    throw feil
  }
  await huskNeste(skjema)
  return { ok: (await getTranslations("konto.ok"))("innloggingslenke", { epost }) }
}

// Knappen på /logg-inn/lenke. Nøkkelen fra e-posten ligger i en kake (se lenke/[nokkel]/route.ts), og brukes én gang.
// Går det ikke, sendes hun tilbake til siden, som da sier at lenken ikke virker lenger.
// Siden viste adressen fra lenken. Gjelder beviset en annen adresse, logges hun ikke inn: da trykket hun på knappen
// i tro på at det var den viste kontoen.
export async function loggInnMedLenke() {
  const kaker = await cookies()
  const lenke = lesLenkekake(kaker.get(LENKEKAKE)?.value)
  kaker.delete({ name: LENKEKAKE, path: "/logg-inn" })
  if (!lenke) {
    redirect("/logg-inn/lenke")
  }
  let token: Awaited<ReturnType<typeof sdk.auth.login>>
  try {
    token = await sdk.auth.login("customer", "lenke", { token: lenke.nokkel })
  } catch (feil) {
    if (avvist(feil)) {
      redirect("/logg-inn/lenke")
    }
    throw feil
  }
  const epost = typeof token === "string" ? lesBevis(token).email : undefined
  if (typeof token !== "string" || !epost || (lenke.epost && lenke.epost.toLowerCase() !== epost.toLowerCase())) {
    redirect("/logg-inn/lenke")
  }
  await taImot(token, { email: epost.toLowerCase() })
  const neste = trygg(kaker.get(NESTE_ETTER_INNLOGGING)?.value)
  kaker.delete(NESTE_ETTER_INNLOGGING)
  redirect(neste)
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
