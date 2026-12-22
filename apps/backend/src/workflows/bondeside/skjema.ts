import { z } from "@medusajs/framework/zod"
import { erOpplastet } from "../../lib/bilder"
import { norsk, type Nokkel } from "../../lib/tekster"
import { GJENTAS, HENDELSESSTEDER, HENDELSESTYPER, PAMELDING } from "../../modules/bonde/models/hendelse"

// SKJEMAENE for bondens side. Formen er den samme som i apps/storefront/src/lib/bk/bondeside-typer.ts, som er fasit.
// Endres den der, må den endres her.
//
// Medusa skriver egne, engelske meldinger for lengde, tomme felt og ugyldige valg (validateAndTransformBody), og tar
// ikke med meldingen vår. Derfor kontrolleres de med refine her, så meldingene kommer fra src/lib/tekster og blir
// oversatt når feilen sendes.

export const DELER = [
  "topp", "tilbud", "bilder", "skjer", "dropp", "blomstene", "sesongen", "om", "besok", "omtaler", "kontakt",
  "sporsmal", "folg", "selger",
] as const
export type Del = (typeof DELER)[number]
export const FORSTE_DEL: Del = "topp"
export const SISTE_DELER: Del[] = ["folg", "selger"]
export const ALLTID_SYNLIG: Del[] = ["topp", "omtaler", "folg", "selger"]
// Delene som er med i Pro (funksjonen pro_deler i src/lib/niva.ts). Uten tilgang kan de ikke vises, og den offentlige
// siden regner dem som skjult. Innholdet lagres like fullt.
export const PRO_DELER: Del[] = ["sesongen"]

export const TEMAER = ["burgunder", "rosa", "hvit", "beige", "skog", "hav", "solsikke", "lyng", "egen"] as const
export type Tema = (typeof TEMAER)[number]
export type Farger = { bunn: string; kort: string; tittel: string; knapp: string; blekk: string }
// Fargeforslagene, de samme som FORSLAG i apps/storefront/src/modules/bk/siden/tema.ts. Endres de der, må de
// endres her. Andre farger («egen») er med i Pro (funksjonen egne_farger i src/lib/niva.ts).
export const FARGEFORSLAG: Record<Exclude<Tema, "egen">, Farger> = {
  burgunder: { bunn: "#ffede0", kort: "#ffffff", tittel: "#5e1a2b", knapp: "#5e1a2b", blekk: "#000000" },
  rosa: { bunn: "#fce9ee", kort: "#ffffff", tittel: "#932e52", knapp: "#932e52", blekk: "#26121b" },
  hvit: { bunn: "#ffffff", kort: "#f6f3ee", tittel: "#1f1f1f", knapp: "#1f1f1f", blekk: "#161616" },
  beige: { bunn: "#f1e8d8", kort: "#fbf7ef", tittel: "#5a4430", knapp: "#5a4430", blekk: "#231b13" },
  skog: { bunn: "#eef1e8", kort: "#ffffff", tittel: "#24452f", knapp: "#24452f", blekk: "#14211a" },
  hav: { bunn: "#eaf0f2", kort: "#ffffff", tittel: "#1d3d5c", knapp: "#1d3d5c", blekk: "#0f1c26" },
  solsikke: { bunn: "#fbf1dc", kort: "#ffffff", tittel: "#7a4a0e", knapp: "#7a4a0e", blekk: "#1e1408" },
  lyng: { bunn: "#f3ecf2", kort: "#ffffff", tittel: "#5b2a63", knapp: "#5b2a63", blekk: "#1c1020" },
}
export const FARGEFELT = ["bunn", "kort", "tittel", "knapp", "blekk"] as const satisfies readonly (keyof Farger)[]
export const SKRIFTER = ["klassisk", "myk", "lett", "moderne"] as const
export const OPPSETT = ["bue", "bredt", "logo"] as const
// Tilbudene er faste typer, så bøndene kan filtreres på dem (et kart over alle bøndene, Marte). Alle åtte står
// alltid i lista, i denne rekkefølgen som standard. «pa» avgjør om de vises.
export const TILBUDSTYPER = [
  "plugger", "buketter", "kurs", "selvplukk", "marked", "aapen_hage", "bryllup", "gardsbutikk",
] as const

const melding = (nokkel: Nokkel) => ({ message: norsk(nokkel) })

const tekst = (maks: number) => z.string().trim().refine((t) => t.length <= maks, melding("skjema.side.forLang"))
const paakrevd = (maks: number) =>
  tekst(maks).refine((t) => t.length > 0, melding("skjema.side.mangler"))
const valg = <T extends readonly [string, ...string[]]>(liste: T) =>
  z
    .string()
    .refine((verdi) => liste.includes(verdi), melding("skjema.side.ugyldigValg"))
    .transform((verdi) => verdi as T[number])
const liste = <T extends z.ZodType>(skjema: T, maks: number) =>
  z.array(skjema).refine((rader) => rader.length <= maks, melding("skjema.side.forMange"))
const id = paakrevd(40)

export const DATO = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
const dato = z.string().regex(DATO, norsk("skjema.side.dato"))
const klokke = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, norsk("skjema.side.klokkeslett"))
const farge = z.string().regex(/^#[0-9a-fA-F]{6}$/, norsk("skjema.side.farge")).transform((f) => f.toLowerCase())

// Bilder må være lastet opp hit (src/lib/bilder.ts), ellers kunne en adresse til et annet nettsted byttet innhold.
const fil = z.string().max(500).refine(erOpplastet, melding("feil.bildetHer"))
const prosent = z.number().min(0).max(100)
const bilde = z.object({ fil, fokus: z.tuple([prosent, prosent]) })

// Utsnittet som object-position, «40% 30%», slik profilbildet lagres.
export const FOKUS = /^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/
const fokustekst = z.string().regex(FOKUS, norsk("skjema.profil.bildeFokus"))

// Bare http og https, så en lenke på siden aldri kan kjøre kode («javascript:»).
const lenke = z
  .string()
  .trim()
  .max(500)
  .refine((adresse) => {
    try {
      const url = new URL(adresse)
      return ["http:", "https:"].includes(url.protocol) && url.hostname.includes(".")
    } catch {
      return false
    }
  }, melding("skjema.side.lenke"))

// REKKEFØLGEN. Toppen først, følg og selger sist, og hver del nøyaktig én gang. Omtalene kan flyttes, men ikke skjules.
export const delerSkjema = z
  .object({ rekkefolge: z.array(z.string()), skjult: z.array(z.string()) })
  .superRefine(({ rekkefolge, skjult }, ctx) => {
    const alle = new Set<string>(DELER)
    if (
      rekkefolge.length !== DELER.length ||
      new Set(rekkefolge).size !== rekkefolge.length ||
      rekkefolge.some((del) => !alle.has(del))
    ) {
      ctx.addIssue({ code: "custom", message: norsk("skjema.side.rekkefolge") })
      return
    }
    if (rekkefolge[0] !== FORSTE_DEL) {
      ctx.addIssue({ code: "custom", message: norsk("skjema.side.toppForst") })
    }
    if (rekkefolge.slice(-SISTE_DELER.length).join() !== SISTE_DELER.join()) {
      ctx.addIssue({ code: "custom", message: norsk("skjema.side.folgSist") })
    }
    if (skjult.some((del) => !alle.has(del)) || new Set(skjult).size !== skjult.length) {
      ctx.addIssue({ code: "custom", message: norsk("skjema.side.ugyldigValg") })
    }
    if (skjult.some((del) => ALLTID_SYNLIG.includes(del as Del))) {
      ctx.addIssue({ code: "custom", message: norsk("skjema.side.kanIkkeSkjules") })
    }
  })
  .transform((deler) => deler as { rekkefolge: Del[]; skjult: Del[] })

export const utseendeSkjema = z.object({
  tema: valg(TEMAER),
  skrift: valg(SKRIFTER),
  farger: z.object({ bunn: farge, kort: farge, tittel: farge, knapp: farge, blekk: farge }),
})

export const toppSkjema = z.object({
  oppsett: valg(OPPSETT),
  tittel: tekst(80),
  sted: tekst(80),
  ingress: tekst(500),
  bilde: bilde.nullable(),
  lapp: bilde.nullable(),
  bredt: bilde.nullable(),
  logo: fil.nullable(),
  initialer: tekst(4),
  bilder3: liste(bilde, 3),
  // Nøklene er delene og albumene snarveiene peker til («dropp», «album:Gården»). En nøkkel som mangler, er på.
  snarveier: z
    .record(z.string().max(80), z.boolean())
    .refine((snarveier) => Object.keys(snarveier).length <= 40, melding("skjema.side.forMange")),
  stempel: z.boolean(),
})

// Navnet er bondens egen overskrift. Tomt betyr standardnavnet på språket kunden leser på.
export const tilbudSkjema = z
  .array(
    z.object({ id: valg(TILBUDSTYPER), navn: tekst(60), pa: z.boolean(), tekst: tekst(400), bilde: fil.nullable() })
  )
  .refine(
    (tilbud) =>
      tilbud.length === TILBUDSTYPER.length && new Set(tilbud.map((t) => t.id)).size === TILBUDSTYPER.length,
    melding("skjema.side.tilbud")
  )

// Id-ene til sortene i plantebiblioteket. At de finnes og er godkjent, kontrolleres i arbeidsflyten.
export const blomsteneSkjema = liste(z.string().max(60), 60).refine(
  (ider) => new Set(ider).size === ider.length,
  melding("skjema.side.ugyldigValg")
)

export const sesongenSkjema = liste(
  z.object({
    slekt: tekst(80),
    navn: paakrevd(60),
    farge,
    mnd: z.array(z.boolean()).refine((mnd) => mnd.length === 12, melding("skjema.side.mnd")),
  }),
  30
)

export const omSkjema = z.object({
  sitat: tekst(300),
  tekst: tekst(4000),
  bilde1: bilde.nullable(),
  bilde2: bilde.nullable(),
  fakta: liste(z.object({ nokkel: paakrevd(40), verdi: tekst(160) }), 12),
})

// Sesongen kan stå tom: da gjelder åpningstidene hele året.
const sesongdato = z.union([z.literal(""), dato])

export const besokSkjema = z.object({
  adresse: valg(["omrade", "hele"] as const),
  avtale: tekst(300),
  steder: liste(
    z.object({
      id,
      navn: paakrevd(80),
      tekst: tekst(400),
      dager: z
        .array(z.number().int().min(0).max(6))
        .refine((dager) => new Set(dager).size === dager.length && dager.length <= 7, melding("skjema.side.dager")),
      fra: klokke,
      til: klokke,
      sesong_fra: sesongdato,
      sesong_til: sesongdato,
      hvert_aar: z.boolean(),
    }),
    12
  ),
})

export const kontaktSkjema = z.object({
  ingress: tekst(400),
  emner: liste(z.object({ navn: paakrevd(60), pa: z.boolean(), egen: z.boolean() }), 12),
  vis_epost: z.boolean(),
  vis_telefon: z.boolean(),
  svartid: valg(["dag", "to", "uke"] as const),
})

export const sporsmalSkjema = z.object({
  egne: liste(z.object({ id, sp: paakrevd(200), svar: tekst(2000) }), 20),
})

// Delene bonden lagrer hver for seg, med «Lagre» i redigeringen.
export const DELSKJEMA = {
  utseende: utseendeSkjema,
  topp: toppSkjema,
  tilbud: tilbudSkjema,
  blomstene: blomsteneSkjema,
  sesongen: sesongenSkjema,
  om: omSkjema,
  besok: besokSkjema,
  kontakt: kontaktSkjema,
  sporsmal: sporsmalSkjema,
}
export type Lagringsdel = keyof typeof DELSKJEMA
export const LAGRINGSDELER = Object.keys(DELSKJEMA) as Lagringsdel[]

export const delInnSkjema = Object.fromEntries(
  LAGRINGSDELER.map((del) => [del, z.object({ verdi: DELSKJEMA[del] })])
) as { [D in Lagringsdel]: z.ZodObject<{ verdi: (typeof DELSKJEMA)[D] }> }

export type Innhold = { deler: z.output<typeof delerSkjema> } & {
  [D in Lagringsdel]: z.output<(typeof DELSKJEMA)[D]>
}

// Utkastet til forhåndsvisningen. Delene som er med, viser over det som er lagret. Resten vises som lagret.
export const utkastSkjema = z.object({
  utkast: z.object({ deler: delerSkjema.optional(), ...DELSKJEMA }).partial(),
})

// HENDELSER. Hvert felt kontrolleres her. Det som henger sammen (gjentas til, sted, lenke), kontrolleres i
// arbeidsflyten, for en endring kan sende bare noen av feltene.
const valgfri = <T extends z.ZodType>(skjema: T) =>
  z.union([z.literal("").transform(() => null), skjema]).nullish().transform((v) => v ?? null)

const hendelseFelt = {
  type: valg(HENDELSESTYPER),
  tittel: paakrevd(120),
  tekst: valgfri(tekst(2000)),
  dato,
  fra: valgfri(klokke),
  til: valgfri(klokke),
  gjentas: valg(GJENTAS),
  gjentas_til: valgfri(dato),
  sted: valg(HENDELSESSTEDER),
  sted_tekst: valgfri(tekst(200)),
  pris: valgfri(tekst(60)),
  plasser: z
    .number()
    .nullish()
    .refine(
      (antall) => antall == null || (Number.isInteger(antall) && antall >= 1 && antall <= 10000),
      melding("skjema.side.plasser")
    )
    .transform((antall) => antall ?? null),
  pamelding: valg(PAMELDING),
  lenke: valgfri(lenke),
  bilde: valgfri(fil),
  bilde_fokus: valgfri(fokustekst),
}

export const nyHendelseSkjema = z.object({
  ...hendelseFelt,
  gjentas: hendelseFelt.gjentas.default("nei"),
  sted: hendelseFelt.sted.default("hagen"),
  pamelding: hendelseFelt.pamelding.default("ingen"),
})
export const endreHendelseSkjema = z.object(hendelseFelt).partial()

export type NyHendelse = z.output<typeof nyHendelseSkjema>
export type HendelseEndring = z.output<typeof endreHendelseSkjema>

// GÅRDSBILDER
const gardsbildeFelt = {
  fil,
  album: paakrevd(60),
  tekst: valgfri(tekst(300)),
  fokus: valgfri(fokustekst),
}
export const nyttGardsbildeSkjema = z.object(gardsbildeFelt)
export const endreGardsbildeSkjema = z.object(gardsbildeFelt).partial()
export const gardsbilderekkefolgeSkjema = z.object({ ider: z.array(z.string().max(60)) })

// KONTAKT. Felle er et skjult felt i skjemaet (honningkrukke). Mennesker ser det ikke og lar det stå tomt.
export const kontaktmeldingSkjema = z.object({
  navn: tekst(100).refine((t) => t.length > 0, melding("skjema.profil.navn")),
  epost: z
    .string()
    .trim()
    .toLowerCase()
    .refine((adresse) => adresse.length <= 200 && z.email().safeParse(adresse).success, melding("skjema.profil.epost")),
  emne: tekst(100).optional().transform((t) => t || null),
  melding: tekst(4000).refine((t) => t.length > 0, melding("skjema.kontakt.melding")),
  telefon: tekst(30).optional().transform((t) => t || null),
  felle: z.string().max(200).optional(),
})
export type Kontaktmelding = z.output<typeof kontaktmeldingSkjema>
