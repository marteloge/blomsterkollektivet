import { hentBondesideOffentlig } from "@lib/bk/api"
import { lagKalender } from "@modules/bk/innebygd/kalender"
import { iOslo } from "@modules/bk/bondeside/tid"
import { getFormatter, getTranslations } from "next-intl/server"

// GET /bonde/<bonde>/kalender.ics: kalenderen med det som skjer hos bonden, til å abonnere på eller legge inn én gang.
// Språket er det samme som på siden (valget eller domenet). En kalender som abonnerer, har ingen informasjonskapsel,
// og får språket til domenet.
export async function GET(_req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params
  const bonde = await hentBondesideOffentlig(handle)
  if (!bonde) {
    return new Response("Not found", { status: 404 })
  }
  const [t, ts, format] = await Promise.all([
    getTranslations("innebygd.kalender"),
    getTranslations("bonde.skjer"),
    getFormatter(),
  ])
  const ics = lagKalender(bonde, {
    navn: t("navn", { merke: bonde.merke }),
    beskrivelse: t("beskrivelse", { merke: bonde.merke }),
    pris: ts("pris"),
    plasser: (antall) => ts("antallPlasser", { antall }),
    meldPa: (url) => t("meldPa", { url }),
    merOm: (url) => t("merOm", { url }),
    frist: (navn) => ts("frist", { navn }),
    apner: (navn) => ts("apner", { navn }),
    // Fristen er som regel ut dagen (23.59), som i det som skjer på siden.
    fristTid: (frist) =>
      iOslo(new Date(frist)).minutter >= 23 * 60 + 59
        ? ts("tilMidnatt")
        : ts("tilKl", { tid: format.dateTime(new Date(frist), { hour: "2-digit", minute: "2-digit" }) }),
    seDroppet: (url) => t("seDroppet", { url }),
  })
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="${bonde.handle}.ics"`,
      // Språket følger kundens informasjonskapsel, så svaret kan ikke deles av en mellomlagring mellom kunder.
      "Cache-Control": "private, max-age=900",
    },
  })
}
