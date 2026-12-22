import { bondeadresse } from "@lib/bk/nettsted"

// Adressene widgetene og kalenderen bruker. Stiene er de samme som rutene i app/.

// Delene bonden kan bygge inn på sin egen nettside: /innebygd/<bonde>/<del>.
// «omtaler»: Hva kundene sier (bolk 5).
export const WIDGETER = ["dropp", "skjer", "folg", "omtaler"] as const
export type Widget = (typeof WIDGETER)[number]

export const widgetadresse = (bonde: string, widget: Widget) => `/innebygd/${encodeURIComponent(bonde)}/${widget}`

export const kalenderadresse = (bonde: string) => `${bondeadresse(bonde)}/kalender.ics`

// Påmeldingen hos oss for én gang av en hendelse (siden lages av påmeldingen, /bonde/<bonde>/pamelding/<id>).
export const pameldingsadresse = (bonde: string, hendelse: string, dato: string) =>
  `${bondeadresse(bonde)}/pamelding/${encodeURIComponent(hendelse)}?dato=${dato}`

// Meldingen widgeten sender til siden den står på, med høyden sin, så skriptet i koden kan gi rammen riktig høyde.
export const HOYDEMELDING = "bk-innebygd-hoyde"
