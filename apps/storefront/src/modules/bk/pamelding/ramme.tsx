import { BondesideOffentlig } from "@lib/bk/api"
import { skriftvariabler } from "@modules/bk/bondeside/skrifter"
import Link from "next/link"
import { CSSProperties, ReactNode } from "react"
import "styles/bondeside.css"
import "styles/pamelding.css"

// RAMMEN rundt påmeldingssidene: bondens farger og skrift, som på siden hennes (bondeside.tsx), og en lenke tilbake.
// Uten bonden (hun er borte) brukes standardfargene.

const FARGE = /^#[0-9a-f]{6}$/i

type Props = { bonde: BondesideOffentlig | null; tilbake: { href: string; tekst: string } | null; children: ReactNode }

export default function Pameldingsramme({ bonde, tilbake, children }: Props) {
  const utseende = bonde?.side.utseende
  const stil = Object.fromEntries(
    (
      [
        ["--bunn", utseende?.farger.bunn],
        ["--kort", utseende?.farger.kort],
        ["--tittelfarge", utseende?.farger.tittel],
        ["--knapp", utseende?.farger.knapp],
        ["--blekk", utseende?.farger.blekk],
      ] as const
    ).filter(([, farge]) => farge && FARGE.test(farge)),
  ) as CSSProperties
  return (
    <div
      className={`gard pside ${skriftvariabler}`}
      data-tema={utseende?.tema ?? "burgunder"}
      data-skrift={utseende?.skrift ?? "klassisk"}
      style={stil}
    >
      <main className="pside-inn">
        {tilbake && (
          <Link className="ptilbake" href={tilbake.href}>
            ← {tilbake.tekst}
          </Link>
        )}
        {children}
      </main>
    </div>
  )
}
