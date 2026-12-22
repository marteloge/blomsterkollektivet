import { finnKurs, hentBonde } from "@modules/bk/hendelse/felles"
import { kalendertekster, lagKalender } from "@modules/bk/innebygd/kalender"

// GET /bonde/<bonde>/kurs/<kurs>/kalender.ics: bare dette kurset, til «Legg i kalenderen» på kurssiden.
export async function GET(_req: Request, { params }: { params: Promise<{ handle: string; kurs: string }> }) {
  const { handle, kurs: adresse } = await params
  const bonde = await hentBonde(handle)
  const kurs = bonde ? finnKurs(bonde, decodeURIComponent(adresse)) : null
  if (!bonde || !kurs) {
    return new Response("Not found", { status: 404 })
  }
  const ics = lagKalender(bonde, await kalendertekster(bonde.merke), { kun: kurs })
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${kurs.handle}.ics"`,
      // Språket følger kundens informasjonskapsel, som bondens kalender.
      "Cache-Control": "private, max-age=900",
    },
  })
}
