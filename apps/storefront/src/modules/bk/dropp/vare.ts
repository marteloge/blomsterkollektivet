import { Dropp, Dropppakke, Droppsort } from "@lib/bk/typer"
import { flere, kr } from "@modules/bk/felles/format"

// Det kontrollen for antall trenger å vite om en vare i droppet.

// Vis «Få igjen» fra og med så mange plugger.
export const FAA = 24

// En sort selges i hele enheter, så det som er igjen, rundes ned til nærmeste enhet.
export const maksAv = (dropp: Dropp, sort: Droppsort) => Math.floor(sort.igjen / dropp.enhet) * dropp.enhet

export const velgSort = (dropp: Dropp, sort: Droppsort, antall: number) => ({
  tekst: flere(antall, "plugg", "plugger"),
  belop: kr(antall * sort.pris),
  leggTil: `Legg til ${dropp.enhet}`,
  leggTilBelop: kr(dropp.enhet * sort.pris),
  hva: sort.fullt_navn,
  antall,
  steg: dropp.enhet,
  maks: maksAv(dropp, sort),
})

export const velgPakke = (pakke: Dropppakke, antall: number) => ({
  tekst: flere(antall, "pakke", "pakker"),
  belop: kr(antall * pakke.pris),
  leggTil: "Legg til",
  leggTilBelop: kr(pakke.pris),
  hva: `av pakken ${pakke.navn}`,
  antall,
  steg: 1,
  maks: pakke.igjen,
})

// Hodene i en pakke, ett per plugg: sorten gjentas så mange ganger som den er med.
export const hoderI = (dropp: Dropp, pakke: Dropppakke, ganger = 1) =>
  pakke.innhold.flatMap((linje) => {
    const sort = dropp.sorter.find((s) => s.id === linje.vare_id)
    return sort ? Array<Droppsort>(linje.antall * ganger).fill(sort) : []
  })

// «5 % rabatt når du har 6 plugger, 10 % fra 12.»
export const rabattekst = (dropp: Dropp) =>
  dropp.rabattrinn
    .map((trinn, i) =>
      i ? `${trinn.prosent} % fra ${trinn.fra}` : `${trinn.prosent} % rabatt når du har ${trinn.fra} plugger`
    )
    .join(", ")
