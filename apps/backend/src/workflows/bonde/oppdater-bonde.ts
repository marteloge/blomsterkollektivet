import { z } from "@medusajs/framework/zod"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { erOpplastet } from "../../lib/bilder"
import { delFra, feil, feilAv, norsk, type Nokkel } from "../../lib/tekster"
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

// LANDREGLENE. Telefonnummer, organisasjonsnummer og postnummer skrives ulikt i Norge, Sverige og Danmark.
// Hvilke regler som gjelder, avgjør landet bonden driver i (bonde.land, docs/norden.md). Nummeret ryddes til én
// form, og kontrollsifferet sjekkes, så et feilskrevet nummer fanges før kundene ser det.

const bareSiffer = (tekst: string) => tekst.replace(/[\s().-]/g, "")

// Telefonnummeret lagres med landkode, så det kan brukes rett i en lenke. Lokale numre får landets kode. Numre fra
// andre land må skrives med landkode.
function telefonI(landkode: string, lokalt: RegExp, utenNull = false) {
  return (tekst: string) => {
    const nummer = bareSiffer(tekst).replace(/^00/, "+")
    if (nummer.startsWith("+") && !nummer.startsWith(`+${landkode}`)) {
      return /^\+\d{8,15}$/.test(nummer) ? nummer : null
    }
    const lokal = nummer.startsWith("+") ? nummer.slice(landkode.length + 1) : nummer
    // I Sverige skrives riktnummeret med 0 foran innenlands, og uten 0 etter +46.
    const kjerne = utenNull ? lokal.replace(/^0/, "") : lokal
    return lokalt.test(kjerne) ? `+${landkode}${kjerne}` : null
  }
}

// Vektet sum av sifrene, som kontrollsifrene i Norge og Danmark (modulus 11) bygger på.
const vektet = (nummer: string, vekter: number[]) => vekter.reduce((sum, vekt, i) => sum + vekt * Number(nummer[i]), 0)

// Luhn (modulus 10), som svenske organisasjonsnummer bruker: annethvert siffer dobles, fra det første.
function luhn(nummer: string) {
  const sum = [...nummer].reduce((sum, siffer, i) => {
    const verdi = Number(siffer) * (i % 2 === 0 ? 2 : 1)
    return sum + (verdi > 9 ? verdi - 9 : verdi)
  }, 0)
  return sum % 10 === 0
}

type Landregel = {
  telefon: (tekst: string) => string | null
  telefonMelding: Nokkel
  orgnr: (tekst: string) => string | null
  orgnrMelding: Nokkel
  kontroll: (nummer: string) => boolean
  kontrollMelding: Nokkel
  postnummer: (tekst: string) => string | null
  postnummerMelding: Nokkel
}

const LANDREGLER: Record<"NO" | "SE" | "DK", Landregel> = {
  NO: {
    // 8 siffer, som 912 34 567.
    telefon: telefonI("47", /^\d{8}$/),
    telefonMelding: "skjema.profil.telefon",
    // 9 siffer. «NO 912 345 678 MVA» slik det står på fakturaer, går også.
    orgnr: (tekst) => {
      const siffer = bareSiffer(tekst.replace(/^NO/i, "").replace(/MVA$/i, ""))
      return /^\d{9}$/.test(siffer) ? siffer : null
    },
    orgnrMelding: "skjema.profil.orgnr",
    // Det siste sifferet er et kontrollsiffer (modulus 11).
    kontroll: (nummer) => {
      const rest = 11 - (vektet(nummer, [3, 2, 7, 6, 5, 4, 3, 2]) % 11)
      const kontroll = rest === 11 ? 0 : rest
      return kontroll !== 10 && kontroll === Number(nummer[8])
    },
    kontrollMelding: "skjema.profil.orgnrKontroll",
    postnummer: (tekst) => (/^\d{4}$/.test(tekst.replace(/\s/g, "")) ? tekst.replace(/\s/g, "") : null),
    postnummerMelding: "skjema.profil.postnummer",
  },
  SE: {
    // Riktnummer og abonnentnummer, 7 til 9 siffer etter nullen: 070 123 45 67, 08 123 456.
    telefon: telefonI("46", /^[1-9]\d{6,8}$/, true),
    telefonMelding: "skjema.profil.telefonSE",
    // 10 siffer, som 556036-0793. Momsnummeret (SE556036079301) og tolv siffer med århundre går også.
    orgnr: (tekst) => {
      const moms = tekst.trim().match(/^SE\s*(\d{10})\s*01$/i)
      const siffer = moms ? moms[1] : bareSiffer(tekst.replace(/^SE/i, "")).replace(/^(16|18|19|20)(\d{10})$/, "$2")
      return /^\d{10}$/.test(siffer) ? `${siffer.slice(0, 6)}-${siffer.slice(6)}` : null
    },
    orgnrMelding: "skjema.profil.orgnrSE",
    kontroll: (nummer) => luhn(nummer.replace("-", "")),
    kontrollMelding: "skjema.profil.orgnrKontroll",
    // 5 siffer, skrevet «123 45».
    postnummer: (tekst) => {
      const nummer = tekst.replace(/\s/g, "")
      return /^\d{5}$/.test(nummer) ? `${nummer.slice(0, 3)} ${nummer.slice(3)}` : null
    },
    postnummerMelding: "skjema.profil.postnummerSE",
  },
  DK: {
    // 8 siffer, som 12 34 56 78.
    telefon: telefonI("45", /^\d{8}$/),
    telefonMelding: "skjema.profil.telefonDK",
    // CVR-nummeret, 8 siffer. «DK12345678» slik momsnummeret skrives, går også.
    orgnr: (tekst) => {
      const siffer = bareSiffer(tekst.replace(/^DK/i, ""))
      return /^\d{8}$/.test(siffer) ? siffer : null
    },
    orgnrMelding: "skjema.profil.orgnrDK",
    // Den vektede summen av alle åtte sifrene går opp i 11.
    kontroll: (nummer) => vektet(nummer, [2, 7, 6, 5, 4, 3, 2, 1]) % 11 === 0,
    kontrollMelding: "skjema.profil.orgnrKontrollDK",
    postnummer: (tekst) => (/^\d{4}$/.test(tekst.replace(/\s/g, "")) ? tekst.replace(/\s/g, "") : null),
    postnummerMelding: "skjema.profil.postnummer",
  },
}

// Et land vi ikke har regler for ennå, får de norske. Alle bøndene er i Norge, Sverige eller Danmark (docs/norden.md).
const reglerFor = (land: string | null | undefined) => LANDREGLER[land as keyof typeof LANDREGLER] ?? LANDREGLER.NO

// Utsnittet i den runde rammen, som object-position: «40% 30%».
const fokus = (tekst: string) => {
  const deler = tekst.match(/^(\d{1,3}(?:\.\d+)?)%\s+(\d{1,3}(?:\.\d+)?)%$/)
  return deler && Number(deler[1]) <= 100 && Number(deler[2]) <= 100 ? `${deler[1]}% ${deler[2]}%` : null
}

// Skjemaet for profilen til en bonde i landet. Formen er den samme for alle land.
export const profilSkjemaFor = (land: string | null | undefined) => {
  const regler = reglerFor(land)
  return z.object({
    navn: paakrevd(norsk("skjema.profil.navn")),
    sted: paakrevd(norsk("skjema.profil.sted")),
    omtale: valgfri(600, norsk("skjema.profil.omtale")),
    // Om adressen er vår, kontrolleres i steget. Bildet som allerede er lagret, kan alltid stå.
    bilde: valgfri(500, norsk("skjema.profil.bilde")),
    bilde_fokus: tolket(20, norsk("skjema.profil.bildeFokus"), fokus),
    bilde_zoom: z.number().min(1, norsk("skjema.profil.bildeZoom")).max(4, norsk("skjema.profil.bildeZoom")).nullish(),
    instagram: tolket(200, norsk("skjema.profil.instagram"), instagramnavn),
    facebook: tolket(300, norsk("skjema.profil.facebook"), facebook),
    nettside: tolket(300, norsk("skjema.profil.nettside"), (tekst) => {
      const url = nettadresse(tekst)
      return url ? url.href.replace(/\/$/, "") : null
    }),
    epost: tolket(200, norsk("skjema.profil.epost"), (tekst) =>
      z.email().safeParse(tekst.toLowerCase()).success ? tekst.toLowerCase() : null
    ),
    telefon: tolket(30, norsk(regler.telefonMelding), regler.telefon),
    firmanavn: valgfri(120, norsk("skjema.profil.firmanavn")),
    orgnr: tolket(30, norsk(regler.orgnrMelding), regler.orgnr).refine(
      (nummer) => !nummer || regler.kontroll(nummer),
      norsk(regler.kontrollMelding)
    ),
    adresse: valgfri(120, norsk("skjema.profil.adresse")),
    postnummer: tolket(10, norsk(regler.postnummerMelding), regler.postnummer),
    poststed: valgfri(60, norsk("skjema.profil.poststed")),
    // Foretaket er registrert i Merverdiavgiftsregisteret. Uten feltet står det som før.
    mva_registrert: z.boolean().optional(),
  })
}

// Formen på profilen, uansett land. Landreglene velges i steget, når landet til bonden er kjent.
export const profilSkjema = profilSkjemaFor("NO")

const FELT = Object.keys(profilSkjema.shape) as (keyof typeof profilSkjema.shape)[]

// Det forespørselen kontrolleres mot før den slippes inn: bare feltene og typene. Resten kontrolleres i steget, så
// meldingene kommer på norsk og uten feltnavn foran (se under).
export const profilInnSkjema = z.object(
  Object.fromEntries(
    FELT.map((felt) => [
      felt,
      felt === "bilde_zoom" ? z.number().nullish() : felt === "mva_registrert" ? z.boolean().optional() : z.string().nullish(),
    ])
  )
)

export type ProfilInn = z.input<typeof profilSkjema> & { kunde_id: string }

const oppdaterBondeStep = createStep(
  "oppdater-bonde",
  async ({ kunde_id, ...inn }: ProfilInn, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const { data } = await query.graph({
      entity: "customer",
      fields: ["bonde.id", "bonde.status", "bonde.land", ...FELT.map((felt) => `bonde.${felt}`)],
      filters: { id: kunde_id },
    })
    const bonde = data[0]?.bonde
    if (!bonde) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.ikkeBonde")
    }
    if (bonde.status === "avvist") {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.profilenAvvist")
    }
    // Meldingene er hele setninger som sier hvilket felt det gjelder, og vises for bonden slik de er.
    const svar = profilSkjemaFor(bonde.land).safeParse(inn)
    if (!svar.success) {
      throw feilAv(
        MedusaError.Types.INVALID_DATA,
        svar.error.issues.map((avvik) => delFra(avvik.message.replace(/([^.])$/, "$1.")))
      )
    }
    const felter = Object.fromEntries(Object.entries(svar.data).filter(([, verdi]) => verdi !== undefined))
    const { bilde } = svar.data
    if (bilde && bilde !== bonde.bilde && !erOpplastet(bilde)) {
      throw feil(MedusaError.Types.INVALID_DATA, "feil.bildetHer")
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
  const id = oppdaterBondeStep(inn)
  // Kartet: nålen regnes ut på nytt (src/subscribers/kart-bondepunkt.ts).
  emitEventStep({ eventName: "bonde.profil_lagret", data: transform({ id }, ({ id }) => ({ id })) })
  return new WorkflowResponse(id)
})
