import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import { Metadata } from "next"
import "styles/konto.css"

// Søkemotorer har ingenting å hente på innloggingen og kontoen.
export const metadata: Metadata = { robots: { index: false, follow: false } }

// Kontosidene: innlogging og min side. Det finnes ingen skisse for dem, så de bygger på Blåtrykk.
// Bondens sider har sin egen ramme, i (bonde).
export default function Kontolayout(props: { children: React.ReactNode }) {
  return (
    <div className="konto-side">
      <Hode />
      <main className="bredde konto">{props.children}</main>
      <Bunn />
    </div>
  )
}
