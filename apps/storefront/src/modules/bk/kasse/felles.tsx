import type { Dropp } from "@lib/bk/typer"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { kr } from "@modules/bk/felles/format"
import { useTranslations } from "next-intl"
import Link from "next/link"

// Delene kassen og kvitteringen har felles: selgeren, punktene kunden sier ja til, og blomsterhodene på brettet.

type Selgerdata = {
  merke: string
  bilde?: string | null
  bilde_fokus?: string | null
  bilde_zoom?: number | null
  firmanavn: string | null
  orgnr: string | null
  epost: string | null
  // Kassen viser stedet. Kvitteringen viser gateadressen, slik den sto i profilen da kunden bestilte.
  sted?: string | null
  adresse?: string | null
}

export function Selger({ selger, kvittering = false, mobil = false }: { selger: Selgerdata; kvittering?: boolean; mobil?: boolean }) {
  const t = useTranslations("kasse.selger")
  const felt: [string, string | null | undefined][] = [
    [t("foretak"), selger.firmanavn],
    [t("orgnr"), selger.orgnr],
    [kvittering ? t("adresse") : t("sted"), kvittering ? selger.adresse : selger.sted],
    [t("epost"), selger.epost],
  ]
  return (
    <aside className={`kasse-selger${mobil ? " mobil" : ""}`} aria-label={t("tittel")}>
      <div className="kasse-hvem">
        {selger.bilde && (
          <span className="portrett">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selger.bilde} alt="" style={utsnitt({ bilde_fokus: selger.bilde_fokus ?? null, bilde_zoom: selger.bilde_zoom ?? null })} />
          </span>
        )}
        <span>
          <b>{selger.merke}</b>
          {t("tittel")}
        </span>
      </div>
      <dl>
        {felt.map(([navn, verdi]) =>
          verdi ? (
            <div key={navn}>
              <dt>{navn}</dt>
              <dd>{verdi}</dd>
            </div>
          ) : null
        )}
      </dl>
      {/* Angrerettloven § 9 a b: om selgeren er næringsdrivende. Bare bønder med foretak kan selge i kassen (/vilkar-for-bonder),
          og organisasjonsnummeret i profilen er erklæringen. Uten det sier kassen ingenting den ikke vet. */}
      {selger.orgnr && <p className="kasse-plattform">{t("naeringsdrivende")}</p>}
      <p className="kasse-plattform">{kvittering ? t("plattformKvittering") : t("plattform")}</p>
    </aside>
  )
}

// Punktene over avkryssingen: hvem som selger, når det sendes, at prisene er med merverdiavgift, hva frakten er, om
// betalingen er en test, og lenkene til kjøpsvilkårene og personvernet (docs/kasse.md, «Vilkår»).
export function Vilkar(props: {
  merke: string
  sendes: string
  frakt: number
  test: boolean
  kvittering?: { tid: string | null }
  // Nummeret på bestillingen dette er et tillegg til. Da er det ingen ny frakt.
  tillegg?: number
}) {
  const t = useTranslations("kasse.vilkar")
  const tt = useTranslations("kasse.tillegg")
  return (
    <div className="kasse-vilkar" id="vilkar">
      <h3>{props.kvittering ? t("tittelKvittering") : t("tittel")}</h3>
      <ul>
        <li>{t("selger", { merke: props.merke })}</li>
        <li>{t("sendes", { sendes: props.sendes })}</li>
        <li>{props.tillegg ? tt("vilkar", { nummer: props.tillegg }) : t("pris", { frakt: kr(props.frakt) })}</li>
        {props.test && <li>{t("test")}</li>}
        <li>
          {t.rich("lenker", {
            vilkar: (x) => (
              <Link className="lenke" href="/vilkar" target="_blank">
                {x}
              </Link>
            ),
            personvern: (x) => (
              <Link className="lenke" href="/personvern" target="_blank">
                {x}
              </Link>
            ),
          })}
        </li>
      </ul>
      {props.kvittering?.tid && <p className="godtatt">{t("godtatt", { tid: props.kvittering.tid })}</p>}
    </div>
  )
}

// Hvor mange plugger av hver sort brettet har, med pluggene i pakkene regnet med. Rekkefølgen er sortenes i droppet.
export function hoderPaBrett(dropp: Dropp, linjer: { vare_id: string | null; antall: number }[]) {
  const antall = new Map<string, number>()
  const legg = (id: string, n: number) => antall.set(id, (antall.get(id) ?? 0) + n)
  for (const linje of linjer) {
    const pakke = dropp.pakker.find((p) => p.id === linje.vare_id)
    if (pakke) {
      pakke.innhold.forEach((i) => legg(i.vare_id, i.antall * linje.antall))
    } else if (linje.vare_id) {
      legg(linje.vare_id, linje.antall)
    }
  }
  return dropp.sorter.flatMap((sort) => (antall.has(sort.id) ? [{ sort, n: antall.get(sort.id)! }] : []))
}
