import { BondesideOffentlig } from "@lib/bk/api"
import { bondeadresse } from "@lib/bk/nettsted"
import Omtaler from "@modules/bk/bondeside/omtaler"
import { getTranslations } from "next-intl/server"

// HVA KUNDENE SIER på bondens egen nettside: snittet, fordelingen og omtalene, de samme som på siden hennes, med
// svarene. Ingen omtaler kan velges bort her heller. «Se alle» åpner siden hennes hos oss i en ny fane.
export default async function Omtalewidget({ bonde }: { bonde: BondesideOffentlig }) {
  const t = await getTranslations("innebygd")
  return (
    <div className="ib-omtaler">
      <Omtaler omtaler={bonde.omtaler} merke={bonde.merke} navn={bonde.navn} />
      {bonde.omtaler.antall > 0 && (
        <p className="ib-omtalelenke">
          <a className="ib-lenke" href={`${bondeadresse(bonde.handle)}#omtaler`} target="_blank" rel="noopener">
            {t("seOmtalene", { merke: bonde.merke })}
          </a>
        </p>
      )}
    </div>
  )
}
