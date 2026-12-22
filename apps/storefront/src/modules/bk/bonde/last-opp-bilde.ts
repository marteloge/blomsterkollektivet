// Bildene bonden laster opp, til toppen av droppet og til sortene hun foreslår. Server actions tar høyst 1 MB,
// så bildet går gjennom ruten /admin/bilde. Kontrollen her sparer henne for å vente på et bilde som blir avvist.

import { useTranslations } from "next-intl"

export const BILDETYPER = ["image/jpeg", "image/png", "image/webp"]
const MAKS = 8 * 1024 * 1024

// Feilmeldingene for nettleseren. Komponenten som laster opp, henter dem med useBildefeil.
export type Bildefeil = { feilType: string; forStort: string; mislyktes: string }

export function useBildefeil(): Bildefeil {
  const t = useTranslations("admin.bilde")
  return { feilType: t("feilType"), forStort: t("forStort"), mislyktes: t("mislyktes") }
}

export async function lastOppBilde(fil: File, tekst: Bildefeil): Promise<{ url: string } | { feil: string }> {
  if (!BILDETYPER.includes(fil.type)) {
    return { feil: tekst.feilType }
  }
  if (fil.size > MAKS) {
    return { feil: tekst.forStort }
  }
  const skjema = new FormData()
  skjema.append("fil", fil)
  try {
    const svar = await fetch("/admin/bilde", { method: "POST", body: skjema })
    const data: { url?: string; feil?: string } = await svar.json()
    return data.url ? { url: data.url } : { feil: data.feil ?? tekst.mislyktes }
  } catch {
    return { feil: tekst.mislyktes }
  }
}
