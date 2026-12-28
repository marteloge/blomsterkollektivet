import type { Dropp } from "@lib/bk/typer"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { kr } from "@modules/bk/felles/format"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"

// Delene kassen og kvitteringen har felles: selgeren, punktene kunden sier ja til, og blomsterhodene på brettet.

type Selgerdata = {
  merke: string
  bilde?: string | null
  bilde_fokus?: string | null
  bilde_zoom?: number | null
  firmanavn: string | null
  orgnr: string | null
  // «MVA» etter organisasjonsnummeret når foretaket er registrert i Merverdiavgiftsregisteret.
  mva_registrert?: boolean
  epost: string | null
  // Kassen viser stedet. Kvitteringen viser gateadressen, slik den sto i profilen da kunden bestilte.
  sted?: string | null
  adresse?: string | null
}

export function Selger({ selger, kvittering = false, mobil = false }: { selger: Selgerdata; kvittering?: boolean; mobil?: boolean }) {
  const t = useTranslations("kasse.selger")
  const felt: [string, string | null | undefined][] = [
    [t("foretak"), selger.firmanavn],
    [t("orgnr"), selger.orgnr && `${selger.orgnr}${selger.mva_registrert ? " MVA" : ""}`],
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
  // Selgeren er registrert i Merverdiavgiftsregisteret. Uten: punktet sier ikke at prisene er med merverdiavgift.
  mva: boolean
  kvittering?: { tid: string | null }
  // Nummeret på bestillingen dette er et tillegg til. Da er det ingen ny frakt.
  tillegg?: number
  // Hentestedet når kunden henter selv. Da er det ingen frakt, og punktet om når det må hentes og risikoen står.
  henting?: { navn: string }
  // Punktet om avbestilling følger fasen (apps/backend/src/lib/fase.ts): før fristen gratis avbestilling fram til
  // datoen, i sluttsalget bindende med en gang. Uten frist: til bonden stenger droppet.
  avbestilling?: { fase: "ordinaer" | "sluttsalg" | null; frist_at: string | null }
}) {
  const t = useTranslations("kasse.vilkar")
  const tt = useTranslations("kasse.tillegg")
  const format = useFormatter()
  const avbestilling = props.avbestilling
  return (
    <div className="kasse-vilkar" id="vilkar">
      <h3>{props.kvittering ? t("tittelKvittering") : t("tittel")}</h3>
      <ul>
        <li>{t("selger", { merke: props.merke })}</li>
        {props.henting ? (
          <>
            <li>{t("henting", { navn: props.henting.navn, sendes: props.sendes })}</li>
            <li>{t("hentingRisiko")}</li>
          </>
        ) : (
          <li>{t("sendes", { sendes: props.sendes })}</li>
        )}
        <li>
          {props.tillegg
            ? props.henting
              ? tt(props.mva ? "vilkarHenting" : "vilkarHentingUtenMva", { nummer: props.tillegg })
              : tt(props.mva ? "vilkar" : "vilkarUtenMva", { nummer: props.tillegg })
            : props.henting
              ? t(props.mva ? "prisHenting" : "prisHentingUtenMva")
              : t(props.mva ? "pris" : "prisUtenMva", { frakt: kr(props.frakt) })}
        </li>
        {props.test && <li>{t("test")}</li>}
        {avbestilling && (
          <li>
            {avbestilling.fase === "sluttsalg"
              ? t("sluttsalg")
              : avbestilling.frist_at
                ? t("frist", {
                    frist: format.dateTime(new Date(avbestilling.frist_at), {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      timeZone: "Europe/Oslo",
                    }),
                  })
                : t("utenFrist")}
          </li>
        )}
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
