import { Bonde } from "@lib/bk/typer"
import type { useFormatter } from "next-intl"
import { CSSProperties } from "react"

// Merkene med ord, på leserens språk: «Blom i vase og Blomster i Byen». Alle steder som sier hvem et dropp er fra,
// bruker denne, så begge bøndene står når droppet har to. format er fra useFormatter eller getFormatter.
export const merkene = (format: Pick<ReturnType<typeof useFormatter>, "list">, bonder: { merke: string }[]) =>
  format.list(
    bonder.map((bonde) => bonde.merke),
    { type: "conjunction" }
  )

// Bøndene i et dropp, hovedbonden først. Et dropp kan ha medbønder som selger sammen med hovedbonden.
export const bondeneI = (dropp: { bonde: Bonde | null; medbonder: Bonde[] }) =>
  dropp.bonde ? [dropp.bonde, ...dropp.medbonder] : dropp.medbonder

// Utsnittet av portrettet bonden har valgt: fokus er object-position, zoom er en faktor.
export const utsnitt = (bonde: Pick<Bonde, "bilde_fokus" | "bilde_zoom">, zoom = bonde.bilde_zoom) =>
  ({ "--fokus": bonde.bilde_fokus ?? undefined, "--zoom": zoom ?? undefined }) as CSSProperties

// Hvem droppet er fra: portrettet i en rund ramme, merket, og hvem og hvor. Uten portrett står forbokstaven i rammen,
// som på droppkortene, så flere bønder ved siden av hverandre står likt.
export default function Bondemerke({ bonde }: { bonde: Bonde }) {
  return (
    <div className="bonde">
      {bonde.bilde ? (
        <span className="portrett">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={bonde.bilde} alt="" style={utsnitt(bonde)} />
        </span>
      ) : (
        <span className="portrett uten" aria-hidden="true">
          {bonde.merke.charAt(0)}
        </span>
      )}
      <span>
        <b>{bonde.merke}</b>
        {bonde.navn}, {bonde.sted}
      </span>
    </div>
  )
}
