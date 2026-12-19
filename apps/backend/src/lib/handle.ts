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
