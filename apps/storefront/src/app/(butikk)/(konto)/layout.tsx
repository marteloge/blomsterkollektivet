import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import "styles/konto.css"

// Kontosidene: innlogging, min side og bondens side. Det finnes ingen skisse for dem, så de bygger på Blåtrykk.
export default function Kontolayout(props: { children: React.ReactNode }) {
  return (
    <div className="konto-side">
      <Hode />
      <main className="bredde konto">{props.children}</main>
      <Bunn />
    </div>
  )
}
