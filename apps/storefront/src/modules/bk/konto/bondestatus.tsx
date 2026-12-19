import { MinBonde } from "@lib/bk/typer"
import { EPOST } from "@modules/bk/felles/bunn"
import Link from "next/link"

// Hvor kunden står som bonde: ikke søkt, venter på svar, avvist eller godkjent.
export default function Bondestatus({ bonde }: { bonde: MinBonde | null }) {
  if (!bonde) {
    return (
      <>
        <p>Dyrker du blomster og vil selge her? Droppet står under ditt eget navn.</p>
        <p>
          <Link className="lenke" href="/konto/bli-bonde">
            Søk om å bli bonde
          </Link>
        </p>
      </>
    )
  }
  if (bonde.status === "godkjent") {
    return (
      <>
        <p>
          Du er bonde i Blomsterkollektivet som <b>{bonde.merke}</b>.
        </p>
        <p>
          <Link className="lenke" href="/bonde">
            Gå til bondens side
          </Link>
        </p>
      </>
    )
  }
  if (bonde.status === "avvist") {
    return (
      <p>
        Søknaden for <b>{bonde.merke}</b> ble ikke godkjent. Lurer du på noe, skriv til{" "}
        <a className="lenke" href={`mailto:${EPOST}`}>
          {EPOST}
        </a>
        .
      </p>
    )
  }
  return (
    <p>
      Søknaden for <b>{bonde.merke}</b> er sendt. Den blir lest av et menneske, og du ser svaret her.
    </p>
  )
}
