// DET SOM KOMMER for bøndene: «Mer du kan tilby» i admin (modules/bk/siden/kommer.tsx). Ønskene lagres med de samme
// id-ene i Medusa (/store/bonde/onsker).
export const KOMMENDE = ["selvplukk", "kurs", "aapen_hage", "buketter", "butikker"] as const
export type Kommende = (typeof KOMMENDE)[number]
