import { Bibliotekart } from "@lib/bk/typer"
import { stor } from "@modules/bk/felles/format"
import { cm, Formaterer, maneder, navnPa, Oversetter } from "./tekster"

export type Hoyde = { hoyde_cm_min: number | null; hoyde_cm_max: number | null }

// Sorten har bare egen høyde når den avviker fra arten. Ellers gjelder artens.
export const hoydeFor = (sort: Hoyde, art: Hoyde): Hoyde =>
  sort.hoyde_cm_min !== null || sort.hoyde_cm_max !== null ? sort : art

// «7–10 dager», «7 dager» når bare den ene grensen er satt eller de er like.
const dager = (t: Oversetter, min: number | null, max: number | null) => {
  if (min === null && max === null) {
    return null
  }
  return t("fakta.dager", { dager: min !== null && max !== null && min !== max ? `${min}–${max}` : String(min ?? max) })
}

// Faktaene om en art, i fast rekkefølge, som par av navn og verdi. Bare radene som har en verdi.
export const artsfakta = (
  t: Oversetter,
  format: Formaterer,
  art: Bibliotekart,
  hoyde: Hoyde = art
): [string, string][] =>
  (
    [
      [t("fakta.levetid"), navnPa(t, "levetid", art.levetid)],
      [t("fakta.bruk"), art.bruk.map((bruk) => navnPa(t, "bruk", bruk)).join(", ")],
      [t("fakta.lys"), art.lys.map((lys) => navnPa(t, "lys", lys)).join(", ")],
      [t("fakta.hoyde"), cm(hoyde.hoyde_cm_min, hoyde.hoyde_cm_max)],
      [t("fakta.planteavstand"), cm(art.planteavstand_cm, null)],
      [t("fakta.blomstrer"), stor(maneder(format, art.blomstring_fra, art.blomstring_til) ?? "")],
      [t("fakta.kulde"), art.kulde && navnPa(t, "kulde", art.kulde)],
      [t("fakta.vaseliv"), dager(t, art.vaseliv_dager_min, art.vaseliv_dager_max)],
      [t("fakta.herdighet"), art.herdighet],
      [t("fakta.familie"), art.familie],
    ] as [string, string | null][]
  ).filter((rad): rad is [string, string] => Boolean(rad[1]))
