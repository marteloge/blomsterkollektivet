import { createHmac, timingSafeEqual } from "node:crypto"

// MELDINGER FRA RESEND (webhook). Resend signerer med Svix (https://docs.svix.com/receiving/verifying-payloads/how-manual):
// - Det som signeres, er «<svix-id>.<svix-timestamp>.<rå body>», nøyaktig slik den kom.
// - Nøkkelen er hemmeligheten fra Resend uten «whsec_», base64-dekodet. HMAC-SHA256, signaturen base64.
// - svix-signature er en liste skilt med mellomrom, «v1,<signatur>», én per nøkkel som er i bruk (ved bytte er det to).
// - Tidspunktet er sekunder. Mer enn fem minutter fra klokka vår avvises, så en gammel melding ikke kan sendes på nytt.
const TOLERANSE = 5 * 60

export type Svixhoder = { id?: string; tidspunkt?: string; signatur?: string }

export function signerSvix(hemmelighet: string, id: string, tidspunkt: string, body: string | Buffer) {
  const nokkel = Buffer.from(hemmelighet.replace(/^whsec_/, ""), "base64")
  return createHmac("sha256", nokkel).update(`${id}.${tidspunkt}.`).update(body).digest("base64")
}

export function svixStemmer(
  hemmelighet: string,
  { id, tidspunkt, signatur }: Svixhoder,
  body: string | Buffer,
  na = Date.now()
) {
  if (!id || !tidspunkt || !signatur || !/^\d+$/.test(tidspunkt)) {
    return false
  }
  if (Math.abs(na / 1000 - Number(tidspunkt)) > TOLERANSE) {
    return false
  }
  const ventet = Buffer.from(signerSvix(hemmelighet, id, tidspunkt, body))
  return signatur.split(" ").some((del) => {
    const [versjon, verdi] = del.split(",")
    const fatt = Buffer.from(verdi ?? "")
    return versjon === "v1" && fatt.length === ventet.length && timingSafeEqual(fatt, ventet)
  })
}
