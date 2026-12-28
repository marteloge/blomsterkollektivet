// VERDIENE i innboksen (src/modules/samtale). Felles for modellene, arbeidsflytene og skjemaene.

// Det en samtale handler om. kontekst_id peker dit: ordre-id, mottaker-id i forespørselen, påmeldings-id eller
// vurderings-id. «kontakt» har ingen. Utvides med «oppdrag» når markedsplassen kommer (docs/oppdrag.md). Da trengs en
// ny migrering, for typen er en liste i databasen.
export const SAMTALETYPER = ["ordre", "foresporsel", "pamelding", "kontakt", "vurdering"] as const
export type Samtaletype = (typeof SAMTALETYPER)[number]

export const SAMTALESPRAK = ["nb", "sv", "da", "en"] as const
export const SAMTALESTATUSER = ["apen", "lukket"] as const

// Hvem som skriver. «system» er linjer som «Pakken er sendt», lagret som en nøkkel med verdier og oversatt der de vises.
export const AVSENDERE = ["bonde", "kunde", "system"] as const
export type Avsender = (typeof AVSENDERE)[number]

// Hvem som kan melde inn en samtale til oss.
export const MELDERE = ["bonde", "kunde"] as const
export type Melder = (typeof MELDERE)[number]

// Hvem som kan lukke en samtale: bonden, eller Marte («admin») når den er meldt inn. «kunde» er med for senere.
export const LUKKERE = ["bonde", "kunde", "admin"] as const
export type Lukker = (typeof LUKKERE)[number]

// Nøklene på systemlinjene. Butikken oversetter dem (navnerommet samtale).
// ordre.pakket { nummer }, ordre.sendt { nummer, sporingsnummer? }, ordre.klar { nummer } (klar til henting),
// foresporsel.godtatt, foresporsel.avslatt,
// samtale.lukket { av: bonde | admin }, samtale.apnet { av: bonde }.
export const SYSTEMNOKLER = [
  "ordre.pakket",
  "ordre.sendt",
  "ordre.klar",
  "foresporsel.godtatt",
  "foresporsel.avslatt",
  "samtale.lukket",
  "samtale.apnet",
] as const
export type Systemnokkel = (typeof SYSTEMNOKLER)[number]

// Grensene: lengden på en melding, og hvor mange en kunde kan sende i timen per samtale (src/lib/grense.ts).
export const MAKS_TEGN = 4000
export const MAKS_I_TIMEN = 30
// Høyst én e-post per samtale og mottaker så ofte.
export const VARSEL_HVERT_MIN = 15
// Samtalene slettes så mange måneder etter siste melding.
export const SLETT_ETTER_MANEDER = 13
