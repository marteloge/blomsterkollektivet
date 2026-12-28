import { Droppkort } from "@lib/bk/typer"
import { Droppflisene } from "@modules/bk/alledropp/droppflis"
import { getTranslations } from "next-intl/server"
import { CSSProperties } from "react"

// DROPPENE. De samme kortene som på «Alle dropp» og forsiden (alledropp/droppflis.tsx): de åpne som kort, de som
// kommer som rader under. Siden er bondens, så hennes eget merke står ikke på kortene. Et dropp hun har sammen med
// andre bønder, sier hvem («Sammen med Blom i vase»), og lenken går til hovedbondens adresse.
// Butikken viser bare dropp som er planlagt, kommer eller er åpne, så tidligere dropp er ikke med.
export default async function Droppene({
  bonde,
  merke,
  navn,
  dropp,
}: {
  bonde: string
  merke: string
  navn: string
  dropp: Droppkort[]
}) {
  const t = await getTranslations("bonde.dropp")
  return (
    <section className="bredde droppene" id="dropp" aria-labelledby="dropptittel">
      <h2 id="dropptittel" data-vis>
        {t("tittel", { merke })}
      </h2>
      <p className="under" data-vis style={{ "--i": 1 } as CSSProperties}>
        {t("under", { navn })}
      </p>
      <Droppflisene dropp={dropp} bonde={bonde} />
    </section>
  )
}
