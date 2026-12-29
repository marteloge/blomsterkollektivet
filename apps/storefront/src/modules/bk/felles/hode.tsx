import { useTranslations } from "next-intl"
import Link from "next/link"
import Menyknapp from "./menyknapp"
import Ordmerke from "./ordmerke"

// Toppen av siden: logoen og lenkene. Alle lenkene går til andre sider, aldri til et sted på samme side: det gjør
// kapittellinjen på forsiden og på siden for bønder (modules/bk/landing/kapittellinje.tsx).
// På smale skjermer ligger lenkene bak knappen «Meny» (menyknapp.tsx, og .hode i blaatrykk.css).
// aktiv: siden man står på, så lenken dit er understreket.
// «For bønder» står i menyen fra Svev (Marte 2026-12-29). Før lå inngangen i velgeren i toppen på forsiden.
export type Hodelenke = "dropp" | "planter" | "bonder" | "forBonder"

const LENKER: [Hodelenke, string][] = [
  ["dropp", "/dropp"],
  ["planter", "/blomst"],
  ["bonder", "/bonde"],
  ["forBonder", "/for-bonder"],
]

export default function Hode({ aktiv }: { aktiv?: Hodelenke }) {
  const t = useTranslations("felles.hode")
  return (
    <header className="hode">
      <Link className="logo" href="/">
        <Ordmerke />
      </Link>
      <Menyknapp tekst={t("meny")} />
      <nav id="hovedmeny" aria-label={t("hovedmeny")}>
        {LENKER.map(([navn, sti]) => (
          <Link key={navn} href={sti} aria-current={aktiv === navn ? "page" : undefined}>
            {t(navn)}
          </Link>
        ))}
        {/* Lenken er den samme enten man er logget inn eller ikke: /konto sender videre til innloggingen. */}
        <Link className="minside" href="/konto">
          {t("minSide")}
        </Link>
      </nav>
    </header>
  )
}
