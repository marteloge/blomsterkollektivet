"use client"

import type { Dyrker, Dyrkersort } from "@lib/bk/forside"
import { bondeadresse, droppadresse, sortadresse } from "@lib/bk/nettsted"
import type { Fargegruppe } from "@lib/bk/typer"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { FormEvent, useMemo, useRef, useState } from "react"

// HVEM DYRKER FAVORITTEN DIN? Fra design/runde13/anbefalt (index.html og skript.js): sortene som en klynge
// blomsterhoder, søket over, og kortet for sorten som er valgt, med bøndene som dyrker den. Søket filtrerer klyngen
// her i nettleseren (navn, slekt, farge og bonde). Uten skript går skjemaet til søket i plantebiblioteket (/blomst?q=).
// sorter: bare sortene med blomsterhode, i rekkefølgen fra Medusa (de som noen dyrker, først).

// Fargene i fast rekkefølge, som i plantebiblioteket. Bare de sortene har, blir knapper.
const FARGER: Fargegruppe[] = ["hvit", "gul", "oransje", "rosa", "rod", "lilla", "bla", "gronn", "brun", "svart"]
// Så mange bønder står i kortet. Resten finnes på siden til sorten.
const MAKS_BONDER = 4

// Små bokstaver uten aksenter, delt i ord. æ, ø og å står som de er.
const ord = (tekst: string) =>
  tekst
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)

// Avstanden mellom to ord (Levenshtein), for skrivefeil. Brukes bare når ingenting passer direkte.
const avstand = (a: string, b: string) => {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let forrige = d[0]
    d[0] = i
    for (let j = 1; j <= b.length; j++) {
      const t = d[j]
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, forrige + (a[i - 1] === b[j - 1] ? 0 : 1))
      forrige = t
    }
  }
  return d[b.length]
}

// Hvert søkeord må passe ett av ordene til sorten: som begynnelsen, inni (fra fire bokstaver), eller med en
// skrivefeil eller to når slakk er på.
const passer = (sortord: string[], sokeord: string[], slakk: boolean) =>
  sokeord.every((q) =>
    sortord.some(
      (w) =>
        w.startsWith(q) ||
        (q.length > 3 && w.includes(q)) ||
        (slakk &&
          q.length >= 4 &&
          Math.min(avstand(q, w), avstand(q, w.slice(0, q.length))) <= (q.length >= 7 ? 2 : 1))
    )
  )

const Ansikt = ({ bonde }: { bonde: Dyrker }) =>
  bonde.bilde ? (
    <span className="ansikt">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={bonde.bilde} alt="" loading="lazy" style={utsnitt(bonde)} />
    </span>
  ) : (
    <span className="ansikt tegnet">
      <i className="m-anemone"></i>
    </span>
  )

export default function HvemDyrker({ sorter }: { sorter: Dyrkersort[] }) {
  const t = useTranslations("forside.planter")
  const fargenavn = useTranslations("bibliotek.verdi.farge")
  const [sok, settSok] = useState("")
  const [farge, settFarge] = useState<Fargegruppe | "">("")
  const [valgt, settValgt] = useState(sorter[0]?.handle ?? "")
  const kort = useRef<HTMLElement>(null)
  const felt = useRef<HTMLInputElement>(null)

  const farger = FARGER.filter((gruppe) => sorter.some((sort) => sort.fargegrupper.includes(gruppe)))
  const sortord = useMemo(
    () =>
      new Map(
        sorter.map((sort) => [
          sort.handle,
          ord(
            [
              sort.fullt_navn,
              sort.farge ?? "",
              sort.slekt.navn,
              ...sort.fargegrupper.map((gruppe) => fargenavn(gruppe)),
              ...sort.bonder.map((bonde) => bonde.merke),
            ].join(" ")
          ),
        ])
      ),
    [sorter, fargenavn]
  )

  const { treff, ligner } = useMemo(() => {
    const sokeord = ord(sok)
    const iFarge = (sort: Dyrkersort) => !farge || sort.fargegrupper.includes(farge)
    const finn = (slakk: boolean) =>
      sorter.filter((sort) => iFarge(sort) && passer(sortord.get(sort.handle)!, sokeord, slakk))
    const direkte = finn(false)
    if (direkte.length || !sokeord.length) {
      return { treff: direkte, ligner: false }
    }
    const slakke = finn(true)
    return { treff: slakke, ligner: slakke.length > 0 }
  }, [sok, farge, sorter, sortord])

  // Står den valgte sorten ikke blant treffene, vises den første som traff.
  const vist = treff.find((sort) => sort.handle === valgt) ?? treff[0] ?? sorter.find((sort) => sort.handle === valgt)

  // På mobil står kortet under klyngen. Det rulles fram bare hvis det ikke synes.
  const visKortet = () => {
    const boks = kort.current?.getBoundingClientRect()
    if (boks && innerWidth <= 900 && (boks.top > innerHeight - 120 || boks.bottom < 60)) {
      const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches
      kort.current!.scrollIntoView({ block: "nearest", behavior: rolig ? "auto" : "smooth" })
    }
  }

  const sendSok = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (treff[0]) {
      settValgt(treff[0].handle)
      requestAnimationFrame(visKortet)
    }
  }

  // Forslagene når ingenting passer: slektene og fargene sortene har.
  const forslag = [...new Set(sorter.map((sort) => sort.slekt.navn.toLowerCase()))]
    .concat(farger.map((gruppe) => fargenavn(gruppe).toLowerCase()))
    .slice(0, 3)
  const ordet = sok.trim() || (farge ? fargenavn(farge).toLowerCase() : "")
  // Eksempelet i søkefeltet: fargen flest sorter har, og den første slekten.
  const vanligst = [...farger].sort(
    (a, b) =>
      sorter.filter((sort) => sort.fargegrupper.includes(b)).length -
      sorter.filter((sort) => sort.fargegrupper.includes(a)).length
  )[0]
  const eksempel = {
    farge: vanligst ? fargenavn(vanligst).toLowerCase() : "",
    slekt: sorter[0]?.slekt.navn.toLowerCase() ?? "",
  }

  // Droppet ligger under bonden som har det (droppadresse i lib/bk/nettsted.ts).
  const medDropp = vist?.bonder.find((bonde) => bonde.dropp)
  const droppet = medDropp?.dropp

  return (
    <div className="bibliotek">
      <form className="sokefelt" role="search" action="/blomst" onSubmit={sendSok}>
        <label htmlFor="sokeord">{t("sokEtikett")}</label>
        <div className="sokrad">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            ref={felt}
            id="sokeord"
            name="q"
            type="search"
            placeholder={t("sokPlassholder", eksempel)}
            autoComplete="off"
            spellCheck={false}
            value={sok}
            onChange={(e) => settSok(e.target.value)}
          />
        </div>
        {farger.length > 1 && (
          <div className="farger" role="group" aria-label={t("farge")}>
            <button type="button" aria-pressed={farge === ""} onClick={() => settFarge("")}>
              {t("alle")}
            </button>
            {farger.map((gruppe) => (
              <button key={gruppe} type="button" aria-pressed={farge === gruppe} onClick={() => settFarge(gruppe)}>
                {fargenavn(gruppe)}
              </button>
            ))}
          </div>
        )}
      </form>

      <div className="bibliotekinn" data-vis="">
        <div className="treffdel">
          <p className="antall" aria-live="polite">
            {!treff.length
              ? t("ingenTreff")
              : ligner
                ? t("ligner", { antall: treff.length, ord: sok.trim() })
                : t("antall", { antall: treff.length })}
          </p>
          <ul className="treffliste" hidden={!treff.length}>
            {sorter.map((sort) => (
              <li key={sort.handle} hidden={!treff.includes(sort)}>
                <button
                  type="button"
                  className="treff"
                  aria-pressed={sort.handle === vist?.handle}
                  onClick={() => {
                    settValgt(sort.handle)
                    requestAnimationFrame(visKortet)
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sort.portrett!} alt="" loading="lazy" />
                  <b>{sort.fullt_navn}</b>
                  {sort.farge && <span>{sort.farge}</span>}
                </button>
              </li>
            ))}
          </ul>
          {!treff.length && (
            <div className="ingentreff">
              <p>{t.rich("ingenPasser", { ord: ordet, b: (del) => <b>{del}</b> })}</p>
              <div className="forslag">
                {forslag.map((ett) => (
                  <button
                    key={ett}
                    type="button"
                    onClick={() => {
                      settSok(ett)
                      settFarge("")
                      felt.current?.focus()
                    }}
                  >
                    {ett}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {vist && (
          <aside className="sortkort" ref={kort} aria-live="polite" aria-label={t("hvemDyrker")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={vist.handle}
              className="sortbilde"
              src={vist.portrett!}
              alt={vist.farge ? `${vist.fullt_navn}, ${vist.farge}` : vist.fullt_navn}
            />
            <h3>{vist.fullt_navn}</h3>
            <p className="sortom">
              {[vist.farge && vist.farge.charAt(0).toUpperCase() + vist.farge.slice(1), vist.slekt.navn]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {vist.bonder.length ? (
              <>
                <p className="dyrkes">{t("dyrkesAv")}</p>
                <ul className="dyrkere">
                  {vist.bonder.slice(0, MAKS_BONDER).map((bonde) => (
                    <li key={bonde.handle}>
                      <Link className="pil" href={bondeadresse(bonde.handle)}>
                        <Ansikt bonde={bonde} />
                        <span>
                          <b>{bonde.merke}</b>
                          {bonde.navn}, {bonde.sted}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {droppet && (
                  <p className="sortneste">
                    <Link className="pil" href={droppadresse(medDropp?.handle, droppet.handle)}>
                      {t(droppet.status === "apent" ? "iDroppet" : "kommerIDroppet", { navn: droppet.navn })}
                    </Link>
                  </p>
                )}
                {(!droppet || vist.bonder.length > MAKS_BONDER) && (
                  <p className="sortneste">
                    <Link className="pil" href={sortadresse(vist.slekt.handle, vist.handle)}>
                      {vist.bonder.length > MAKS_BONDER
                        ? t("flere", { antall: vist.bonder.length - MAKS_BONDER })
                        : t("seSorten", { navn: vist.fullt_navn })}
                    </Link>
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="dyrkes">{t("ingenDyrker")}</p>
                <p className="ingenbonde">{t("folgTekst")}</p>
                <p className="sortneste">
                  <Link className="pil" href={sortadresse(vist.slekt.handle, vist.handle)}>
                    {t("folgLenke", { navn: vist.fullt_navn })}
                  </Link>
                </p>
              </>
            )}
          </aside>
        )}
      </div>
      <p className="tilbiblioteket">
        <Link className="pil" href="/blomst">
          {t("seBiblioteket")}
        </Link>
      </p>
    </div>
  )
}
