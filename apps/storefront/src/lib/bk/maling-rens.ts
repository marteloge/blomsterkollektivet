// HVA MÅLINGEN ALDRI FÅR SE (lib/bk/maling.ts). Mange adresser i butikken er nøkkelen til noe privat: lenken i en
// e-post, en bestilling, et lagret brett. Før en hendelse sendes til PostHog, går alle adressene i den gjennom her.
// Filen har ingen avhengigheter, så reglene kan prøves uten nettleser.

// Sider som ikke måles i det hele tatt: adressen er en lenke bare én person har, eller siden er bondens admin.
// Nye sider med en nøkkel i adressen må inn her.
const UMALT = /^\/(admin|forhandsvis|samtale|pamelding|varsler|vurdering|nytt-passord|glemt-passord|innebygd)(\/|$)/

// Ledd som peker på én bestilling, én samtale eller ett brett. Siden måles, men leddet byttes ut.
const SKJULT: [RegExp, string][] = [
  [/^\/bestilling\/[^/]+/, "/bestilling/skjult"],
  [/^\/konto\/(bestillinger|meldinger)\/[^/]+/, "/konto/$1/skjult"],
  [/\/brett\/[^/]+/, "/brett/skjult"],
]

export const erUmalt = (sti: string) => UMALT.test(sti)

export const rensSti = (sti: string) => {
  const umalt = UMALT.exec(sti)
  if (umalt) {
    return `/${umalt[1]}/skjult`
  }
  return SKJULT.reduce((renset, [fra, til]) => renset.replace(fra, til), sti)
}

// En adresse hos oss mister spørringen og ankeret (der ligger nøkler som token i /nytt-passord), og stien renses.
// Adresser hos andre, som siden kunden kom fra, og alt som ikke er en adresse, går uendret gjennom.
export const rensAdresse = (verdi: string, opphav: string) => {
  if (verdi.startsWith("/") && !verdi.startsWith("//")) {
    return rensSti(new URL(verdi, opphav).pathname)
  }
  if (!verdi.startsWith("http")) {
    return verdi
  }
  let adresse: URL
  try {
    adresse = new URL(verdi)
  } catch {
    return verdi
  }
  return adresse.origin === opphav ? opphav + rensSti(adresse.pathname) : verdi
}

type Egenskaper = Record<string, unknown>

// Alle tekster renses, ikke bare de vi kjenner navnet på: PostHog legger til nye egenskaper med adresser i
// ($session_entry_url, $prev_pageview_pathname …), og de skal ikke slippe gjennom fordi listen her er gammel.
const rensAlle = (egenskaper: Egenskaper, opphav: string) => {
  for (const [navn, verdi] of Object.entries(egenskaper)) {
    if (typeof verdi === "string") {
      egenskaper[navn] = rensAdresse(verdi, opphav)
    } else if (verdi && typeof verdi === "object" && !Array.isArray(verdi)) {
      rensAlle(verdi as Egenskaper, opphav)
    }
  }
}

type Hendelse = { properties: Egenskaper; $set?: Egenskaper; $set_once?: Egenskaper }

// Svaret null betyr at hendelsen ikke sendes. `sti` er siden nettleseren står på, for hendelser uten egen sti.
export const rensHendelse = <T extends Hendelse>(hendelse: T | null, opphav: string, sti: string): T | null => {
  if (!hendelse) {
    return null
  }
  const egen = hendelse.properties.$pathname
  const side = typeof egen === "string" ? egen : sti
  if (erUmalt(side)) {
    return null
  }
  // Der et ledd skjules, kan tittelen si det samme som leddet: kvitteringen har ordrenummeret i tittelen.
  if (rensSti(side) !== side) {
    delete hendelse.properties.title
  }
  rensAlle(hendelse.properties, opphav)
  if (hendelse.$set) {
    rensAlle(hendelse.$set, opphav)
  }
  if (hendelse.$set_once) {
    rensAlle(hendelse.$set_once, opphav)
  }
  return hendelse
}
