import type { Context, InferTypeOf, ModulesSdkTypes } from "@medusajs/framework/types"
import { InjectManager, InjectTransactionManager, MedusaContext, MedusaService } from "@medusajs/framework/utils"
import Bondepunkt, { type Presisjon } from "./models/bondepunkt"
import Postnummerpunkt from "./models/postnummerpunkt"

type Postnummerrad = InferTypeOf<typeof Postnummerpunkt>

// Ett postnummer slik kilden gir det, før det lagres.
export type Nyttpostnummer = {
  postnummer: string
  poststed: string | null
  kommune: string | null
  lat: number
  lon: number
}

// «111 22», «DK-1050» og «1050» blir sifrene alene.
export const bareSifre = (postnummer: string) => postnummer.replace(/\D/g, "")

// Punktene regnes med seks desimaler (omtrent 10 cm). Kolonnene er real (sju sifre, omtrent en meter her), så et
// punkt regnes som uendret når det har flyttet seg mindre enn det.
const runde = (tall: number) => Math.round(tall * 1e6) / 1e6
const flyttet = (gammel: number, ny: number) => Math.abs(gammel - ny) > 2e-5

class KartService extends MedusaService({ Postnummerpunkt, Bondepunkt }) {
  protected postnummerpunktService_: ModulesSdkTypes.IMedusaInternalService<Postnummerrad>

  constructor(container: { postnummerpunktService: ModulesSdkTypes.IMedusaInternalService<Postnummerrad> }) {
    super(...arguments)
    this.postnummerpunktService_ = container.postnummerpunktService
  }

  // Punktet for et postnummer, eller null når det ikke finnes.
  @InjectManager()
  async finnPostnummer(land: string, postnummer: string, @MedusaContext() sharedContext: Context = {}) {
    const [rad] = await this.postnummerpunktService_.list(
      { land: land.toUpperCase(), postnummer: bareSifre(postnummer) },
      { take: 1 },
      sharedContext
    )
    return rad
      ? { land: rad.land, postnummer: rad.postnummer, poststed: rad.poststed, lat: rad.lat, lon: rad.lon }
      : null
  }

  // Midten av postnumrene med et poststed («Stavanger»), uansett store og små bokstaver. Uten land: det første
  // landet som har stedet, i rekkefølgen Norge, Sverige, Danmark.
  @InjectManager()
  async finnPoststed(navn: string, land?: string, @MedusaContext() sharedContext: Context = {}) {
    const rader = await this.postnummerpunktService_.list(
      { poststed: { $ilike: navn.trim().replace(/[\\%_]/g, "\\$&") }, ...(land ? { land: land.toUpperCase() } : {}) },
      {},
      sharedContext
    )
    const valgt = ["NO", "SE", "DK"].find((l) => rader.some((rad) => rad.land === l))
    const iLandet = rader.filter((rad) => rad.land === valgt)
    if (!valgt || !iLandet.length) {
      return null
    }
    return {
      land: valgt,
      poststed: iLandet[0].poststed ?? navn.trim(),
      lat: runde(iLandet.reduce((sum, rad) => sum + rad.lat, 0) / iLandet.length),
      lon: runde(iLandet.reduce((sum, rad) => sum + rad.lon, 0) / iLandet.length),
    }
  }

  // Nålene til bøndene, etter bonde_id. En bonde uten punkt er ikke med.
  async lesBondepunkter(bonde_ids: string[]) {
    const punkter = bonde_ids.length ? await this.listBondepunkts({ bonde_id: bonde_ids }) : []
    return new Map(
      punkter.map((punkt) => [
        punkt.bonde_id,
        { lat: punkt.lat, lon: punkt.lon, presisjon: punkt.presisjon as Presisjon },
      ])
    )
  }

  // Bytter ut alle postnumrene i et land med det kilden gir nå, i én transaksjon: nye legges til, endrede oppdateres,
  // og de som er borte, slettes. Gir antallet av hvert.
  @InjectManager()
  async erstattPostnumre(
    land: string,
    kilde: string,
    rader: Nyttpostnummer[],
    @MedusaContext() sharedContext: Context = {}
  ) {
    return await this.erstattPostnumre_(land, kilde, rader, sharedContext)
  }

  @InjectTransactionManager()
  protected async erstattPostnumre_(
    land: string,
    kilde: string,
    rader: Nyttpostnummer[],
    @MedusaContext() sharedContext: Context = {}
  ) {
    const finnes = new Map(
      (await this.postnummerpunktService_.list({ land }, {}, sharedContext)).map((rad) => [rad.postnummer, rad])
    )
    const na = new Date()
    const nye: Partial<Postnummerrad>[] = []
    const endrede: (Partial<Postnummerrad> & { id: string })[] = []
    const sett = new Set<string>()
    for (const rad of rader) {
      if (sett.has(rad.postnummer)) {
        continue
      }
      sett.add(rad.postnummer)
      const verdier = { ...rad, lat: runde(rad.lat), lon: runde(rad.lon), kilde }
      const gammel = finnes.get(rad.postnummer)
      if (!gammel) {
        nye.push({ ...verdier, land, oppdatert: na })
      } else if (
        flyttet(gammel.lat, verdier.lat) ||
        flyttet(gammel.lon, verdier.lon) ||
        gammel.poststed !== verdier.poststed ||
        gammel.kommune !== verdier.kommune ||
        gammel.kilde !== kilde
      ) {
        // Et nytt punkt kan ha et annet antall adresser rundt seg, så det hentes på nytt neste gang.
        endrede.push({ id: gammel.id, ...verdier, oppdatert: na, adresser: null })
      }
    }
    const borte = [...finnes.values()].filter((rad) => !sett.has(rad.postnummer)).map((rad) => rad.id)
    // I bolker, så én spørring ikke blir for stor.
    for (let i = 0; i < nye.length; i += 2000) {
      await this.postnummerpunktService_.create(nye.slice(i, i + 2000), sharedContext)
    }
    for (let i = 0; i < endrede.length; i += 2000) {
      await this.postnummerpunktService_.update(endrede.slice(i, i + 2000), sharedContext)
    }
    if (borte.length) {
      await this.postnummerpunktService_.delete(borte, sharedContext)
    }
    return { nye: nye.length, endrede: endrede.length, borte: borte.length }
  }
}

export default KartService
