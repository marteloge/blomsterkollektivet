// Tall, datoer og flertall, slik de skrives i butikken.

// «225 kr», og «213,75 kr» når beløpet ikke er hele kroner.
export const kr = (belop: number) =>
  `${belop.toLocaleString("nb-NO", Number.isInteger(belop) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr`

export const flere = (antall: number, en: string, mange: string) => `${antall} ${antall === 1 ? en : mange}`

export const stor = (tekst: string) => tekst.charAt(0).toUpperCase() + tekst.slice(1)

// Datoer vises i norsk tid, uansett hvor serveren står.
export const dato = (tid: string | Date) =>
  new Date(tid).toLocaleDateString("nb-NO", { day: "numeric", month: "long", timeZone: "Europe/Oslo" })

const DAG = 864e5
export const dagerTil = (tid: string | Date) => Math.max(0, Math.ceil((new Date(tid).getTime() - Date.now()) / DAG))
