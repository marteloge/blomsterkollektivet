import { Dropp, Dropppakke, Droppsort } from "@lib/bk/typer"
import { useFormatter, useTranslations } from "next-intl"

// Det kontrollen for antall trenger å vite om en vare i droppet.

// Vis «Få igjen» fra og med så mange plugger.
export const FAA = 24

// FLERE BØNDER I DROPPET. Hver sort har en bonde som eier pluggene (sort.bonde), og samme sort kan stå flere ganger,
// én per bonde.
// Bonden som står ved sorten på kortet: bare når droppet har flere bønder, og ikke for en sort de har felles.
export const bondeVed = (dropp: Pick<Dropp, "medbonder">, sort: Droppsort) =>
  dropp.medbonder.length ? (sort.bonde?.merke ?? null) : null

// Navnet på sorten i lister der to linjer ellers ville vært like (brettet, kassen, innholdet i en pakke): står
// sorten flere ganger i droppet, kommer bonden bak navnet.
export const sortlinjenavn = (dropp: Pick<Dropp, "sorter">, sort: Droppsort) =>
  sort.bonde && dropp.sorter.some((s) => s.id !== sort.id && s.sort === sort.sort && s.art.handle === sort.art.handle)
    ? `${sort.fullt_navn} · ${sort.bonde.merke}`
    : sort.fullt_navn

// SALGSENHETEN. Hver sort har sin (sort.enhet): Scoop selges tre og tre, og en annen bondes sort i samme dropp kan
// selges én og én. En sort selges i hele enheter, så det som er igjen, rundes ned til nærmeste enhet.
export const maksAv = (sort: Droppsort) => Math.floor(sort.igjen / sort.enhet) * sort.enhet

// Enheten når alle sortene i droppet har den samme, ellers null. Da står den over hyllene, og ellers bare på hver sort.
export const fellesEnhet = (dropp: Pick<Dropp, "sorter">) =>
  dropp.sorter.length && dropp.sorter.every((sort) => sort.enhet === dropp.sorter[0].enhet) ? dropp.sorter[0].enhet : null

// Tekstene og formatene i droppet, på kundens språk. Beløp i hele kroner vises uten øre: «225 kr», «213,75 kr».
export function useDroppTekst() {
  const t = useTranslations("dropp")
  const format = useFormatter()
  const kr = (belop: number) =>
    format.number(belop, { style: "currency", currency: "NOK", minimumFractionDigits: Number.isInteger(belop) ? 0 : 2 })
  return { t, format, kr }
}
export type DroppTekst = ReturnType<typeof useDroppTekst>

export const velgSort = ({ t, kr }: DroppTekst, dropp: Dropp, sort: Droppsort, antall: number) => ({
  tekst: t("antall.plugger", { antall }),
  belop: kr(antall * sort.pris),
  leggTil: t("velg.leggTilAntall", { antall: sort.enhet }),
  leggTilBelop: kr(sort.enhet * sort.pris),
  hva: sortlinjenavn(dropp, sort),
  antall,
  steg: sort.enhet,
  maks: maksAv(sort),
})

export const velgPakke = ({ t, kr }: DroppTekst, pakke: Dropppakke, antall: number) => ({
  tekst: t("antall.pakker", { antall }),
  belop: kr(antall * pakke.pris),
  leggTil: t("velg.leggTil"),
  leggTilBelop: kr(pakke.pris),
  hva: t("velg.avPakken", { navn: pakke.navn }),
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
export const rabattekst = ({ t }: DroppTekst, dropp: Dropp) =>
  dropp.rabattrinn
    .map((trinn, i) => t(i ? "hyller.rabattNeste" : "hyller.rabattForste", { prosent: trinn.prosent, fra: trinn.fra }))
    .join(", ")
