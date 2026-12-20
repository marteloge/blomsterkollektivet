import { Bonde } from "@lib/bk/typer"
import { CSSProperties } from "react"

// Utsnittet av portrettet bonden har valgt: fokus er object-position, zoom er en faktor.
export const utsnitt = (bonde: Pick<Bonde, "bilde_fokus" | "bilde_zoom">, zoom = bonde.bilde_zoom) =>
  ({ "--fokus": bonde.bilde_fokus ?? undefined, "--zoom": zoom ?? undefined }) as CSSProperties

// Hvem droppet er fra: portrettet i en rund ramme, merket, og hvem og hvor.
export default function Bondemerke({ bonde }: { bonde: Bonde }) {
  return (
    <div className="bonde">
      {bonde.bilde && (
        <span className="portrett">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={bonde.bilde} alt="" style={utsnitt(bonde)} />
        </span>
      )}
      <span>
        <b>{bonde.merke}</b>
        {bonde.navn}, {bonde.sted}
      </span>
    </div>
  )
}
