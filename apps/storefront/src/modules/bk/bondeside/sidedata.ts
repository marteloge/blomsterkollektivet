import { BondesideOffentlig } from "@lib/bk/api"
import { Bilde, Bondesideinnhold } from "@lib/bk/bondeside-typer"
import { fokus } from "./lenker"
import { Na } from "./tid"

// Det delene av siden trenger felles: bonden, siden hennes, og det som er avledet av profilen når hun ikke har
// fylt ut noe eget i admin.
export type Sidedata = {
  bonde: BondesideOffentlig
  side: Bondesideinnhold
  sted: string
  ingress: string
  portrett: { src: string; fokus?: string } | null
  bilder3: Bilde[]
  na: Na
  sprak: string
}

export const lagSidedata = (bonde: BondesideOffentlig, na: Na, sprak: string): Sidedata => {
  const topp = bonde.side.topp
  return {
    bonde,
    side: bonde.side,
    sted: topp.sted || bonde.sted,
    ingress: topp.ingress || bonde.omtale || "",
    portrett: topp.bilde
      ? { src: topp.bilde.fil, fokus: fokus(topp.bilde.fokus) }
      : bonde.bilde
      ? { src: bonde.bilde, fokus: bonde.bilde_fokus ?? undefined }
      : null,
    // Uten egne bilder til logo-oppsettet brukes de tre første bildene fra gården.
    bilder3: topp.bilder3.length
      ? topp.bilder3.slice(0, 3)
      : bonde.gardsbilder.slice(0, 3).map((b) => ({ fil: b.fil, fokus: fokusFraTekst(b.fokus) })),
    na,
    sprak,
  }
}

// Gårdsbildene har fokus som tekst («50% 60%»). Bilde har det som tall.
const fokusFraTekst = (tekst: string | null): [number, number] => {
  const [x, y] = (tekst ?? "").match(/[\d.]+/g)?.map(Number) ?? []
  return [x ?? 50, y ?? 50]
}
