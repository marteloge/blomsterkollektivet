import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { idFraLenke, lenkenStemmer, nyHemmelighet, nyNokkel } from "../../lib/folging"
import { bevistAdresse } from "../../lib/innlogging"
import { feil, tekst, type Sprak } from "../../lib/tekster"
import { FOLGING_MODULE } from "../../modules/folging"
import { BONDEVALG, type Maltype } from "../../modules/folging/models/felles"
import type FolgingService from "../../modules/folging/service"
import type { Mal } from "./skjema"

// Det arbeidsflytene i src/workflows/folging deler: å finne målet, abonnenten og kontoen, og å skrive samtykket.

export const folgingene = (container: MedusaContainer): FolgingService => container.resolve(FOLGING_MODULE)

export type Grunn = { id: string; mal_type: Maltype; mal_id: string | null }

// mottaker.grunn er JSON-en { folginger: Grunn[] } som skrives i lagUtsending og lagVelkomst.
export const grunnerI = (grunn: unknown): Grunn[] =>
  grunn && typeof grunn === "object" && "folginger" in grunn && Array.isArray(grunn.folginger) ? grunn.folginger : []

// Målet hun vil følge, slått opp på adressen. Bare godkjente bønder og sorter kan følges.
export async function finnMal(container: MedusaContainer, mal: Mal) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  if (mal.type === "nyhetsbrev") {
    return { mal_type: "nyhetsbrev" as const, mal_id: null, navn: "Blomsterkollektivet" }
  }
  if (mal.type === "bonde") {
    const { data } = await query.graph({
      entity: "bonde",
      fields: ["id", "merke"],
      filters: { handle: mal.handle, status: "godkjent" },
    })
    if (data[0]) {
      return { mal_type: "bonde" as const, mal_id: data[0].id, navn: data[0].merke }
    }
  } else if (mal.type === "slekt") {
    const { data } = await query.graph({ entity: "planteslekt", fields: ["id", "navn"], filters: { handle: mal.handle } })
    if (data[0]) {
      return { mal_type: "slekt" as const, mal_id: data[0].id, navn: data[0].navn }
    }
  } else {
    const { data } = await query.graph({
      entity: "plantesort",
      fields: ["id", "fullt_navn", "art.slekt.handle"],
      filters: { handle: mal.handle, status: "godkjent" },
    })
    const sort = data.find((s) => s.art?.slekt?.handle === mal.slekt)
    if (sort) {
      return { mal_type: "sort" as const, mal_id: sort.id, navn: sort.fullt_navn }
    }
  }
  throw feil(MedusaError.Types.NOT_FOUND, "feil.folg.fantIkke")
}

// Teksten hun så da hun sa ja, på hennes språk. Lagres i samtykket.
export function samtykketekst(sprak: string, mal_type: string, navn: string, valg: string[]) {
  if (mal_type === "nyhetsbrev") {
    return tekst(sprak, valg.includes("sjelden") ? "samtykke.nyhetsbrevSjelden" : "samtykke.nyhetsbrev")
  }
  if (mal_type !== "bonde") {
    return tekst(sprak, "samtykke.plante", { navn })
  }
  const pa = BONDEVALG.filter((v) => valg.includes(v)).map((v) => tekst(sprak, `samtykke.valg.${v}`))
  return tekst(sprak, "samtykke.bonde", {
    navn,
    valg: pa.length ? pa.join(", ") : tekst(sprak, "samtykke.valg.ingen"),
  })
}

export async function finnAbonnent(tjeneste: FolgingService, epost: string) {
  const [abonnent] = await tjeneste.listAbonnents({ epost: epost.toLowerCase() }, { take: 1 })
  return abonnent ?? null
}

// Ny abonnent. Kommer to påmeldinger med samme adresse samtidig, vinner den første, og den andre bruker den.
export async function lagAbonnent(tjeneste: FolgingService, epost: string, sprak: Sprak) {
  try {
    return { abonnent: await tjeneste.createAbonnents({ epost: epost.toLowerCase(), sprak, hemmelighet: nyHemmelighet() }), ny: true }
  } catch (e) {
    const finnes = await finnAbonnent(tjeneste, epost)
    if (finnes) {
      return { abonnent: finnes, ny: false }
    }
    throw e
  }
}

// Abonnenten lenken til innstillingene gjelder. En lenke med feil signatur, eller laget før hun ba om ny, virker ikke.
export async function abonnentFraLenke(container: MedusaContainer, lenke: string) {
  const [abonnent] = await folgingene(container).listAbonnents({ id: idFraLenke(lenke) }, { take: 1 })
  if (!abonnent || !lenkenStemmer(container, lenke, abonnent)) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.folg.lenke")
  }
  return abonnent
}

// Et samtykke: beviset for et ja eller et nei. Bare nye rader.
export async function lagSamtykke(
  tjeneste: FolgingService,
  rad: { abonnent_id: string; folging_id?: string | null; ja: boolean; tekst: string; kilde: string; grunn?: string | null }
) {
  return tjeneste.createSamtykkes({ folging_id: null, grunn: null, ...rad })
}

// KONTOEN. En abonnent og en kundekonto med samme adresse er samme person (src/links/abonnent-kunde.ts).
export async function lesKunde(container: MedusaContainer, kunde_id: string) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "customer",
    fields: ["id", "email", "has_account", "abonnent.id"],
    filters: { id: kunde_id },
  })
  if (!data[0]?.email) {
    throw new MedusaError(MedusaError.Types.UNAUTHORIZED, "Fant ikke kontoen")
  }
  return data[0] as { id: string; email: string; has_account: boolean; abonnent?: { id: string } | null }
}

// Lenker abonnenten til kontoen, om ingen av dem er lenket fra før. Gir true når lenken ble laget.
export async function kobleKunde(container: MedusaContainer, abonnent_id: string, kunde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data: abonnenter }, { data: kunder }] = await Promise.all([
    query.graph({ entity: "abonnent", fields: ["id", "customer.id"], filters: { id: abonnent_id } }),
    query.graph({ entity: "customer", fields: ["id", "abonnent.id"], filters: { id: kunde_id } }),
  ])
  if (!abonnenter[0] || !kunder[0] || abonnenter[0].customer?.id || kunder[0].abonnent?.id) {
    return false
  }
  await container.resolve(ContainerRegistrationKeys.LINK).create({
    [FOLGING_MODULE]: { abonnent_id },
    [Modules.CUSTOMER]: { customer_id: kunde_id },
  })
  return true
}

export async function fjernKundelenke(container: MedusaContainer, abonnent_id: string, kunde_id: string) {
  await container.resolve(ContainerRegistrationKeys.LINK).dismiss({
    [FOLGING_MODULE]: { abonnent_id },
    [Modules.CUSTOMER]: { customer_id: kunde_id },
  })
}

// Har kontoen bevist adressen sin ved innloggingen? Med Google (auth-google avviser en adresse Google ikke har
// bekreftet, og adressen står i user_metadata) eller med lenke på e-post (adressen er entity_id). Se bevistAdresse i
// src/lib/innlogging.ts. Medusa sjekker ikke adressen ved vanlig registrering med passord.
async function innloggingBeviserAdressen(
  container: MedusaContainer,
  kunde: { id: string; email: string },
  auth_identity_id: string | undefined
) {
  if (!auth_identity_id) {
    return false
  }
  const identitet = await container
    .resolve(Modules.AUTH)
    .retrieveAuthIdentity(auth_identity_id, { relations: ["provider_identities"] })
    .catch(() => null)
  if (!identitet || identitet.app_metadata?.customer_id !== kunde.id) {
    return false
  }
  return (identitet.provider_identities ?? []).some((p) => bevistAdresse(p) === kunde.email.toLowerCase())
}

// Abonnenten til en innlogget kunde. En konto kobles bare til abonnenten med samme adresse når adressen er bevist:
// ved innlogging med Google eller lenke på e-post, eller med lenken i e-posten «Koble varslene til kontoen din»
// (src/workflows/folging/kobling.ts, som lager lenken mellom dem). Ellers kunne hvem som helst lage en konto med en
// annen sin adresse og se og endre varslene hennes. bevist er false når kontoen ikke har bevist adressen. Da er
// abonnent alltid null.
export async function abonnentForKunde(container: MedusaContainer, kunde_id: string, auth_identity_id?: string) {
  const tjeneste = folgingene(container)
  const kunde = await lesKunde(container, kunde_id)
  if (kunde.abonnent?.id) {
    return { kunde, abonnent: await tjeneste.retrieveAbonnent(kunde.abonnent.id), koblet: false, bevist: true }
  }
  if (!(await innloggingBeviserAdressen(container, kunde, auth_identity_id))) {
    return { kunde, abonnent: null, koblet: false, bevist: false }
  }
  const abonnent = await finnAbonnent(tjeneste, kunde.email)
  const koblet = abonnent ? await kobleKunde(container, abonnent.id, kunde.id) : false
  return { kunde, abonnent, koblet, bevist: true }
}

// VELKOMSTEN: en utsending og en mottaker, laget med en gang hun følger fra en ny adresse. Følger hun to ting i
// samme trykk (bonden og nyhetsbrevet), er begge grunner i samme e-post, og avmeldingen i den gjelder begge.
// Kilden er samtykket som ble gitt, så en ny velkomst kan sendes når noen følger igjen uten innlogging.
export async function lagVelkomst(tjeneste: FolgingService, abonnent_id: string, grunner: Grunn[], samtykke_id: string) {
  const utsending = await tjeneste.createUtsendings({
    type: "velkommen",
    kilde_type: "samtykke",
    kilde_id: samtykke_id,
    bonde_id: null,
  })
  const mottaker = await tjeneste.createMottakers({
    utsending_id: utsending.id,
    abonnent_id,
    grunn: { folginger: grunner },
    folging_id: grunner[0].id,
    bonde_id: null,
    status: "venter",
    planlagt_at: new Date(),
    nokkel: nyNokkel(),
  })
  return { utsending_id: utsending.id, mottaker_id: mottaker.id }
}

// ENDRINGENE i innstillingene og etter en avmelding. Hver endring huskes, så arbeidsflyten kan angres om noe feiler
// etterpå. Samtykkene som ble skrevet, slettes da også: de gjaldt noe som ikke skjedde.
type Abonnentfelt = {
  stoppet_at?: Date | null
  pause_til?: Date | null
  takt?: "straks" | "uke"
  sprak?: Sprak
  sperret_at?: Date | null
  sperregrunn?: "finnes_ikke" | "soppel" | "aldri_bedt" | null
  hvem?: "jobb" | "hobby" | null
  hemmelighet?: string
}
type Folgingfelt = { valg?: string[]; avsluttet_at?: Date | null; kilde?: string | null }

export type Endringer = {
  abonnent: (Abonnentfelt & { id: string }) | null
  folginger: (Folgingfelt & { id: string })[]
  nye: string[]
  samtykker: string[]
}

type Abonnentrad = Required<Abonnentfelt> & { id: string }
type Folgingrad = { id: string; valg: unknown; avsluttet_at: Date | null; kilde: string | null }

export function endringslogg(tjeneste: FolgingService) {
  const angre: Endringer = { abonnent: null, folginger: [], nye: [], samtykker: [] }
  return {
    angre,
    async abonnent(forrige: Abonnentrad, endring: Abonnentfelt) {
      if (!angre.abonnent) {
        const { id, stoppet_at, pause_til, takt, sprak, sperret_at, sperregrunn, hvem, hemmelighet } = forrige
        angre.abonnent = { id, stoppet_at, pause_til, takt, sprak, sperret_at, sperregrunn, hvem, hemmelighet }
      }
      return tjeneste.updateAbonnents({ id: forrige.id, ...endring })
    },
    async folging(forrige: Folgingrad, endring: Folgingfelt) {
      angre.folginger.push({
        id: forrige.id,
        valg: forrige.valg as string[],
        avsluttet_at: forrige.avsluttet_at,
        kilde: forrige.kilde,
      })
      return tjeneste.updateFolgings({ id: forrige.id, ...endring })
    },
    async nyFolging(rad: { abonnent_id: string; mal_type: Maltype; mal_id: string | null; valg: string[]; kilde: string }) {
      const ny = await tjeneste.createFolgings(rad)
      angre.nye.push(ny.id)
      return ny
    },
    async samtykke(rad: Parameters<typeof lagSamtykke>[1]) {
      const ny = await lagSamtykke(tjeneste, rad)
      angre.samtykker.push(ny.id)
      return ny
    },
  }
}

export async function angreEndringer(tjeneste: FolgingService, angre: Endringer | null | undefined) {
  if (!angre) {
    return
  }
  if (angre.samtykker.length) {
    await tjeneste.deleteSamtykkes(angre.samtykker)
  }
  if (angre.nye.length) {
    await tjeneste.deleteFolgings(angre.nye)
  }
  // Baklengs, så den eldste verdien blir stående.
  for (const forrige of [...angre.folginger].reverse()) {
    await tjeneste.updateFolgings(forrige)
  }
  if (angre.abonnent) {
    await tjeneste.updateAbonnents(angre.abonnent)
  }
}
