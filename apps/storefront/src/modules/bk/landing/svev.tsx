import Hode, { Hodelenke } from "@modules/bk/felles/hode"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { CSSProperties, ReactNode } from "react"
import { MAL, Tegnesett, Tegning } from "./jordet"

// TOPPEN «SVEV» (Marte 2026-12-29), på forsiden og på siden for bønder. Fra Svev-pakken: Svev-original.pdf er
// fasiten på stor skjerm, og referanse.html og svev.css gir mål, farger og skrift. Klassene er de samme som i
// referansen, og stilen står i styles/svev.css under .svev. De to sidene deler åpningen (designmalen Svev 5):
// samme tegninger og oppsett, hver sin overlinje, overskrift, ingress og knapp.
//
// Menyen og toppen har én felles ferskenbakgrunn, men er to deler, så overskriften står i sidens <main>:
// Svevhode står foran <main>, med menyen fra resten av butikken (felles/hode.tsx) og toppkvisten, som henger ned i
// toppen. Svevtopp er det første i <main>, med sideblomstene, overskriften og knappen.
//
// Tegningene er de samme som i Svev, men hver blomst er sitt eget element (.blomst og .b-… i blaatrykk.css), ikke
// ett bilde per side. Da vaier hver blomst i sin egen takt, og når man ruller, faller de ut én og én, hver sin vei
// (Marte 2026-12-30: «at de alle beveget seg ut on scroll på hver sin måte og ikke samlet som gruppe»). Slik var
// toppen før Svev 5. Bevegelsene står i svev.css. Tegningene er pynt og skjult for skjermlesere.
// Gloock og Manrope lastes i layouten (app/(butikk)/layout.tsx).

// hopp: stedet på siden lenken «Hopp til innholdet» går til. aktiv: siden man står på, understreket i menyen.
// topp: tegningen som henger ned fra menyen. Forsiden har kvisten med erteblomster. Siden for bønder har merkelappen
// fra blomsterjordet: kvisten er tegnet med samme tykke strek som blomstene på forsiden, og står ikke sammen med de
// tynnere tegningene der (Marte 2026-12-30: «hvorfor henger den ene blomsten igjen», «noen bilder oppe også»).
export function Svevhode(props: { hopp: string; aktiv?: Hodelenke; topp?: "erteblomst" | "merkelapp" }) {
  const { hopp, aktiv, topp = "erteblomst" } = props
  const t = useTranslations("landing")
  return (
    <>
      <a className="hopplenke" href={hopp}>
        {t("hopp")}
      </a>
      <div className="svev svevhode">
        <span className={`svev__topp svev__topp--${topp}`} aria-hidden="true">
          <i className={`blomst b-${topp}`}></i>
        </span>
        <Hode aktiv={aktiv} />
      </div>
    </>
  )
}

// TEGNINGENE i toppen. Forsiden har blomstene fra Svev, med plassen og bevegelsene i stilarkene (.b-…). Siden for
// bønder har «På blomsterjordet» (Marte 2026-12-30: «andre illustrasjoner på "for bønder" siden»): settet i
// jordet.ts, der plassen står som tall. Samme to stykker og samme bevegelser, så de to sidene deler åpningen.
const BLOMSTER = {
  venstre: ["b-blad-1", "b-kosmos", "b-blad-2", "b-knopp", "b-skabiosa"],
  hoyre: ["b-revebjelle", "b-valmue", "b-kosmos-2", "b-saks"],
}

// Tegningene i ett stykke fra jordet.ts. side er −1 til venstre og 1 til høyre: den veien faller de når man ruller.
// De øverste faller kortere enn de nederste, og hver starter litt etter den forrige (svev-fall i svev.css).
const stykke = (tegninger: Tegning[], side: -1 | 1) =>
  tegninger.map((tegning, i) => {
    const [bredde, hoyde] = MAL[tegning.motiv]
    const stil = {
      "--motiv": `url("/blaatrykk/jordet/${tegning.motiv}.svg")`,
      "--x": `${tegning.x}%`,
      "--y": `${tegning.y}%`,
      "--b": `${tegning.b}%`,
      "--ar": `${bredde} / ${hoyde}`,
      "--ox": "50%",
      "--oy": "100%",
      "--dx": `${side * (30 + i * 8)}%`,
      "--dy": `${tegning.y > 40 ? 95 : 55}%`,
      "--rot": `${side * (12 + i * 6)}deg`,
      "--d": i * 0.08,
      "--vai": `${tegning.vai}deg`,
      "--tid": `${7 + (i % 3)}s`,
    } as CSSProperties
    // Det som står utenfor sitt eget stykke, står inn mot midten, under teksten (skjules i lave vinduer, svev.css).
    const midt = tegning.x > 100 || tegning.x + tegning.b < 10
    const klasse = `blomst tegning${tegning.liten ? " pa-liten" : ""}${tegning.mobil ? " pa-mobil" : ""}${midt ? " mot-midten" : ""}`
    return <i className={klasse} style={stil} key={tegning.motiv}></i>
  })

// Målene til tegningen som står igjen på mobil, så stykket får samme form som den.
const mobilmal = (tegninger: Tegning[]) => {
  const [bredde, hoyde] = MAL[(tegninger.find((tegning) => tegning.mobil) ?? tegninger[0]).motiv]
  return { "--mobil-ar": `${bredde} / ${hoyde}` } as CSSProperties
}

// side: hvem toppen er til. Bryteren over den lille linjen går mellom forsiden («Kjøp planter») og siden for bønder
// («Selg planter»), så en bonde som lander på forsiden, finner siden sin (Marte 2026-12-30, runde 23).
// tittel: overskriften, med frasen som skal stå på sin egen linje i <em>. Samme skrift og farge som resten.
// knapp: den ene handlingen i toppen. Den ruller ned på samme side og går gjennom next/link, så tilbakeknappen
// virker når man har gått videre derfra (se felles/historievakt.tsx).
export function Svevtopp(props: {
  side: "kunde" | "bonde"
  over: string
  tittel: ReactNode
  intro: string
  knapp: { tekst: string; href: string; pil: "→" | "↓" }
  // Uten: blomstene fra Svev. Med: settet fra jordet.ts.
  tegninger?: Tegnesett
}) {
  const t = useTranslations("landing.bryter")
  const sett = props.tegninger
  return (
    <section className="svev" aria-labelledby="tittel">
      <div className="svev__ramme">
        {sett ? (
          <div className="svev__tegninger svev__jordet" aria-hidden="true">
            <span className="svev__venstre" style={mobilmal(sett.venstre)}>
              {stykke(sett.venstre, -1)}
            </span>
            <span className="svev__hoyre" style={mobilmal(sett.hoyre)}>
              {stykke(sett.hoyre, 1)}
            </span>
          </div>
        ) : (
          <div className="svev__tegninger" aria-hidden="true">
            <span className="svev__venstre">
              {BLOMSTER.venstre.map((blomst) => (
                <i className={`blomst ${blomst}`} key={blomst}></i>
              ))}
            </span>
            <span className="svev__hoyre">
              {BLOMSTER.hoyre.map((blomst) => (
                <i className={`blomst ${blomst}`} key={blomst}></i>
              ))}
            </span>
          </div>
        )}
        <div className="svev__innhold">
          <nav className="svev__bryter" aria-label={t("etikett")}>
            <Link href="/" aria-current={props.side === "kunde" ? "page" : undefined}>
              {t("kjop")}
            </Link>
            <Link href="/for-bonder" aria-current={props.side === "bonde" ? "page" : undefined}>
              {t("selg")}
            </Link>
          </nav>
          <p className="svev__over">{props.over}</p>
          <h1 className="svev__tittel" id="tittel">
            {props.tittel}
          </h1>
          <p className="svev__intro">{props.intro}</p>
          <Link className="svev__knapp" href={props.knapp.href}>
            {props.knapp.tekst} <span aria-hidden="true">{props.knapp.pil}</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
