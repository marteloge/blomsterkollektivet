import { createHash } from "node:crypto"

// INNLOGGING MED LENKE, OG KOBLING TIL KONTOEN SOM FINNES. E-postadressen er identiteten. Kunden kan bevise at den er
// hennes med passord, med Google eller med en lenke på e-post (leverandøren lenke, src/modules/innlogging-lenke).
// Medusa sjekker ikke adressen når en konto lages med passord, så bare Google og lenken regnes som bevist adresse.

// Lenken virker i 15 minutter, og bare én gang (getState i auth-modulen sletter den når den leses).
export const LENKE_VARER = 15 * 60

// Nøkkelen i mellomlageret (Modules.CACHING) for nøkkelen i lenken. Bare sha256 av den lagres. POST
// /store/konto/lenke skriver den, leverandøren lenke leser den.
export const lagretLenke = (nokkel: string) =>
  `innlogging-lenke:${createHash("sha256").update(nokkel).digest("hex")}`

export type Leverandoridentitet = {
  provider: string
  entity_id: string
  user_metadata?: Record<string, unknown> | null
}

export type Identitet = {
  id: string
  app_metadata?: Record<string, unknown> | null
  provider_identities?: Leverandoridentitet[] | null
}

// Adressen en leverandøridentitet har bevist, i små bokstaver, eller null. Google: adressen i user_metadata.email
// (auth-google avviser en adresse Google ikke har bekreftet). Lenke: entity_id er adressen lenken ble sendt til.
// emailpass beviser ingenting.
export function bevistAdresse(p: Leverandoridentitet): string | null {
  if (p.provider === "google") {
    return typeof p.user_metadata?.email === "string" ? p.user_metadata.email.toLowerCase() : null
  }
  if (p.provider === "lenke") {
    return p.entity_id.toLowerCase()
  }
  return null
}

// Aktørene identiteten hører til: nøklene i app_metadata med en verdi (customer_id, user_id). En fjernet aktør står
// som null.
const aktorer = (i: Identitet) =>
  Object.entries(i.app_metadata ?? {}).flatMap(([nokkel, verdi]) => (verdi === null || verdi === undefined ? [] : [nokkel]))

// Skal passordet på kontoen gjøres ubrukelig når identiteten ny_id kobles til kunden med adressen? Gir entity_id på
// emailpass-identiteten som skal få et tilfeldig passord, eller null.
// - Bare første gang en bevist identitet kobles. En google- eller lenke-identitet koblet fra før teller bare når den
//   beviser kundens adresse (samme krav som innloggingBeviserAdressen i src/workflows/folging/felles.ts). Da er
//   passordet alt satt av den som eier adressen (eller gjort ubrukelig), og det røres ikke.
// - En emailpass-identitet som også tilhører en annen aktør (administrator: user_id), røres aldri.
// identiteter er alle identitetene koblet til kunden (app_metadata.customer_id). Den som kobles nå, teller ikke.
export function passordSomSkalGjoresUbrukelig(
  kunde_id: string,
  adresse: string,
  identiteter: Identitet[],
  ny_id: string
): string | null {
  const fraFor = identiteter.filter((i) => i.id !== ny_id && i.app_metadata?.customer_id === kunde_id)
  const alle = fraFor.flatMap((i) => (i.provider_identities ?? []).map((p) => ({ identitet: i, p })))
  if (alle.some(({ p }) => bevistAdresse(p) === adresse.toLowerCase())) {
    return null
  }
  const passord = alle.find(({ p }) => p.provider === "emailpass")
  if (!passord) {
    return null
  }
  return aktorer(passord.identitet).some((nokkel) => nokkel !== "customer_id") ? null : passord.p.entity_id
}

// En løs emailpass-identitet: bare emailpass, og ingen aktør. Gir adressen (entity_id i små bokstaver), eller null.
// POST /store/konto/koble sletter den når adressen alt har en konto (src/workflows/konto/innlogging.ts).
export function losPassordadresse(identitet: Identitet): string | null {
  const leverandorer = identitet.provider_identities ?? []
  if (!leverandorer.length || leverandorer.some((p) => p.provider !== "emailpass") || aktorer(identitet).length) {
    return null
  }
  return leverandorer[0].entity_id.toLowerCase()
}
