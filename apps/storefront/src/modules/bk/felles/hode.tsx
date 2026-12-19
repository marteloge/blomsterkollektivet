import Link from "next/link"

// Toppen av siden: logoen og lenkene. På forsiden går lenkene til seksjonene på samme side.
// «data-hopp» lar forsiden hoppe rett til droppene uten å rulle gjennom pluggseksjonen.
export default function Hode({ forside = false }: { forside?: boolean }) {
  const anker = (id: string) => (forside ? `#${id}` : `/#${id}`)
  return (
    <header className="hode">
      {forside ? (
        <a className="logo" href="#">
          Blomsterkollektivet
        </a>
      ) : (
        <Link className="logo" href="/">
          Blomsterkollektivet
        </Link>
      )}
      <nav>
        <a href={anker("plugg")}>Pluggplanter</a>
        <a href={anker("dropp")} data-hopp={forside ? "" : undefined}>
          Dropp
        </a>
        <Link href="/blomst">Planter</Link>
        {/* Lenken er den samme enten man er logget inn eller ikke: /konto sender videre til innloggingen. */}
        <Link className="minside" href="/konto" aria-label="Min side">
          <span>Min side</span>
          {/* På mobil er det ikke plass til teksten. Da vises figuren i stedet (blaatrykk.css). */}
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <circle cx="10" cy="6.5" r="3.6" />
            <path d="M2.8 18.2c.7-3.7 3.5-5.6 7.2-5.6s6.5 1.9 7.2 5.6" strokeLinecap="round" />
          </svg>
        </Link>
      </nav>
    </header>
  )
}
