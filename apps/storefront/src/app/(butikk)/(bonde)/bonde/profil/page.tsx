import Profilskjema from "@modules/bk/bonde/profilskjema"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"
import Link from "next/link"
import "styles/bondeprofil.css"

export const metadata: Metadata = { title: "Profil" }

// Profilen: det kundene ser om bonden. Hun fyller den ut selv, og kan lagre den halvferdig.
export default async function Profil() {
  const bonde = await krevBonde("/bonde/profil")
  return (
    <div className="bonde-side">
      <h1>Profilen din</h1>
      <div className="konto-ingress">
        <p>Dette ser kundene om deg på siden din og ved droppene dine.</p>
        <p>
          <Link className="lenke" href={`/bonder/${bonde.handle}`}>
            Se siden din i butikken
          </Link>
        </p>
      </div>
      <Profilskjema bonde={bonde} />
    </div>
  )
}
