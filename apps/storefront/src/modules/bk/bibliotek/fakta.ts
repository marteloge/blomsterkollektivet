import { Bibliotekart } from "@lib/bk/typer"
import { stor } from "@modules/bk/felles/format"
import { BRUK, cm, LEVETIDER, LYS, maneder, navnPa } from "./tekster"

export type Hoyde = { hoyde_cm_min: number | null; hoyde_cm_max: number | null }

// Sorten har bare egen høyde når den avviker fra arten. Ellers gjelder artens.
export const hoydeFor = (sort: Hoyde, art: Hoyde): Hoyde =>
  sort.hoyde_cm_min !== null || sort.hoyde_cm_max !== null ? sort : art

// Faktaene om en art, i fast rekkefølge, som par av navn og verdi. Bare radene som har en verdi.
export const artsfakta = (art: Bibliotekart, hoyde: Hoyde = art): [string, string][] =>
  (
    [
      ["Levetid", navnPa(LEVETIDER, art.levetid)],
      ["Bruk", art.bruk.map((bruk) => navnPa(BRUK, bruk)).join(", ")],
      ["Lys", art.lys.map((lys) => navnPa(LYS, lys)).join(", ")],
      ["Høyde", cm(hoyde.hoyde_cm_min, hoyde.hoyde_cm_max)],
      ["Planteavstand", cm(art.planteavstand_cm, null)],
      ["Blomstrer", stor(maneder(art.blomstring_fra, art.blomstring_til) ?? "")],
      ["Herdighet", art.herdighet],
      ["Familie", art.familie],
    ] as [string, string | null][]
  ).filter((rad): rad is [string, string] => Boolean(rad[1]))
