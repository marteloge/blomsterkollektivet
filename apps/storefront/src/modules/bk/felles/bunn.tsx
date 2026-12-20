import Link from "next/link"

export const EPOST = "hei@blomsterkollektivet.no"

// Bunnen av siden. På forsiden står logoen som tekst, for der er man allerede.
export default function Bunn({ forside = false }: { forside?: boolean }) {
  return (
    <footer className="bunn">
      {forside ? (
        <span className="logo">Blomsterkollektivet</span>
      ) : (
        <Link className="logo" href="/">
          Blomsterkollektivet
        </Link>
      )}
      <a href={`mailto:${EPOST}`}>{EPOST}</a>
      <Link href="/om-oss">Om oss</Link>
    </footer>
  )
}
