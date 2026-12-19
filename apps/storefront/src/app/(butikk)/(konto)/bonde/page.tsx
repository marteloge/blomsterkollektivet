import { hentKunde, hentMinBonde } from "@lib/bk/api"
import { Droppstatus } from "@lib/bk/typer"
import { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "Bondens side" }

const STATUS: Record<Droppstatus, string> = {
  planlagt: "Planlagt",
  kommer: "Annonsert",
  apent: "Åpent",
  pakkes: "Pakkes",
  sendt: "Sendt",
}

const dato = (tid: string) => new Date(tid).toLocaleDateString("nb-NO", { day: "numeric", month: "long" })

// Bondens side: bare for kontoer som hører til en godkjent bonde. Alle andre sendes til søknaden eller svaret på den.
export default async function Bondeside() {
  const [kunde, bonde] = await Promise.all([hentKunde(), hentMinBonde()])
  if (!kunde) {
    redirect(`/logg-inn?neste=${encodeURIComponent("/bonde")}`)
  }
  if (bonde?.status !== "godkjent") {
    redirect("/konto/bli-bonde")
  }

  return (
    <div className="konto-bonde">
      <h1>{bonde.merke}</h1>
      <p className="konto-ingress">
        {bonde.navn}, {bonde.sted}
      </p>

      <section>
        <h2>Droppene dine</h2>
        {bonde.dropp.length === 0 && <p>Du har ingen dropp ennå.</p>}
        <ul className="konto-dropp">
          {bonde.dropp.map((dropp) => (
            <li key={dropp.handle}>
              <span>
                <Link className="lenke" href={`/dropp/${dropp.handle}`}>
                  {dropp.navn}
                </Link>
                <small>
                  {dropp.frist_at ? `Bestillingsfrist ${dato(dropp.frist_at)} · ` : ""}
                  Sendes {dropp.sendes.toLowerCase()}
                </small>
              </span>
              <span className="konto-lapp">{STATUS[dropp.status]}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
