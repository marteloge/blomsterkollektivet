// Admin og API-et ligger på samme adresse, og nettleseren sender med innloggingen.
export async function kall<T>(sti: string, metode = "GET", innhold?: unknown): Promise<T> {
  const svar = await fetch(sti, {
    method: metode,
    credentials: "include",
    headers: innhold ? { "content-type": "application/json" } : undefined,
    body: innhold ? JSON.stringify(innhold) : undefined,
  })
  const data = await svar.json().catch(() => ({}))
  if (!svar.ok) {
    throw new Error(data.message ?? `Noe gikk galt (${svar.status})`)
  }
  return data
}

// Samme regel som backend: adressen blir en del av lenker i butikken.
export const GYLDIG_ADRESSE = /^[a-z0-9-]+$/

export const somListe = (tekst: string) =>
  tekst
    .split(",")
    .map((ledd) => ledd.trim())
    .filter(Boolean)
