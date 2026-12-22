import { BondesideOffentlig } from "@lib/bk/api"
import { skriftvariabler } from "@modules/bk/bondeside/skrifter"
import Link from "next/link"
import { CSSProperties, ReactNode } from "react"
import "styles/bondeside.css"
import "styles/vurdering.css"

// RAMMEN rundt vurderingssidene: bondens farger og skrift, som på siden hennes (bondeside.tsx), og en lenke tilbake.
// Uten bonden brukes standardfargene.

const FARGE = /^#[0-9a-f]{6}$/i

type Props = { bonde: BondesideOffentlig | null; tilbake: { href: string; tekst: string } | null; children: ReactNode }

export default function Vurderingsramme({ bonde, tilbake, children }: Props) {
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
    ).filter(([, farge]) => farge && FARGE.test(farge))
  ) as CSSProperties
  return (
    <div
      className={`gard vside ${skriftvariabler}`}
      data-tema={utseende?.tema ?? "burgunder"}
      data-skrift={utseende?.skrift ?? "klassisk"}
      style={stil}
    >
      <main className="vurderside">
        <div className="bredde smal">
          {tilbake && (
            <Link className="vtilbake" href={tilbake.href}>
              ← {tilbake.tekst}
            </Link>
          )}
          {children}
        </div>
      </main>
    </div>
  )
}
