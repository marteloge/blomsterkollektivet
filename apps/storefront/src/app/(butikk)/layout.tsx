import { deling } from "@lib/bk/nettsted"
import { getBaseURL } from "@lib/util/env"
import Historievakt from "@modules/bk/felles/historievakt"
import Kapselvalg from "@modules/bk/felles/kapselvalg"
import { Metadata, Viewport } from "next"
import { NextIntlClientProvider } from "next-intl"
import { getLocale, getTranslations } from "next-intl/server"
import { Gloock, Manrope } from "next/font/google"
import "styles/blaatrykk.css"

// Blomsterkollektivets egne sider: forsiden, droppene og plantebiblioteket. De har sitt eget stilark (Blåtrykk)
// og sin egen rot, atskilt fra sidene som fulgte med Medusas startmal (stengt, i _startmal).
//
// SKRIFTENE: Gloock i overskriftene og Manrope i resten. Svev (2026-12-29) hadde Newsreader i overskriftene. Marte
// tok Gloock tilbake 2026-12-30 («Liker Gloock mye bedre»). Gloock er også skriften «klassisk» på bondens egen side.
const gloock = Gloock({ weight: "400", subsets: ["latin"], variable: "--font-gloock", display: "swap" })
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" })

// viewport-fit=cover: uten den er env(safe-area-inset-*) alltid 0 på iPhone, og linjene og arkene nederst havner bak
// hjemlinjen. Siden tegnes da også under hakket når telefonen ligger, så ytterrammene og det som står fast har
// innrykk etter de sikre sonene (se SIKRE SONER i blaatrykk.css). Zoom er ikke slått av.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("felles.meta")
  return {
    metadataBase: new URL(getBaseURL()),
    title: {
      default: t("tittel"),
      template: "%s — Blomsterkollektivet",
    },
    description: t("beskrivelse"),
    openGraph: await deling(),
    // Favikonet Villblomst (Marte 2026-12-29). SVG-en er hovedikonet. ICO-en er reserven for nettlesere uten SVG, og
    // har størrelsene oppgitt, så Chrome ikke velger den foran SVG-en. Filene ligger i public/.
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
        { url: "/favicon.svg", type: "image/svg+xml", sizes: "any" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    },
  }
}

// Kjører idet nettleseren leser siden, før noe er tegnet. Uten JavaScript skjer ingenting av dette, og alt er synlig.
//   .js:        slår på inntoningene i stilarket. En effekt ville kjørt etter hydrering, og innholdet ville blinket.
//   data-brett: på droppsiden er brettet lukket fra start, og står der kunden sist satte det (se Droppside).
// Skriptet endrer <html> før React tar over, derfor suppressHydrationWarning.
const FORSTE_TEGNING = `(function(r,p){r.classList.add("js");if(/^\\/bonde\\/[^/]+\\/dropp\\//.test(location.pathname)){r.dataset.brett="lukket";r.dataset.plass=p==="hoyre"||p==="bunn"?p:innerWidth<1280?"bunn":"hoyre"}})(document.documentElement,localStorage.getItem("bk-brett-plass"))`

// Språket kommer fra domenet eller kundens valg (src/i18n). Tekstene til komponenter i nettleseren sendes med
// NextIntlClientProvider.
export default async function Butikklayout(props: { children: React.ReactNode }) {
  const sprak = await getLocale()
  return (
    // data-scroll-behavior: siden ruller mykt (blaatrykk.css). Next slår det av mens man bytter side bare når dette
    // står her. Uten det rullet «Dropp» i menyen til bunnen av /dropp på stor skjerm (Marte 2026-12-30): Next ruller
    // hver del av siden inn etter tur, og den myke rullingen til bunnen ble aldri avbrutt.
    <html
      lang={sprak}
      className={`${gloock.variable} ${manrope.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: FORSTE_TEGNING }} />
      </head>
      <body>
        <Historievakt />
        <NextIntlClientProvider>
          {props.children}
          <Kapselvalg />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
