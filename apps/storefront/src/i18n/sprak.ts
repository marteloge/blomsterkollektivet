// Språkene i butikken (Marte 2026-12-21: norsk, svensk, dansk og engelsk). Se docs/teknisk-plan.md, fase 1b.
// Domenet gir landet og språket: .no er norsk, .se svensk og .dk dansk. Engelsk velges i språkvelgeren og huskes i en
// informasjonskapsel. Adressene har ikke språket i seg, så engelsk har ikke egne sider for søkemotorene.

export const SPRAK = ["nb", "sv", "da", "en"] as const
export type Sprak = (typeof SPRAK)[number]
export const STANDARDSPRAK: Sprak = "nb"

// Informasjonskapselen som husker språket kunden har valgt. Den slår domenet.
export const SPRAKKAPSEL = "sprak"

export const erSprak = (verdi: unknown): verdi is Sprak => SPRAK.includes(verdi as Sprak)

// Språkkoden Medusa bruker for oversettelsene (x-medusa-locale). Se migration-scripts/sprak-i-butikken.ts i backend.
export const MEDUSA_LOCALE: Record<Sprak, string> = {
  nb: "nb-NO",
  sv: "sv-SE",
  da: "da-DK",
  en: "en-GB",
}

// Navnet på språket, på språket selv. Brukes i språkvelgeren.
export const SPRAKNAVN: Record<Sprak, string> = {
  nb: "Norsk",
  sv: "Svenska",
  da: "Dansk",
  en: "English",
}

// Toppdomenet gir språket. Alt annet, også localhost under utvikling, er norsk.
const DOMENESPRAK: Record<string, Sprak> = { no: "nb", se: "sv", dk: "da" }

export const sprakFraVert = (vert: string | null | undefined): Sprak => {
  const tld = (vert ?? "").split(":")[0].split(".").pop()?.toLowerCase() ?? ""
  return DOMENESPRAK[tld] ?? STANDARDSPRAK
}
