import { Besokssted } from "@lib/bk/bondeside-typer"
import { klokke, middag } from "./tid"

// Åpningstidene i ord, til tabellen under «Besøk» og svaret om besøk i «Spørsmål og svar».
// t er oversetteren for navnerommet bonde.besok.

type Oversetter = (nokkel: string, verdier?: Record<string, string | number>) => string
type Formatter = { dateTime: (dato: Date, valg: { day: "numeric"; month: "long"; year?: "numeric" }) => string }

export const apningstekst = (t: Oversetter, format: Formatter, sprak: string) => {
  const stor = (tekst: string) => tekst.charAt(0).toLocaleUpperCase(sprak) + tekst.slice(1)
  const liste = new Intl.ListFormat(sprak, { type: "conjunction" })
  const dato = (d: string, medAar: boolean) =>
    format.dateTime(middag(d), { day: "numeric", month: "long", ...(medAar ? { year: "numeric" } : {}) })
  return {
    stor,
    dager: (s: Besokssted) =>
      s.dager.length === 7 ? t("hverDag") : stor(liste.format([...s.dager].sort().map((d) => t(`ukedager.${d}`)))),
    tid: (s: Besokssted) => t("kl", { fra: klokke(s.fra, sprak), til: klokke(s.til, sprak) }),
    sesong: (s: Besokssted) =>
      s.sesong_fra && s.sesong_til
        ? `${dato(s.sesong_fra, !s.hvert_aar)} – ${dato(s.sesong_til, !s.hvert_aar)}`
        : t("heleAret"),
  }
}
