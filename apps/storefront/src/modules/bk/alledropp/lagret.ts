import "server-only"
import { hentPlanlagtBrett } from "@lib/bk/planlagt-brett"
import { Droppkort } from "@lib/bk/typer"

// Droppene som ikke er åpnet, der leseren har lagret et brett («Planlegg brettet», lib/bk/planlagt-brett.ts). Da sier
// knappen «Fortsett på brettet ditt», som på forsiden (forside/droppliste.tsx). Brettet finnes med informasjonskapselen
// nettleseren har, eller med kontoen. Kortet skal vises selv om oppslaget feiler, så da regnes droppet som uten brett.
// Taket: ett kall til Medusa per dropp for den som er logget inn, derfor bare de første MAKS_OPPSLAG. Kommer det
// mange dropp samtidig, bør Medusa få én rute som gir alle brettene kunden har lagret.
const MAKS_OPPSLAG = 12

export async function medLagretBrett(dropp: Droppkort[]) {
  const funnet = await Promise.all(
    dropp
      .filter((d) => d.status !== "apent")
      .slice(0, MAKS_OPPSLAG)
      .map(async (d) => {
        try {
          return (await hentPlanlagtBrett(d.handle))?.linjer.length ? d.handle : null
        } catch {
          return null
        }
      })
  )
  return new Set(funnet.filter((handle): handle is string => !!handle))
}
