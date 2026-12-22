import { sortadresse } from "@lib/bk/nettsted"
import { Slektssort } from "@lib/bk/typer"
import { stor } from "@modules/bk/felles/format"
import { useTranslations } from "next-intl"
import Link from "next/link"
import Kreditering from "./kreditering"
import { bildeMedRolle, portrettAlt, stilkerAlt } from "./tekster"

type Props = {
  sort: Pick<Slektssort, "handle" | "navn" | "fullt_navn" | "farge" | "serie" | "bilder"> & {
    art?: { navn: string | null; latinsk_navn: string }
  }
  // Slektens adresse. Sortens side er /blomst/<slekt>/<sort>.
  slekt: string
  // På slektssiden står kortene under overskriftene for arten og serien.
  overskrift?: "h2" | "h3" | "h4"
  // På slektssiden er sortene gruppert etter serie, så serien står ikke på kortet.
  medSerie?: boolean
}

// En sort i plantebiblioteket. Samme kort som sortene på droppsiden, men hele kortet er en lenke til sortens side.
// Stilkene viser mest av planten, så de står i kortet når de finnes. Artens navn står bare når kortet har arten med.
export default function Sortkort({ sort, slekt, overskrift: Overskrift = "h2", medSerie = true }: Props) {
  const t = useTranslations("bibliotek")
  const stilker = bildeMedRolle(sort.bilder, "stilker")
  const bilde = stilker ?? bildeMedRolle(sort.bilder, "portrett")
  return (
    <li className="sort bib-kort">
      <div className="bilde">
        {bilde && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bilde.url}
            alt={stilker ? stilkerAlt(t, sort.fullt_navn) : portrettAlt(t, sort.fullt_navn)}
            loading="lazy"
          />
        )}
      </div>
      <div className="bib-korttekst">
        {medSerie && sort.serie && <p className="serie">{sort.serie.navn}</p>}
        <Overskrift className="bib-korttittel">
          <Link className="bib-kortlenke" href={sortadresse(slekt, sort.handle)}>
            {sort.navn}
          </Link>
        </Overskrift>
        {sort.farge && <p className="om">{stor(sort.farge)}</p>}
        {sort.art && (
          <p className="bib-artsnavn">{sort.art.navn ?? <i lang="la">{sort.art.latinsk_navn}</i>}</p>
        )}
        {bilde && <Kreditering bilder={[{ bilde, hva: stilker ? t("bilde.stilkene") : t("bilde.blomsterhodet") }]} />}
      </div>
    </li>
  )
}
