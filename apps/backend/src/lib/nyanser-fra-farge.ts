import { FARGEGRUPPER, NYANSER, type Nyanse } from "../modules/plantebibliotek/models/felles"

// NYANSENE EN SORT FÅR AV FARGETEKSTEN, for sortene som fantes før nyansene kom (scripts/fyll-nyanser.ts). Ordene
// står i skriptet. Fargegruppene er fasit og endres ikke: for hver fargegruppe, i rekkefølge, tas nyansene i den
// gruppen som teksten nevner, i den rekkefølgen de står i teksten. Nevner teksten ingen, får sorten gruppens egen
// nyanse. En nyanse fra en gruppe sorten ikke har, tas ikke med. Dermed gir nyansene alltid de samme fargegruppene.
//
// Slik leses teksten:
//   - Små bokstaver. Bindestrek er mellomrom, andre tegn (komma, parentes, kolon) skiller ledd.
//   - Fra hver plass tas det lengste ordet i listen som står der. Et ord kan stå inne i et sammensatt ord
//     («aprikosrosa» gir aprikos og rosa, «sjokoladebrune» gir sjokolade og brun), og det som ikke er i listen,
//     hoppes over («kirsebærrød» gir rød). Bøyningen etter ordet hoppes over på samme måte («rødt», «grønne»).
//   - Et ord med mellomrom i listen («lys rosa») må begynne der et ord begynner og ende der et ord ender, med en
//     bøyning (t, e, tt, te) som eneste rest, og står aldri over komma. «lys rosarød» er altså ikke lys rosa.
//   - I ett og samme ord taper gruppens egen nyanse mot en annen nyanse i samme gruppe: «plommelilla» er mørk lilla,
//     «laksrosa» er laks og «burgunderrød» er burgunder. Er de i hver sin gruppe, gjelder begge: «lavendelblå» er
//     blå og lavendel, «aprikosgul» er aprikos og gul.

type Fargegruppe = (typeof FARGEGRUPPER)[number]
export type Fargeord = Record<string, Nyanse>

const BOKSTAV = /\p{L}/u
const BOYNING: Record<string, true> = { "": true, t: true, e: true, tt: true, te: true }
const erEgen = (nyanse: Nyanse) => NYANSER[nyanse] === nyanse

// Ordene i teksten med nyansen hvert treff gir, og hvilket ord i teksten treffet begynner i.
function treff(farge: string, ord: Fargeord) {
  const tekst = farge.toLowerCase().replace(/-/g, " ").replace(/[^\p{L}\s]+/gu, " | ").replace(/\s+/g, " ")
  const nokler = Object.keys(ord).sort((a, b) => b.length - a.length)
  const funnet: { nyanse: Nyanse; ordnr: number }[] = []
  let ordnr = 0
  let i = 0
  while (i < tekst.length) {
    if (tekst[i] === " ") {
      ordnr += 1
      i += 1
      continue
    }
    const ordstart = i === 0 || !BOKSTAV.test(tekst[i - 1])
    const nokkel = nokler.find((n) => {
      if (!tekst.startsWith(n, i)) {
        return false
      }
      if (!n.includes(" ")) {
        return true
      }
      const resten = tekst.slice(i + n.length).match(/^\p{L}*/u)![0]
      return ordstart && BOYNING[resten] === true
    })
    if (nokkel) {
      funnet.push({ nyanse: ord[nokkel], ordnr })
      ordnr += nokkel.split(" ").length - 1
      i += nokkel.length
    } else {
      i += 1
    }
  }
  // Gruppens egen nyanse taper mot en annen nyanse i samme gruppe i samme ord.
  return funnet.filter(
    (t) =>
      !erEgen(t.nyanse) ||
      !funnet.some((annen) => annen.ordnr === t.ordnr && !erEgen(annen.nyanse) && NYANSER[annen.nyanse] === t.nyanse)
  )
}

export function nyanserFraFarge(farge: string | null, fargegrupper: readonly Fargegruppe[], ord: Fargeord): Nyanse[] {
  const nevnt = farge ? treff(farge, ord).map((t) => t.nyanse) : []
  return [...new Set(fargegrupper)].flatMap((gruppe) => {
    const iGruppen = [...new Set(nevnt.filter((nyanse) => NYANSER[nyanse] === gruppe))]
    return iGruppen.length ? iGruppen : [gruppe]
  })
}
