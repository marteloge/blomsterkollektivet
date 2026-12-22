// VALGENE i forespørselen, i samme rekkefølge som i skissen (design/blaatrykk/foresporsel.html). Verdiene er de samme
// som i Medusa (src/modules/foresporsel/models/felles.ts i backend). Navnene står i navnerommet foresporsel.

export const ANLEDNINGER = ["bryllup", "fest", "begravelse", "konfirmasjon", "bedrift", "gave", "selv", "annet"] as const
// De bonden kan ta. «Til meg selv» og «Annet» utelukker ingen.
export const BONDEANLEDNINGER = ["bryllup", "fest", "begravelse", "konfirmasjon", "bedrift", "gave"] as const
export const LEVERING = ["hente", "levert", "post"] as const
export const AVSTANDER = [25, 50, 150, 0] as const
export const PRODUKTER = ["buketter", "brud", "botter", "dekor", "plugg", "kurs"] as const
export const BUDSJETTER = ["under_2000", "fra_2000", "fra_5000", "fra_15000", "over_50000", "vet_ikke"] as const
export const MAKS = 5

// Bildene til produktene. Fra Unsplash, se design/assets/KILDER.md.
export const produktbilde = (produkt: string) => `/foresporsel/${produkt}.webp`

// Fargene er fargegruppene i plantebiblioteket, så de kan sammenlignes med sortene bøndene dyrker.
// «Bare sesongen» og «Overrask meg» står alene.
export const FARGER: [string, string][] = [
  ["hvit", "#FFFFFF"],
  ["gul", "#F2C94C"],
  ["oransje", "#E8833A"],
  ["rosa", "#F3A9BC"],
  ["rod", "#C8323A"],
  ["lilla", "#9567B0"],
  ["bla", "#5677C4"],
  ["gronn", "#7FA36B"],
  ["brun", "#8A5A3C"],
  ["svart", "#2B2220"],
  ["sesong", ""],
]
export const SESONG = "sesong"
export const OVERRASK = "overrask"
