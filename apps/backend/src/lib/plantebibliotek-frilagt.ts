import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import sharp from "sharp"
import { bildeadresse, hentBilde, MAKS_PIKSLER } from "./bilder"

// FRILAGTE BILDER i plantebiblioteket: blomsten er skåret fri fra bakgrunnen, så det er gjennomsiktig rundt den.
// Oversikten legger et slikt bilde på sortens farge. Et fotografi med bakgrunn dekker i stedet hele flisen.
// Svaret lagres på bildet (plantebilde.frilagt) når det lagres eller godkjennes, så butikken slipper å lese bildet.

// En kantpiksel er gjennomsiktig når alfaen er under dette (av 255). Kantutjevningen rundt et frilagt hode gir
// halvgjennomsiktige piksler, men selve bakgrunnen er helt eller nesten helt borte.
const GJENNOMSIKTIG = 32
// Andelen av kanten som må være gjennomsiktig. Et frilagt hode som går ut over kanten et sted, har likevel det meste
// av kanten fri. Et fotografi med avrundede hjørner har bare noen få prosent.
const ANDEL = 0.2
// Kanten leses fra en nedskalert kopi. Den svarer like godt.
const SIDE = 256

// Om en merkbar del av kanten er gjennomsiktig. Pikslene er rå, rad for rad, og alfaen er den siste kanalen.
export function kantenErGjennomsiktig(piksler: Uint8Array, bredde: number, hoyde: number, kanaler: number) {
  if (!bredde || !hoyde) {
    return false
  }
  const kant: [number, number][] = []
  for (let x = 0; x < bredde; x++) {
    kant.push([x, 0])
    if (hoyde > 1) {
      kant.push([x, hoyde - 1])
    }
  }
  for (let y = 1; y < hoyde - 1; y++) {
    kant.push([0, y])
    if (bredde > 1) {
      kant.push([bredde - 1, y])
    }
  }
  const gjennomsiktige = kant.filter(([x, y]) => piksler[(y * bredde + x) * kanaler + kanaler - 1] < GJENNOMSIKTIG).length
  return gjennomsiktige / kant.length >= ANDEL
}

// Sant når bildet har alfakanal og en merkbar del av kanten er gjennomsiktig. Kaster når filen ikke er et bilde.
export async function erFrilagt(fil: Buffer) {
  const bilde = sharp(fil, { failOn: "error", limitInputPixels: MAKS_PIKSLER })
  const { hasAlpha } = await bilde.metadata()
  if (!hasAlpha) {
    return false
  }
  const { data, info } = await bilde
    .resize(SIDE, SIDE, { fit: "inside", withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return kantenErGjennomsiktig(data, info.width, info.height, info.channels)
}

// Om bildene på adressene er frilagt, per adresse. Hver adresse leses én gang, og bare ett bilde om gangen, så
// samme bilde ikke pakkes ut flere ganger og mange bilder ikke ligger utpakket i minnet samtidig. Null når det ikke
// kan avgjøres (adressen er ikke et opplastet bilde, bildet finnes ikke, kan ikke leses eller nettet svarer ikke).
// Feiler aldri, så lagringen av bildet går gjennom uansett.
export async function lesFrilagt(container: MedusaContainer, urler: string[]) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const svar = new Map<string, boolean | null>()
  for (const url of new Set(urler)) {
    try {
      // Samme vern som for kortfargen: bare bilder lastet opp hit, adressen tolket og sjekket, og grenser på tid og
      // størrelse (lib/bilder.ts).
      const adresse = bildeadresse(url)
      svar.set(url, adresse ? await erFrilagt(await hentBilde(adresse)) : null)
    } catch (e) {
      logger.warn(`Kunne ikke avgjøre om bildet er frilagt: ${url} (${e instanceof Error ? e.message : e})`)
      svar.set(url, null)
    }
  }
  return svar
}
