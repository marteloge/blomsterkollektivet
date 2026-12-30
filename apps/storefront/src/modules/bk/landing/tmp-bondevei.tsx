import Link from "next/link"
import { CSSProperties } from "react"
import "styles/tmp-bondevei.css"

// MIDLERTIDIG (design/runde23/): forslag til veien mellom forsiden og siden for bønder (Marte 2026-12-30: «innføre
// toggle igjen? eller noe ikon nede til høyre som får bøndene over på riktig side?»). Tekstene står her på norsk og
// ikke i språkfilene, for dette er skisser. Den Marte velger, bygges ordentlig, og resten slettes.
export type Side = "kunde" | "bonde"
export type Veiutgave = "a" | "b" | "c" | "d"

const TIL = {
  // Står du på forsiden, går veien til siden for bønder, og omvendt.
  kunde: { href: "/for-bonder", spor: "Er du blomsterbonde?", kort: "For bønder", motiv: "plantespade" },
  bonde: { href: "/", spor: "Vil du kjøpe planter?", kort: "Til butikken", motiv: "potter" },
}

const tegning = (motiv: string) => ({ "--motiv": `url("/blaatrykk/jordet/${motiv}.svg")` }) as CSSProperties

// a: bryteren i toppen, over den lille linjen. Den siden man står på, er fylt.
export function Bondebryter({ side }: { side: Side }) {
  return (
    <nav className="bondevei bondevei--bryter" aria-label="Kjøpe eller selge">
      <Link href="/" aria-current={side === "kunde" ? "page" : undefined}>
        Kjøp planter
      </Link>
      <Link href="/for-bonder" aria-current={side === "bonde" ? "page" : undefined}>
        Selg planter
      </Link>
    </nav>
  )
}

// b: knapp med tegning og tekst nede til høyre. c: bare tegningen, teksten kommer når man peker. d: merkelappen.
export function Bondeknapp({ side, utgave }: { side: Side; utgave: Exclude<Veiutgave, "a"> }) {
  const til = TIL[side]
  if (utgave === "d") {
    return (
      <Link className="bondevei bondevei--lapp" href={til.href}>
        <i className="bondevei__tegning" style={tegning("merkelapp")} aria-hidden="true"></i>
        <span>{til.kort}</span>
      </Link>
    )
  }
  return (
    <Link className={`bondevei ${utgave === "b" ? "bondevei--knapp" : "bondevei--ikon"}`} href={til.href}>
      <i className="bondevei__tegning" style={tegning(til.motiv)} aria-hidden="true"></i>
      <span>{til.spor}</span>
    </Link>
  )
}
