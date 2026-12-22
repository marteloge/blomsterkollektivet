import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import { Metadata } from "next"
import "styles/varsler.css"

// Lenkene i e-postene: innstillingene uten innlogging, og siden etter avmeldingen. Ingenting her skal i søkemotorer.
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function Varslerlayout(props: { children: React.ReactNode }) {
  return (
    <div className="varsler-side">
      <Hode />
      <main className="bredde">{props.children}</main>
      <Bunn />
    </div>
  )
}
