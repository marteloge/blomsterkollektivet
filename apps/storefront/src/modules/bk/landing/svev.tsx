import Hode, { Hodelenke } from "@modules/bk/felles/hode"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { ReactNode } from "react"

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
export function Svevhode({ hopp, aktiv }: { hopp: string; aktiv?: Hodelenke }) {
  const t = useTranslations("landing")
  return (
    <>
      <a className="hopplenke" href={hopp}>
        {t("hopp")}
      </a>
      <div className="svev svevhode">
        <span className="svev__topp" aria-hidden="true">
          <i className="blomst b-erteblomst"></i>
        </span>
        <Hode aktiv={aktiv} />
      </div>
    </>
  )
}

// tittel: overskriften, med frasen som skal stå på sin egen linje i <em>. Samme skrift og farge som resten.
// knapp: den ene handlingen i toppen. Den ruller ned på samme side og går gjennom next/link, så tilbakeknappen
// virker når man har gått videre derfra (se felles/historievakt.tsx).
export function Svevtopp(props: {
  over: string
  tittel: ReactNode
  intro: string
  knapp: { tekst: string; href: string; pil: "→" | "↓" }
}) {
  return (
    <section className="svev" aria-labelledby="tittel">
      <div className="svev__ramme">
        <div className="svev__tegninger" aria-hidden="true">
          <span className="svev__venstre">
            <i className="blomst b-blad-1"></i>
            <i className="blomst b-kosmos"></i>
            <i className="blomst b-blad-2"></i>
            <i className="blomst b-knopp"></i>
            <i className="blomst b-skabiosa"></i>
          </span>
          <span className="svev__hoyre">
            <i className="blomst b-revebjelle"></i>
            <i className="blomst b-valmue"></i>
            <i className="blomst b-kosmos-2"></i>
            <i className="blomst b-saks"></i>
          </span>
        </div>
        <div className="svev__innhold">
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
