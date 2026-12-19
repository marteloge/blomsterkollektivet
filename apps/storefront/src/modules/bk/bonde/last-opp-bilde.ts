// Bildene bonden laster opp, til toppen av droppet og til sortene hun foreslår. Server actions tar høyst 1 MB,
// så bildet går gjennom ruten /bonde/bilde. Kontrollen her sparer henne for å vente på et bilde som blir avvist.

export const BILDETYPER = ["image/jpeg", "image/png", "image/webp"]
const MAKS = 8 * 1024 * 1024
const MISLYKTES = "Bildet ble ikke lastet opp. Prøv igjen."

export async function lastOppBilde(fil: File): Promise<{ url: string } | { feil: string }> {
  if (!BILDETYPER.includes(fil.type)) {
    return { feil: "Bildet må være jpeg, png eller webp." }
  }
  if (fil.size > MAKS) {
    return { feil: "Bildet kan være høyst 8 MB." }
  }
  const skjema = new FormData()
  skjema.append("fil", fil)
  try {
    const svar = await fetch("/bonde/bilde", { method: "POST", body: skjema })
    const data: { url?: string; feil?: string } = await svar.json()
    return data.url ? { url: data.url } : { feil: data.feil ?? MISLYKTES }
  } catch {
    return { feil: MISLYKTES }
  }
}
