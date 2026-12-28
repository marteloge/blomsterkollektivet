import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import sharp from "sharp"
import { erOpplastet } from "./bilder"

// FRILAGTE BILDER i plantebiblioteket: blomsten er skåret fri fra bakgrunnen, så det er gjennomsiktig rundt den.
// Oversikten legger et slikt bilde på sortens farge. Et fotografi med bakgrunn dekker i stedet hele flisen.
// Svaret lagres på bildet (plantebilde.frilagt) når det lagres eller godkjennes, så butikken slipper å lese bildet.

// En kantpiksel er gjennomsiktig når alfaen er under dette (av 255). Kantutjevningen rundt et frilagt hode gir
// halvgjennomsiktige piksler, men selve bakgrunnen er helt eller nesten helt borte.
const GJENNOMSIKTIG = 32
// Andelen av kanten som må være gjennomsiktig. Et frilagt hode som går ut over kanten et sted, har likevel det meste
// av kanten fri. Et fotografi med avrundede hjørner har bare noen få prosent.
const ANDEL = 0.2
// Kanten leses fra en nedskalert kopi. Den svarer like godt, og et bilde på mange megapiksler pakkes ikke ut i minnet.
const SIDE = 256
// Bildene i biblioteket er under 8 MB (lib/bilder.ts). Det som er større, er ikke et av dem.
const MAKS = 8 * 1024 * 1024
const VENT_MS = 10_000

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
  const bilde = sharp(fil, { failOn: "error" })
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

// Adressen bildet hentes fra, eller null når det ikke skal hentes. Bare bilder i fillageret og i butikken selv
// hentes (samme regel som for bildene som vises, erOpplastet). Ellers kunne den som legger inn et bilde, fått
// serveren til å hente hva som helst, også adresser på det interne nettet. Bildene som kom med biblioteket, ligger
// i butikken (/bibliotek/…).
export function adresseTilBilde(url: string, butikk: string) {
  if (!erOpplastet(url)) {
    return null
  }
  return url.startsWith("/") ? new URL(url, butikk).toString() : url
}

// Om bildet på adressen er frilagt. Null når det ikke kan avgjøres (adressen er ikke vår, bildet finnes ikke, kan
// ikke leses eller nettet svarer ikke). Feiler aldri, så lagringen av bildet går gjennom uansett.
export async function lesFrilagt(container: MedusaContainer, url: string): Promise<boolean | null> {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const butikk = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE).admin.storefrontUrl
  const adresse = butikk ? adresseTilBilde(url, butikk) : null
  if (!adresse) {
    return null
  }
  try {
    // Videresendinger følges ikke. De kunne ført hvor som helst.
    const svar = await fetch(adresse, { redirect: "error", signal: AbortSignal.timeout(VENT_MS) })
    if (!svar.ok || Number(svar.headers.get("content-length")) > MAKS) {
      logger.warn(`Kunne ikke avgjøre om bildet er frilagt (${svar.status}): ${adresse}`)
      return null
    }
    const fil = Buffer.from(await svar.arrayBuffer())
    return fil.length > MAKS ? null : await erFrilagt(fil)
  } catch (e) {
    logger.warn(`Kunne ikke avgjøre om bildet er frilagt: ${adresse} (${e instanceof Error ? e.message : e})`)
    return null
  }
}
