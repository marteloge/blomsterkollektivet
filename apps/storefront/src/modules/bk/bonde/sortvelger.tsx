"use client"

import { sokISorter } from "@lib/bk/bonde"
import { Sortforslag, Sortinnsending, Sorttreff, Valgbarart } from "@lib/bk/typer"
import { bildeMedRolle } from "@modules/bk/bibliotek/tekster"
import { stor } from "@modules/bk/felles/format"
import { useLocale, useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"
import { Linje, Portrett } from "./felter"
import Sortforslagsskjema from "./sortforslag"

// SORTVELGEREN i søknaden og oppsettet: søk i plantebiblioteket mens hun skriver, bondens egne forslag som venter,
// og veien til å legge til en sort som mangler. Skjemaet for det åpnes i en boks over siden, så hun ikke mister
// det hun har fylt ut (Marte 2026-12-19).
// Et søk på en hel slekt gir mange treff (Marte 2026-12-20). Treffene står derfor som små fliser, flere på hver rad,
// samlet etter serie, i en ramme som ruller for seg selv. En hel serie kan legges til med ett trykk.

// En sort hun har valgt. venter er sant når sorten ikke er godkjent i plantebiblioteket ennå.
export type Sortvalg = { art: string; sort: string; navn: string; bilde: string | null; venter: boolean }
type Nokkel = { art: string; sort: string }

// En valgt flis kan ikke trykkes. Sorter tas bort i listen under, der antallet og prisen står, så det hun har
// skrevet der, ikke blir borte ved et uhell.
type Props = {
  valgt: Set<string>
  leggTil: (valg: Sortvalg) => void
  forslag: Sortforslag[]
  arter: Valgbarart[]
}

// Søket starter når hun har skrevet så mye at treffene sier noe, og ventet et øyeblikk.
const MINST_TEGN = 2
const VENT_MS = 250

const nokkelFor = (del: Nokkel) => `${del.art}/${del.sort}`

const fraForslag = (forslag: Sortforslag): Sortvalg => ({
  art: forslag.art,
  sort: forslag.sort,
  navn: forslag.fullt_navn,
  bilde: forslag.bilde,
  venter: forslag.status !== "godkjent",
})

// tittel er navnet slik det står på flisen. I en serie er det navnet uten serien, for serien står over.
type Flis = { valg: Sortvalg; tittel: string; under: string | null }
type Gruppe = { nokkel: string; tittel: string; art: string | null; fliser: Flis[] }

// Treffene samlet etter serie, i rekkefølgen søket ga dem. Sorter uten serie samles under arten.
function iGrupper(treff: Sorttreff[]): Gruppe[] {
  const grupper = new Map<string, Gruppe>()
  for (const sort of treff) {
    const art = stor(sort.art.navn ?? sort.art.latinsk_navn)
    const nokkel = `${sort.art.handle}/${sort.serie?.handle ?? ""}`
    let gruppe = grupper.get(nokkel)
    if (!gruppe) {
      gruppe = { nokkel, tittel: sort.serie?.navn ?? art, art: sort.serie ? art : null, fliser: [] }
      grupper.set(nokkel, gruppe)
    }
    gruppe.fliser.push({
      valg: {
        art: sort.art.handle,
        sort: sort.handle,
        navn: sort.fullt_navn,
        bilde: bildeMedRolle(sort.bilder, "portrett")?.url ?? null,
        venter: false,
      },
      tittel: sort.serie ? sort.navn : sort.fullt_navn,
      under: sort.farge ? stor(sort.farge) : null,
    })
  }
  return [...grupper.values()]
}

export default function Sortvelger(props: Props) {
  const [q, settQ] = useState("")
  const [svar, settSvar] = useState<{ sorter: Sorttreff[]; antall: number } | null>(null)
  const [soker, settSoker] = useState(false)
  const [sokfeil, settSokfeil] = useState(false)
  const [forslag, settForslag] = useState(props.forslag)
  const [arter, settArter] = useState(props.arter)
  const [apen, settApen] = useState(false)
  const klokke = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sisteSok = useRef(0)
  const t = useTranslations("admin")
  const sprak = useLocale()

  useEffect(() => () => clearTimeout(klokke.current), [])

  // De godkjente finnes i plantebiblioteket, og de avviste kan ikke brukes.
  const ventende = forslag.filter((f) => f.status === "foreslatt" || f.status === "rettes")

  const skriv = (tekst: string) => {
    settQ(tekst)
    clearTimeout(klokke.current)
    const nummer = ++sisteSok.current
    const ord = tekst.trim()
    settSokfeil(false)
    if (ord.length < MINST_TEGN) {
      settSvar(null)
      settSoker(false)
      return
    }
    settSoker(true)
    klokke.current = setTimeout(async () => {
      // Kallet kan feile uten at Medusa har svart, for eksempel når nettet faller ut. Da skal ikke «Søker.» bli stående.
      const nytt = await sokISorter(ord).catch(() => null)
      // Et tregt svar på et gammelt søk skal ikke skrive over et nyere.
      if (nummer === sisteSok.current) {
        settSvar(nytt)
        settSokfeil(!nytt)
        settSoker(false)
      }
    }, VENT_MS)
  }

  const foreslatt = (nytt: Sortforslag, innsending: Sortinnsending) => {
    settForslag((alle) => [nytt, ...alle])
    // En ny art kan velges til neste sort hun foreslår.
    const nyArt = innsending.ny_art
    if (nyArt && !arter.some((a) => a.handle === nytt.art)) {
      settArter((alle) =>
        [
          ...alle,
          {
            handle: nytt.art,
            latinsk_navn: nyArt.latinsk_navn,
            navn: nyArt.navn,
            status: "foreslatt" as const,
            levetid: nyArt.levetid,
            bruk: nyArt.bruk,
            serier: [],
          },
        ].sort((a, b) => a.latinsk_navn.localeCompare(b.latinsk_navn, sprak))
      )
    }
    settApen(false)
    props.leggTil(fraForslag(nytt))
  }

  const flis = ({ valg, tittel, under }: Flis) => {
    const valgt = props.valgt.has(nokkelFor(valg))
    return (
      <li key={nokkelFor(valg)}>
        <button
          type="button"
          className="bonde-flis"
          title={valg.navn}
          aria-pressed={valgt}
          disabled={valgt}
          onClick={() => props.leggTil(valg)}
        >
          <Portrett url={valg.bilde} navn={valg.navn} pynt />
          <span className="bonde-flisnavn">
            <strong>{tittel}</strong>
            {under && <small>{under}</small>}
            {valg.venter && <small className="bonde-venter">{t("felter.venter")}</small>}
          </span>
          <span className="bonde-flismerke" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {valgt ? <path d="M3.5 8.5l3 3 6-7" strokeLinejoin="round" /> : <path d="M8 3v10M3 8h10" />}
            </svg>
          </span>
        </button>
      </li>
    )
  }

  const treff = svar?.sorter ?? []
  const grupper = iGrupper(treff)

  return (
    <div className="bonde-sok">
      <Linje tittel={t("sortvelger.sok")} hjelp={t("sortvelger.sokHjelp")}>
        <input
          type="search"
          value={q}
          maxLength={100}
          autoComplete="off"
          placeholder={t("sortvelger.sokPlassholder")}
          onChange={(e) => skriv(e.target.value)}
          onKeyDown={(e) => {
            // Enter skal ikke sende skjemaet rundt. Søket går av seg selv.
            if (e.key === "Enter") {
              e.preventDefault()
            }
          }}
        />
      </Linje>

      {/* Skjermlesere får beskjed om at det søkes, og om hvor mange treff det ble. */}
      <p className="bonde-sokesvar" role="status">
        {soker
          ? t("sortvelger.soker")
          : sokfeil
            ? t("sortvelger.sokfeil")
            : svar &&
            (svar.antall === 0
              ? t("sortvelger.ingenTreff")
              : svar.antall > treff.length
                ? t("sortvelger.viser", { vist: treff.length, antall: svar.antall })
                : t("sortvelger.treff", { antall: svar.antall }))}
      </p>
      {grupper.length > 0 && (
        <div className="bonde-trefframme">
          {grupper.map((gruppe) => {
            const ledige = gruppe.fliser.filter((f) => !props.valgt.has(nokkelFor(f.valg)))
            return (
              <div key={gruppe.nokkel} className="bonde-gruppe" role="group" aria-label={gruppe.tittel}>
                <div className="bonde-gruppehode">
                  <p>
                    <strong>{gruppe.tittel}</strong>
                    <span>
                      {[gruppe.art, t("enheter.sorter", { antall: gruppe.fliser.length })].filter(Boolean).join(" · ")}
                    </span>
                  </p>
                  {ledige.length > 1 && (
                    <button
                      type="button"
                      className="bonde-tekstknapp"
                      onClick={() => ledige.forEach((f) => props.leggTil(f.valg))}
                    >
                      {t("sortvelger.leggTilAlle", { antall: ledige.length })}
                    </button>
                  )}
                </div>
                <ul className="bonde-fliser">{gruppe.fliser.map(flis)}</ul>
              </div>
            )
          })}
        </div>
      )}

      <p className="bonde-mangler">
        {t("sortvelger.finnerIkke")}{" "}
        <button type="button" className="bonde-tekstknapp" onClick={() => settApen(true)}>
          {t("sortvelger.leggDenTil")}
        </button>
      </p>

      {ventende.length > 0 && (
        <>
          <p className="bonde-undertittel">{t("sortvelger.foreslatt")}</p>
          <ul className="bonde-fliser">
            {ventende.map((f) => flis({ valg: fraForslag(f), tittel: f.fullt_navn, under: null }))}
          </ul>
        </>
      )}

      {apen && (
        <Sortforslagsskjema
          arter={arter}
          // Det hun søkte etter uten å finne, er trolig navnet på sorten hun vil legge til.
          navn={svar?.antall === 0 ? q.trim() : ""}
          ferdig={foreslatt}
          avbryt={() => settApen(false)}
        />
      )}
    </div>
  )
}
