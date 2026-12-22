import { Hendelse } from "@lib/bk/bondeside-typer"
import { bondeadresse } from "@lib/bk/nettsted"

// SIDENE til hendelsene. Bare kurs får en egen side, /bonde/<bonde>/kurs/<kurs>: det er det man betaler for og
// melder seg på, og det folk søker etter. Selvplukk har én side for hele sesongen, /bonde/<bonde>/selvplukk.
// Åpen hage, marked og annet står bare under «Det som skjer» på bondens side. Se docs/sidekart.md.

export const kursadresse = (bonde: string, kurs: string) =>
  `${bondeadresse(bonde)}/kurs/${encodeURIComponent(kurs)}`

export const selvplukkadresse = (bonde: string) => `${bondeadresse(bonde)}/selvplukk`

export const kalenderfil = (bonde: string, kurs: string) => `${kursadresse(bonde, kurs)}/kalender.ics`

// Siden hendelsen har, eller null når den bare står på bondens side.
export const hendelseside = (bonde: string, h: Pick<Hendelse, "type" | "handle">) =>
  h.type === "kurs" ? kursadresse(bonde, h.handle) : h.type === "selvplukk" ? selvplukkadresse(bonde) : null
