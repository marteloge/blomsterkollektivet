import { hentBondeUlest } from "@lib/bk/samtale"
import Bondehode from "@modules/bk/bonde/bondehode"
import { Metadata } from "next"
import "styles/konto.css"
import "styles/bonde.css"
import "styles/samtale.css"

// BONDENS SIDER. De har egen farge og egen topp, så bonden ser at hun er på arbeidssidene og ikke i butikken
// (Marte 2026-12-19). Toppen viser bare sidene for bonden, og veien ut til butikken og kontoen.
// Søkemotorer skal ikke inn hit.
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function Bondelayout(props: { children: React.ReactNode }) {
  return (
    <div className="bonde-omrade">
      <Bondehode ulest={await hentBondeUlest()} />
      <main className="bredde konto bonde-hoved">{props.children}</main>
    </div>
  )
}
