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
      </nav>
    </header>
  )
}
