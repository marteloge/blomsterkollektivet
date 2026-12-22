import { useTranslations } from "next-intl"
import Link from "next/link"
import { harValg, medFarge, medLevetid, medSerie, Soketilstand } from "./sok"
import { FARGER, LEVETIDER, navnPa } from "./tekster"

type Verdi = { value: string; count: number }

export type Fasetter = { farge: Verdi[]; serie: Verdi[]; levetid: Verdi[] }

type Gruppe = {
  id: string
  tittel: string
  verdier: Verdi[]
  aktive: string[]
  navn: (verdi: string) => string
  lenke: (verdi: string) => string
}

// Et valgt filter skal alltid kunne tas bort, også når søket ellers ikke gir treff med det.
const medAktive = (verdier: Verdi[], aktive: string[]) => [
  ...verdier,
  ...aktive.filter((aktiv) => !verdier.some((verdi) => verdi.value === aktiv)).map((value) => ({ value, count: 0 })),
]

// Kjente verdier i fast rekkefølge (fargene som i regnbuen, levetid fra kortest til lengst), ukjente til slutt.
const iRekkefolge = (verdier: Verdi[], rekkefolge: string[]) => {
  const plass = (verdi: string) => (rekkefolge.includes(verdi) ? rekkefolge.indexOf(verdi) : rekkefolge.length)
  return [...verdier].sort((a, b) => plass(a.value) - plass(b.value))
}

// Filtrene er lenker som slår en verdi av og på i adressen, så de virker uten JavaScript.
// En gruppe med bare én verdi og ingenting valgt, snevrer ikke inn noe, så den vises ikke.
export default function Filtre({ tilstand, fasetter }: { tilstand: Soketilstand; fasetter: Fasetter }) {
  const t = useTranslations("bibliotek")
  const alle: Gruppe[] = [
    {
      id: "farge",
      tittel: t("filter.farge"),
      verdier: iRekkefolge(medAktive(fasetter.farge, tilstand.farge), FARGER),
      aktive: tilstand.farge,
      navn: (verdi) => navnPa(t, "farge", verdi),
      lenke: (verdi) => medFarge(tilstand, verdi),
    },
    {
      id: "serie",
      tittel: t("filter.serie"),
      verdier: medAktive(fasetter.serie, tilstand.serie ? [tilstand.serie] : []),
      aktive: tilstand.serie ? [tilstand.serie] : [],
      navn: (verdi) => verdi,
      lenke: (verdi) => medSerie(tilstand, verdi),
    },
    {
      id: "levetid",
      tittel: t("filter.levetid"),
      verdier: iRekkefolge(medAktive(fasetter.levetid, tilstand.levetid ? [tilstand.levetid] : []), LEVETIDER),
      aktive: tilstand.levetid ? [tilstand.levetid] : [],
      navn: (verdi) => navnPa(t, "levetid", verdi),
      lenke: (verdi) => medLevetid(tilstand, verdi),
    },
  ]
  const grupper = alle.filter((gruppe) => gruppe.verdier.length > 1 || gruppe.aktive.length > 0)

  if (!grupper.length && !harValg(tilstand)) {
    return null
  }

  return (
    <div className="bib-filtre">
      {grupper.map((gruppe) => (
        <div className="bib-gruppe" key={gruppe.id}>
          <p className="bib-filtertittel" id={`bib-filter-${gruppe.id}`}>
            {gruppe.tittel}
          </p>
          <ul className="bib-valg" aria-labelledby={`bib-filter-${gruppe.id}`}>
            {gruppe.verdier.map((verdi) => (
              <li key={verdi.value}>
                <Link
                  href={gruppe.lenke(verdi.value)}
                  scroll={false}
                  aria-current={gruppe.aktive.includes(verdi.value) ? "true" : undefined}
                >
                  {gruppe.navn(verdi.value)}
                  <span className="bib-tall">{verdi.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {harValg(tilstand) && (
        <p>
          <Link className="lenke bib-nullstill" href="/blomst" scroll={false}>
            {t("sok.nullstill")}
          </Link>
        </p>
      )}
    </div>
  )
}
