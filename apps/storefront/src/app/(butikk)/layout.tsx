import { DELING } from "@lib/bk/nettsted"
import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Gloock, Manrope } from "next/font/google"
import "styles/blaatrykk.css"

// Blomsterkollektivets egne sider: forsiden, droppene og plantebiblioteket. De har sitt eget stilark (Blåtrykk)
// og sin egen rot, atskilt fra sidene som fulgte med Medusas startmal i (starter).
const gloock = Gloock({ weight: "400", subsets: ["latin"], variable: "--font-gloock", display: "swap" })
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: {
    default: "Blomsterkollektivet — planter og blomster fra blomsterbønder",
    template: "%s — Blomsterkollektivet",
  },
  description: "En felles nettbutikk der blomsterbønder selger pluggplanter og blomster til hager i hele Norge.",
  openGraph: DELING,
}

// Kjører idet nettleseren leser siden, før noe er tegnet. Uten JavaScript skjer ingenting av dette, og alt er synlig.
//   .js:        slår på inntoningene i stilarket. En effekt ville kjørt etter hydrering, og innholdet ville blinket.
//   data-brett: på droppsiden er brettet lukket fra start, og står der kunden sist satte det (se Droppside).
// Skriptet endrer <html> før React tar over, derfor suppressHydrationWarning.
const FORSTE_TEGNING = `(function(r,p){r.classList.add("js");if(location.pathname.indexOf("/dropp/")===0){r.dataset.brett="lukket";r.dataset.plass=p==="hoyre"||p==="bunn"?p:innerWidth<1280?"bunn":"hoyre"}})(document.documentElement,localStorage.getItem("bk-brett-plass"))`

export default function Butikklayout(props: { children: React.ReactNode }) {
  return (
    <html lang="nb" className={`${gloock.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: FORSTE_TEGNING }} />
      </head>
      <body>{props.children}</body>
    </html>
  )
}
