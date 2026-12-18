import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import "styles/bibliotek.css"

// Plantebiblioteket: søket og sidene for hver sort. Toppen er den samme som på droppsiden,
// men uten «droppside», for den klassen gir plass i bunnen til brettlinjen som bare droppsiden har.
export default function Bibliotekslayout(props: { children: React.ReactNode }) {
  return (
    <div className="bib-side">
      <Hode />
      <main>{props.children}</main>
      <Bunn />
    </div>
  )
}
