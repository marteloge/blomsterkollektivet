// BONDENS SIDE: formen på dataene mellom Medusa og butikken. Én kilde for den offentlige siden (/bonde/<bonde>) og
// redigeringen (/admin/siden). Backend lagrer det samme i modellen `bondeside` (apps/backend/src/modules/bonde).

// Delene på siden. Toppen står alltid først, følg og selger alltid sist. Omtalene kan flyttes, men ikke skjules.
export const DELER = [
  "topp",
  "tilbud",
  "bilder",
  "skjer",
  "dropp",
  "blomstene",
  "sesongen",
  "om",
  "besok",
  "omtaler",
  "kontakt",
  "sporsmal",
  "folg",
  "selger",
] as const
export type Del = (typeof DELER)[number]
export const FORSTE_DEL: Del = "topp"
export const SISTE_DELER: Del[] = ["folg", "selger"]
export const ALLTID_SYNLIG: Del[] = ["topp", "omtaler", "folg", "selger"]

// Fokus er et punkt i prosent av bildet ([x, y]), brukt som object-position.
export type Bilde = { fil: string; fokus: [number, number] }

export const TEMAER = ["burgunder", "rosa", "hvit", "beige", "skog", "hav", "solsikke", "lyng", "egen"] as const
export const SKRIFTER = ["klassisk", "myk", "lett", "moderne"] as const
export const OPPSETT = ["bue", "bredt", "logo"] as const
export type Farger = { bunn: string; kort: string; tittel: string; knapp: string; blekk: string }

export type Utseende = {
  tema: (typeof TEMAER)[number]
  skrift: (typeof SKRIFTER)[number]
  farger: Farger
}

export type Topp = {
  oppsett: (typeof OPPSETT)[number]
  tittel: string
  sted: string
  ingress: string
  bilde: Bilde | null
  lapp: Bilde | null
  bredt: Bilde | null
  logo: string | null
  initialer: string
  bilder3: Bilde[]
  snarveier: Record<string, boolean>
  stempel: boolean
}

// Tilbudene har faste typer, så bøndene kan filtreres på dem (kartet over alle bønder). Alle åtte finnes alltid,
// og `pa` sier om de vises. `navn` er bondens egen overskrift; tom gir standardnavnet på språket.
export const TILBUDSTYPER = [
  "plugger",
  "buketter",
  "kurs",
  "selvplukk",
  "marked",
  "aapen_hage",
  "bryllup",
  "gardsbutikk",
] as const
export type Tilbudstype = (typeof TILBUDSTYPER)[number]
export type Tilbud = { id: Tilbudstype; navn: string; pa: boolean; tekst: string; bilde: string | null }

export type Sesongrad = { slekt: string; navn: string; farge: string; mnd: boolean[] }

export type Om = {
  sitat: string
  tekst: string
  bilde1: Bilde | null
  bilde2: Bilde | null
  fakta: { nokkel: string; verdi: string }[]
}

export type Besokssted = {
  id: string
  navn: string
  tekst: string
  // 0 er mandag, 6 er søndag.
  dager: number[]
  fra: string
  til: string
  sesong_fra: string
  sesong_til: string
  hvert_aar: boolean
}

export type Besok = { adresse: "omrade" | "hele"; avtale: string; steder: Besokssted[] }

export type Kontakt = {
  ingress: string
  emner: { navn: string; pa: boolean; egen: boolean }[]
  vis_epost: boolean
  vis_telefon: boolean
  svartid: "dag" | "to" | "uke"
}

export type Sporsmal = { egne: { id: string; sp: string; svar: string }[] }

export type Sidedeler = {
  rekkefolge: Del[]
  skjult: Del[]
}

// Innholdet i bondens side, slik det er lagret (eller som utkast i forhåndsvisningen).
export type Bondesideinnhold = {
  deler: Sidedeler
  utseende: Utseende
  topp: Topp
  tilbud: Tilbud[]
  blomstene: string[]
  sesongen: Sesongrad[]
  om: Om
  besok: Besok
  kontakt: Kontakt
  sporsmal: Sporsmal
}

export const HENDELSESTYPER = ["kurs", "aapen_hage", "selvplukk", "marked", "annet"] as const

export type Hendelse = {
  id: string
  type: (typeof HENDELSESTYPER)[number]
  tittel: string
  // Adressen til kurset (/bonde/<bonde>/kurs/<handle>). Lages av tittelen og endres aldri.
  handle: string
  tekst: string | null
  dato: string
  fra: string | null
  til: string | null
  gjentas: "nei" | "uke" | "maned"
  gjentas_til: string | null
  sted: "hagen" | "annet"
  sted_tekst: string | null
  pris: string | null
  plasser: number | null
  pamelding: "ingen" | "lenke" | "her"
  lenke: string | null
  bilde: string | null
  bilde_fokus: string | null
  // Påmelding her (bolk 4): plassene som er tatt per gang, { "2027-03-13": 3 }. Bare satt av serveren.
  pameldte: Record<string, number>
}

export type Gardsbilde = {
  id: string
  fil: string
  album: string
  tekst: string | null
  fokus: string | null
  rekkefolge: number
}
