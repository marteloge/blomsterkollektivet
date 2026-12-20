import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { erOpplastet } from "../../lib/bilder"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"

// PROFILEN: det bonden fyller ut om seg selv på «Bondens sider». Merket og adressen til siden hennes endres ikke her,
// de står fast etter søknaden.
//
// Bonden limer inn det hun har: «@navn», en hel adresse fra nettleseren, et organisasjonsnummer med mellomrom.
// Her ryddes det til én form, så butikken kan lage lenker av det. Tom tekst betyr «ikke oppgitt».

// Et felt som mangler i forespørselen, blir stående som det er. Tomt eller null tømmer det.
const valgfri = (maks: number, melding: string) =>
  z
    .string()
    .trim()
    .max(maks, melding)
    .nullish()
    .transform((tekst) => (tekst === undefined ? undefined : tekst || null))

// Et valgfritt felt som tolkes. Tolkningen gir den ryddige verdien, eller null når teksten ikke kan brukes.
const tolket = (maks: number, melding: string, tolk: (tekst: string) => string | null) =>
  valgfri(maks, melding).transform((tekst, ctx) => {
    if (!tekst) {
      return tekst
    }
    const verdi = tolk(tekst)
    if (verdi === null) {
      ctx.addIssue({ code: "custom", message: melding })
      return z.NEVER
    }
    return verdi
  })

const paakrevd = (melding: string) => z.string().trim().min(1, melding).max(60, melding).optional()

// Adressen slik nettleseren viser den. Uten protokoll gjettes https. Bare http og https slippes gjennom, så en
// lenke i butikken aldri kan kjøre kode («javascript:») eller åpne noe annet enn en nettside.
function nettadresse(tekst: string) {
  // «eksempel.no:8080» er en adresse med port, ikke en protokoll.
  const medProtokoll = /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(tekst) ? tekst : `https://${tekst}`
  try {
    const url = new URL(medProtokoll)
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname.includes(".") || url.username || url.password) {
      return null
    }
    return url
  } catch {
    return null
  }
}

// Brukernavnet på Instagram, uten @. Brukes også når en bonde søker (opprett-bonde.ts), så navnet lagres likt
// uansett hvor hun skrev det.
export function instagramnavn(tekst: string) {
  const fraAdresse = tekst.match(/^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/([^/?#]+)/i)
  const navn = (fraAdresse ? fraAdresse[1] : tekst).replace(/^@+/, "").toLowerCase()
  return /^[a-z0-9._]{1,30}$/.test(navn) ? navn : null
}

// Facebook-siden som hel adresse. Bare navnet på siden blir til facebook.com/navnet.
function facebook(tekst: string) {
  if (/^[a-z0-9.-]+$/i.test(tekst) && !/facebook\.com|fb\.com/i.test(tekst)) {
    return `https://www.facebook.com/${tekst}`
  }
  const url = nettadresse(tekst)
  if (!url || !/(^|\.)(facebook\.com|fb\.com)$/i.test(url.hostname) || url.pathname === "/") {
    return null
  }
  // Sporingen nettleseren legger på, tas bort. Sider uten eget navn har nummeret i ?id=, det må bli med.
  const id = url.pathname === "/profile.php" ? url.searchParams.get("id") : null
  return `https://www.facebook.com${url.pathname.replace(/\/$/, "")}${id ? `?id=${id}` : ""}`
}

// Organisasjonsnummeret med 9 siffer. «NO 912 345 678 MVA» slik det står på fakturaer, går også.
const orgnr = (tekst: string) => {
  const siffer = tekst.replace(/^NO/i, "").replace(/MVA$/i, "").replace(/[\s.-]/g, "")
  return /^\d{9}$/.test(siffer) ? siffer : null
}

// Det siste sifferet er et kontrollsiffer (modulus 11). Et feilskrevet nummer fanges her, før kundene ser det.
function riktigKontrollsiffer(nummer: string) {
  const vekter = [3, 2, 7, 6, 5, 4, 3, 2]
  const sum = vekter.reduce((sum, vekt, i) => sum + vekt * Number(nummer[i]), 0)
  const rest = 11 - (sum % 11)
  const kontroll = rest === 11 ? 0 : rest
  return kontroll !== 10 && kontroll === Number(nummer[8])
}

// Norske numre har 8 siffer og lagres med +47, så de kan brukes rett i en lenke. Utenlandske numre må ha landkode.
function telefon(tekst: string) {
  const nummer = tekst.replace(/[\s().-]/g, "").replace(/^00/, "+")
  if (/^\d{8}$/.test(nummer)) {
    return `+47${nummer}`
  }
  return /^\+\d{8,15}$/.test(nummer) ? nummer : null
}

// Utsnittet i den runde rammen, som object-position: «40% 30%».
const fokus = (tekst: string) => {
  const deler = tekst.match(/^(\d{1,3}(?:\.\d+)?)%\s+(\d{1,3}(?:\.\d+)?)%$/)
  return deler && Number(deler[1]) <= 100 && Number(deler[2]) <= 100 ? `${deler[1]}% ${deler[2]}%` : null
}

export const profilSkjema = z.object({
  navn: paakrevd("Skriv navnet ditt"),
  sted: paakrevd("Skriv hvor du holder til"),
  omtale: valgfri(600, "Teksten om deg kan ha opptil 600 tegn"),
  // Om adressen er vår, kontrolleres i steget. Bildet som allerede er lagret, kan alltid stå.
  bilde: valgfri(500, "Bildet må lastes opp på nytt"),
  bilde_fokus: tolket(20, "Utsnittet av bildet er ugyldig", fokus),
  bilde_zoom: z.number().min(1, "Zoom må være mellom 1 og 4").max(4, "Zoom må være mellom 1 og 4").nullish(),
  instagram: tolket(
    200,
    "Instagram-navnet kan bare ha bokstaver, tall, punktum og understrek",
    instagramnavn
  ),
  facebook: tolket(300, "Lim inn adressen til Facebook-siden, eller skriv navnet på siden", facebook),
  nettside: tolket(300, "Nettsiden må være en vanlig adresse, som eksempel.no", (tekst) => {
    const url = nettadresse(tekst)
    return url ? url.href.replace(/\/$/, "") : null
  }),
  epost: tolket(200, "Skriv en gyldig e-postadresse, som post@eksempel.no", (tekst) =>
    z.email().safeParse(tekst.toLowerCase()).success ? tekst.toLowerCase() : null
  ),
  telefon: tolket(30, "Skriv telefonnummeret med 8 siffer, eller med landkode som +47", telefon),
  firmanavn: valgfri(120, "Firmanavnet kan ha opptil 120 tegn"),
  orgnr: tolket(30, "Organisasjonsnummeret har 9 siffer", orgnr).refine(
    (nummer) => !nummer || riktigKontrollsiffer(nummer),
    "Organisasjonsnummeret stemmer ikke. Se etter feil i sifrene."
  ),
  adresse: valgfri(120, "Adressen kan ha opptil 120 tegn"),
  postnummer: tolket(10, "Postnummeret har 4 siffer", (tekst) => {
    const nummer = tekst.replace(/\s/g, "")
    return /^\d{4}$/.test(nummer) ? nummer : null
  }),
  poststed: valgfri(60, "Poststedet kan ha opptil 60 tegn"),
})

const FELT = Object.keys(profilSkjema.shape) as (keyof typeof profilSkjema.shape)[]

// Det forespørselen kontrolleres mot før den slippes inn: bare feltene og typene. Resten kontrolleres i steget, så
// meldingene kommer på norsk og uten feltnavn foran (se under).
export const profilInnSkjema = z.object(
  Object.fromEntries(FELT.map((felt) => [felt, felt === "bilde_zoom" ? z.number().nullish() : z.string().nullish()]))
)

export type ProfilInn = z.input<typeof profilSkjema> & { kunde_id: string }

const oppdaterBondeStep = createStep(
  "oppdater-bonde",
  async ({ kunde_id, ...inn }: ProfilInn, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const { data } = await query.graph({
      entity: "customer",
      fields: ["bonde.id", "bonde.status", ...FELT.map((felt) => `bonde.${felt}`)],
      filters: { id: kunde_id },
    })
    const bonde = data[0]?.bonde
    if (!bonde) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Kontoen hører ikke til en bonde")
    }
    if (bonde.status === "avvist") {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Søknaden din er avvist, så profilen kan ikke endres")
    }
    // Meldingene er hele setninger som sier hvilket felt det gjelder, og vises for bonden slik de er.
    const svar = profilSkjema.safeParse(inn)
    if (!svar.success) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        svar.error.issues.map((feil) => feil.message.replace(/([^.])$/, "$1.")).join(" ")
      )
    }
    const felter = Object.fromEntries(Object.entries(svar.data).filter(([, verdi]) => verdi !== undefined))
    const { bilde } = svar.data
    if (bilde && bilde !== bonde.bilde && !erOpplastet(bilde)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Bildet må lastes opp her i butikken.")
    }
    const forrige = Object.fromEntries(Object.keys(felter).map((felt) => [felt, bonde[felt as keyof typeof bonde]]))
    await bonder.updateBondes({ id: bonde.id, ...felter })
    return new StepResponse(bonde.id, { id: bonde.id, ...forrige })
  },
  async (forrige, { container }) => {
    if (forrige) {
      const bonder: BondeService = container.resolve(BONDE_MODULE)
      await bonder.updateBondes(forrige)
    }
  }
)

// Bonden endrer profilen sin, mens hun søker og etter at hun er godkjent.
export const oppdaterBondeWorkflow = createWorkflow("oppdater-bonde", function (inn: ProfilInn) {
  return new WorkflowResponse(oppdaterBondeStep(inn))
})
