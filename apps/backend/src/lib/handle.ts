// Adressen til en bonde, et dropp eller en pakke lages av navnet: «Blomster i Byen» blir «blomster-i-byen».
export const tilHandle = (navn: string) =>
  navn
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/å/g, "a")
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

// Ord en bonde ikke kan få som adresse. Bondens side er /bonde/<handle> i butikken, og ordene her er sider som
// ligger, eller kan komme til å ligge, ved siden av den (/bonde/profil, /bakrommet), eller som ville forvirre
// (en bonde som heter «Alle» eller «Ny»). Listen gjelder bare nye bønder: adressen endres aldri.
export const RESERVERTE_BONDEADRESSER = [
  "admin",
  "alle",
  "bakrommet",
  "bilde",
  "bilder",
  "blomst",
  "bonde",
  "bonder",
  "d",
  "dropp",
  "innebygd",
  "kalender",
  "konto",
  "kurs",
  "ny",
  "profil",
  "selvplukk",
  "siden",
  "sorter",
  "vurderinger",
]
