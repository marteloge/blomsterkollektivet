import "server-only"
import { getFormatter } from "next-intl/server"

// Kroner og datoer slik oversikten viser dem. Hele kroner: øre er bare støy i en oversikt.
export async function oversiktsformat(valuta: string) {
  const format = await getFormatter()
  return {
    format,
    kroner: (sum: number) =>
      format.number(sum, { style: "currency", currency: valuta.toUpperCase(), maximumFractionDigits: 0 }),
    dato: (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long", timeZone: "Europe/Oslo" }),
  }
}
