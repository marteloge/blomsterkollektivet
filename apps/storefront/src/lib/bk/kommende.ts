// DET SOM KOMMER for bøndene: «Mer du kan tilby» i admin (modules/bk/siden/kommer.tsx) og «Det som kommer» på
// /for-bonder. Én liste, så begge viser det samme. Ønskene lagres med de samme id-ene i Medusa (/store/bonde/onsker).
export const KOMMENDE = ["selvplukk", "kurs", "aapen_hage", "buketter", "butikker"] as const
export type Kommende = (typeof KOMMENDE)[number]
