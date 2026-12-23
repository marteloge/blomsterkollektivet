// Verdiene i følge-modulen. Ordene er forklart i docs/folg-og-varsler.md.

// Det man kan følge. Nyhetsbrevet er en følging uten mål, så avmelding og samtykke virker likt for alt.
export const MALTYPER = ["bonde", "slekt", "sort", "nyhetsbrev"] as const
export type Maltype = (typeof MALTYPER)[number]

// Det som kan slås av for seg når man følger en bonde. For nyhetsbrevet betyr «sjelden» bare et par ganger i året.
export const BONDEVALG = ["dropp", "frist", "hendelser"] as const
export const NYHETSBREVVALG = ["sjelden"] as const

// «straks» sender når det skjer (høyst én om dagen per bonde). «uke» samler alt til mandag morgen.
export const TAKTER = ["straks", "uke"] as const

// Språket e-postene skrives på. Som SPRAK i src/lib/tekster.
export const SPRAKENE = ["nb", "sv", "da", "en"] as const

// Hvorfor en adresse er sperret: e-posten kom ikke fram, hun merket oss som søppel, eller hun har aldri bedt om det.
export const SPERREGRUNNER = ["finnes_ikke", "soppel", "aldri_bedt"] as const

// sluttsalg: rabattkoden bonden sender i sluttsalget (src/workflows/dropp/send-rabattkode.ts). Kilden er koden.
export const UTSENDINGSTYPER = ["velkommen", "dropp_apnet", "frist_snart", "ny_hendelse", "nyhetsbrev", "sluttsalg"] as const
export type Utsendingstype = (typeof UTSENDINGSTYPER)[number]

// venter: skal sendes når planlagt_at er nådd. samlet: utsatt til neste morgen eller mandag, og sendes sammen med
// det andre som venter. sendt, hoppet_over (merknaden sier hvorfor) og feilet er ferdige.
export const MOTTAKERSTATUSER = ["venter", "samlet", "sendt", "hoppet_over", "feilet"] as const
export type Mottakerstatus = (typeof MOTTAKERSTATUSER)[number]
