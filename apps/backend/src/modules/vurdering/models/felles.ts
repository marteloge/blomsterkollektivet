// VERDIENE i vurderingene (docs/vurderinger.md). Felles for modellene, arbeidsflytene og skjemaene.

// Hva vurderingen gjelder: en sort, bonden (pakking, levering, svar), et kurs eller en hendelse.
export const GJELDER = ["bonde", "sort", "kurs", "hendelse"] as const
export type Gjelder = (typeof GJELDER)[number]

// Kjøpet vurderingen kommer fra. Bare betalte kjøp: en ordre i et dropp, eller (når plassene koster penger) en
// betalt påmelding. Gratis påmeldinger gir ingen invitasjon (Marte 2026-12-20).
export const KILDER = ["ordre", "pamelding"] as const
export type Kilde = (typeof KILDER)[number]

// Spørsmålet i e-posten: pakken kom, sortene blomstrer, dagen etter et kurs eller en hendelse.
export const RUNDER = ["pakke", "blomstring", "kurs", "hendelse"] as const
export type Runde = (typeof RUNDER)[number]

// Hvem som skal se det: «Del på siden», «Bare til bonden» eller begge.
export const SYN = ["side", "bonde", "begge"] as const
export type Syn = (typeof SYN)[number]

// synlig: står på siden. meldt: bonden har meldt den til oss, og den står til vi har sett på den. fjernet: Marte
// har fjernet den, og grunnen er lagret.
export const STATUSER = ["synlig", "meldt", "fjernet"] as const
export type Vurderingsstatus = (typeof STATUSER)[number]

// Det kunden kan krysse av for på bonden. Én stjernerad for bonden, ikke stjerner per aspekt.
export const ASPEKTER = ["pakking", "levering", "svar"] as const

// «Kom den fint fram?» for hver sort i pakken. Går bare til bonden.
export const FRAMKOMST = ["fin", "medtatt", "nei"] as const

export const MELDEGRUNNER = ["personlig", "hets", "ikkekjop", "annet"] as const
export const MELDINGSSTATUSER = ["apen", "fjernet", "beholdt"] as const

export const VURDERINGSSPRAK = ["nb", "sv", "da", "en"] as const
