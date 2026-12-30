import type { Dropp } from "@lib/bk/typer"
import { sendesetning } from "@modules/bk/dropp/levering"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { kr } from "@modules/bk/felles/format"
import { useFormatter, useLocale, useTranslations } from "next-intl"
import Link from "next/link"
import type { ReactNode } from "react"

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

// Foretaket, organisasjonsnummeret, stedet (kassen) eller gateadressen (kvitteringen) og e-posten.
function Selgerfelt({ selger, kvittering }: { selger: Selgerdata; kvittering: boolean }) {
  const t = useTranslations("kasse.selger")
  const felt: [string, string | null | undefined][] = [
    [t("foretak"), selger.firmanavn],
    [t("orgnr"), selger.orgnr && `${selger.orgnr}${selger.mva_registrert ? " MVA" : ""}`],
    [kvittering ? t("adresse") : t("sted"), kvittering ? selger.adresse : selger.sted],
    [t("epost"), selger.epost],
  ]
  return (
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
  )
}

// Selgerkortet i kvitteringen. I kassen står selgeren som første punkt i «Dette sier du ja til» (Vilkar).
export function Selger({ selger, kvittering = false }: { selger: Selgerdata; kvittering?: boolean }) {
  const t = useTranslations("kasse.selger")
  return (
    <aside className="kasse-selger" aria-label={t("tittel")}>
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
      <Selgerfelt selger={selger} kvittering={kvittering} />
      {/* Angrerettloven § 9 a b: om selgeren er næringsdrivende. Bare bønder med foretak kan selge i kassen (/vilkar-for-bonder),
          og organisasjonsnummeret i profilen er erklæringen. Uten det sier kassen ingenting den ikke vet. */}
      {selger.orgnr && <p className="kasse-plattform">{t("naeringsdrivende")}</p>}
      <p className="kasse-plattform">{kvittering ? t("plattformKvittering") : t("plattform")}</p>
    </aside>
  )
}

// Punktene over avkryssingen: hvem som selger, når det sendes, at prisene er med merverdiavgift, hva frakten er, om
// betalingen er en test, og lenkene til kjøpsvilkårene og personvernet (docs/kasse.md, «Vilkår»).
// I kassen (runde 19, design/runde19/kasse-trinn2-mobil.html) står summen øverst i boksen (sum), og den tar plassen
// til punktet om pris og frakt. Testbetalingen står i båndet over kortfeltet, så kassen sender test={false}.
// Selgeren er én linje med navn og org.nr., og et trykk viser foretaket, stedet og e-posten (selger). Kvitteringen
// sender ingen av dem: der står punktene som før, og selgerkortet står for seg.
export function Vilkar(props: {
  merke: string
  sendes: string
  frakt: number
  test: boolean
  sum?: ReactNode
  selger?: Selgerdata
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
  const tk = useTranslations("dropp.kort")
  const sprak = useLocale()
  const format = useFormatter()
  const avbestilling = props.avbestilling
  return (
    <div className="kasse-vilkar" id="vilkar">
      <h3>{props.kvittering ? t("tittelKvittering") : t("tittel")}</h3>
      {props.sum}
      <ul>
        <li>{props.selger ? <Selgerlinje selger={props.selger} /> : t("selger", { merke: props.merke })}</li>
        {props.henting ? (
          <>
            <li>{t("henting", { navn: props.henting.navn, sendes: props.sendes })}</li>
            <li>{t("hentingRisiko")}</li>
          </>
        ) : (
          // «Sendes april 2027», eller bondens egen setning (modules/bk/dropp/levering.ts).
          <li>{t("sendes", { sending: sendesetning(props.sendes, sprak, (nar) => tk("sendes", { nar })) })}</li>
        )}
        {props.tillegg ? (
          <li>
            {props.henting
              ? tt(props.mva ? "vilkarHenting" : "vilkarHentingUtenMva", { nummer: props.tillegg })
              : tt(props.mva ? "vilkar" : "vilkarUtenMva", { nummer: props.tillegg })}
          </li>
        ) : (
          !props.sum && (
            <li>
              {props.henting
                ? t(props.mva ? "prisHenting" : "prisHentingUtenMva")
                : t(props.mva ? "pris" : "prisUtenMva", { frakt: kr(props.frakt) })}
            </li>
          )
        )}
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

// Selgeren i kassen: navnet, org.nr., at selgeren er næringsdrivende og at Blomsterkollektivet er markedsplassen står
// på linjen. Foretaket, stedet og e-posten står bak et trykk, og pilen viser at linjen kan åpnes. Erstatter
// selgerkortet som sto under brettet og nederst på mobil. «Næringsdrivende» står bare med org.nr., som i Selger.
function Selgerlinje({ selger }: { selger: Selgerdata }) {
  const t = useTranslations("kasse.vilkar")
  const navn = (del: ReactNode) => <u>{del}</u>
  return (
    <details className="kasse-selgerlinje">
      <summary>
        {selger.orgnr
          ? t.rich("selgerOrgnr", { merke: selger.merke, orgnr: selger.orgnr, navn })
          : t.rich("selgerNavn", { merke: selger.merke, navn })}
        <svg className="kasse-pil" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </summary>
      <div className="kasse-selger">
        <Selgerfelt selger={selger} kvittering={false} />
      </div>
    </details>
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
