import { BondesideOffentlig } from "@lib/bk/api"
import { bondeadresse } from "@lib/bk/nettsted"
import { skriftvariabler } from "@modules/bk/bondeside/skrifter"
import { getTranslations } from "next-intl/server"
import { CSSProperties } from "react"
import Hoydemaler from "./hoydemaler"

// RAMMEN rundt en widget. Fargene og skriften fra bondens side, slik Medusa gir dem: uten Pro er egne farger
// allerede byttet ut med det nærmeste forslaget (sideForNiva i backend). Uten Pro står «Gjennom Blomsterkollektivet»
// nederst, som lenke til siden hennes hos oss.

const FARGE = /^#[0-9a-f]{6}$/i

export default async function Widgetramme({ bonde, children }: { bonde: BondesideOffentlig; children: React.ReactNode }) {
  const t = await getTranslations("innebygd")
  const { tema, skrift, farger } = bonde.side.utseende
  // Bare gyldige hex-farger slipper gjennom til stilen.
  const stil = Object.fromEntries(
    (
      [
        ["--bunn", farger.bunn],
        ["--kort", farger.kort],
        ["--tittelfarge", farger.tittel],
        ["--knapp", farger.knapp],
        ["--blekk", farger.blekk],
      ] as const
    ).filter(([, farge]) => FARGE.test(farge))
  ) as CSSProperties

  return (
    <Hoydemaler className={`innebygd ${skriftvariabler}`} data-tema={tema} data-skrift={skrift} style={stil}>
      {children}
      {!bonde.uten_merke && (
        <p className="ib-merke">
          <a href={bondeadresse(bonde.handle)} target="_blank" rel="noopener">
            {t("gjennom")}
          </a>
        </p>
      )}
    </Hoydemaler>
  )
}
