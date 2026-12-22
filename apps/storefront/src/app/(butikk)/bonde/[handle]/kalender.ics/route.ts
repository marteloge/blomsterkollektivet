import { hentBondesideOffentlig } from "@lib/bk/api"
import { kalendertekster, lagKalender } from "@modules/bk/innebygd/kalender"

// GET /bonde/<bonde>/kalender.ics: kalenderen med det som skjer hos bonden, til å abonnere på eller legge inn én gang.
// Språket er det samme som på siden (valget eller domenet). En kalender som abonnerer, har ingen informasjonskapsel,
// og får språket til domenet.
export async function GET(_req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params
  const bonde = await hentBondesideOffentlig(handle)
  if (!bonde) {
    return new Response("Not found", { status: 404 })
  }
  const ics = lagKalender(bonde, await kalendertekster(bonde.merke))
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="${bonde.handle}.ics"`,
      // Språket følger kundens informasjonskapsel, så svaret kan ikke deles av en mellomlagring mellom kunder.
      "Cache-Control": "private, max-age=900",
    },
  })
}
