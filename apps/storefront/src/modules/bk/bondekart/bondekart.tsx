"use client"

import { TILBUDSTYPER, Tilbudstype } from "@lib/bk/bondeside-typer"
import { slaOppPostnummer } from "@lib/bk/kart"
import {
  avstandKm,
  Kartbonde,
  kartadresse,
  Kartfilter,
  LAND,
  Punkt,
  tolkPostnummer,
  TOMT_FILTER,
  visPostnummer,
} from "@lib/bk/kart-typer"
import { bondeadresse, NETTSTED } from "@lib/bk/nettsted"
import { EPOST } from "@modules/bk/felles/bunn"
import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { CSSProperties, ReactNode, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import {
  Droppmerke,
  FILTERIKON,
  Gardbilde,
  hvemOgHva,
  KARTIKON,
  LISTEIKON,
  Stedlinje,
  Tilbudlapper,
} from "./deler"
import Filter from "./filter"
import Kart, { Treff } from "./kart"

// BLOMSTERBØNDER (/bonde, docs/kart.md): listen og kartet viser de samme bøndene, og filteret gjelder begge.
// Listen lages på serveren med filteret fra adressen, så søkemotorene får den uten kartet. Kartet lastes etter.
// Adressen følger filteret (history.replaceState), så et utvalg kan deles uten at tilbakeknappen fylles opp.
// Posisjonen fra nettleseren brukes bare her, og kommer aldri i adressen eller til oss.

// Postnummeret som er slått opp: nøkkelen er landet og sifrene («NO4014»), punktet er null når det ikke finnes.
export type Postoppslag = { nokkel: string; punkt: Punkt | null }

// prove: prøvebøndene (lib/bk/prove.ts), uten dropp. De står for seg nederst i listen og teller ingen steder.
type Props = { bonder: Kartbonde[]; prove: Kartbonde[]; start: Kartfilter; startpost: Postoppslag | null }

const passer = (bonde: Kartbonde, f: Kartfilter) =>
  (!f.land || bonde.land === f.land) &&
  (!f.apent || !!bonde.dropp) &&
  f.tilbud.every((type) => bonde.tilbudstyper.includes(type))

const SMAL = "(max-width: 900px)"
const abonnerSmal = (endret: () => void) => {
  const mal = matchMedia(SMAL)
  mal.addEventListener("change", endret)
  return () => mal.removeEventListener("change", endret)
}

export default function Bondekart({ bonder, prove, start, startpost }: Props) {
  // Samme sortering på tjeneren og i nettleseren: uten språk sorterer de Æ, Ø og Å ulikt, og React tegner lista på nytt.
  const sprak = useLocale()
  const t = useTranslations("bonde.kart")
  const tt = useTranslations("bonde.tilbud.navn")
  const tf = useTranslations("foresporsel")
  const [filter, settFilter] = useState(start)
  const [gps, settGps] = useState<Punkt | null>(null)
  const [gpsstatus, settGpsstatus] = useState<"" | "finner" | "kanIkke" | "fikkIkke">("")
  const [oppslag, settOppslag] = useState<Postoppslag | null>(startpost)
  const [apen, settApen] = useState<string | null>(null)
  const [mus, settMus] = useState<string | null>(null)
  const [vis, settVis] = useState<"liste" | "kart">("liste")
  const [arkApen, settArkApen] = useState(false)
  // KARTET SOM IKKE LASTER (MapLibre eller flisene feiler, eller det tar for lang tid): listen fyller plassen, med en
  // beskjed og «Prøv igjen». Et nytt forsøk lager kartet på nytt (ny nøkkel).
  const [kartfeil, settKartfeil] = useState(false)
  const [kartforsok, settKartforsok] = useState(0)
  const provKartet = () => {
    settKartfeil(false)
    settKartforsok((n) => n + 1)
  }
  const smal = useSyncExternalStore(abonnerSmal, () => matchMedia(SMAL).matches, () => false)
  const rot = useRef<HTMLElement>(null)
  const filterplass = useRef<HTMLDivElement>(null)
  const ark = useRef<HTMLDialogElement>(null)
  const kortRef = useRef<HTMLElement>(null)
  const [filterh, settFilterh] = useState(0)

  const endre = (endring: Partial<Kartfilter>) => settFilter((f) => ({ ...f, ...endring }))

  // POSTNUMMERET slås opp hos Medusa når det har riktig form, litt etter at kunden har sluttet å skrive.
  const tolket = gps ? null : tolkPostnummer(filter.post, filter.land)
  const nokkel = tolket ? `${tolket.land}${tolket.nr}` : ""
  useEffect(() => {
    if (!tolket || oppslag?.nokkel === nokkel) {
      return
    }
    const vent = setTimeout(() => {
      // Svarer ikke Medusa, står postnummeret som ikke slått opp, og det prøves igjen når kunden skriver.
      slaOppPostnummer(tolket.land, tolket.nr)
        .then((punkt) => settOppslag({ nokkel, punkt }))
        .catch((feil) => console.warn("Postnummeret ble ikke slått opp:", feil))
    }, 250)
    return () => clearTimeout(vent)
    // tolket følger nokkel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nokkel, oppslag?.nokkel])
  const postpunkt = tolket && oppslag?.nokkel === nokkel ? oppslag.punkt : null
  const naer = gps ?? postpunkt
  const sifre = filter.post.replace(/\D/g, "").length
  const ugyldig =
    !gps && !!filter.post.trim() && ((!tolket && sifre >= 4) || (!!tolket && oppslag?.nokkel === nokkel && !postpunkt))

  // UTVALGET: land, åpent dropp og alle de valgte tilbudene (OG). Med «Nær meg» nærmest først, ellers åpne dropp
  // først og så etter navn. Bønder uten nål står sist når avstanden avgjør.
  const utvalg = (f: Kartfilter) => bonder.filter((bonde) => passer(bonde, f))
  const treff: Treff[] = useMemo(
    () =>
      bonder
        .filter((bonde) => passer(bonde, filter))
        .map((bonde) => ({ bonde, km: naer && bonde.punkt ? avstandKm(naer, bonde.punkt) : null }))
        .sort((a, b) =>
          naer
            ? (a.km ?? Infinity) - (b.km ?? Infinity) || a.bonde.merke.localeCompare(b.bonde.merke, sprak)
            : Number(!!b.bonde.dropp) - Number(!!a.bonde.dropp) || a.bonde.merke.localeCompare(b.bonde.merke, sprak)
        ),
    [bonder, filter, naer, sprak]
  )
  const antall = treff.length

  // Brikkene: hvor mange man får om man legger til tilbudet. De valgte viser ikke tall.
  const tall = Object.fromEntries(
    TILBUDSTYPER.map((type) => [
      type,
      filter.tilbud.includes(type) ? null : utvalg({ ...filter, tilbud: [...filter.tilbud, type] }).length,
    ])
  ) as Record<Tilbudstype, number | null>

  // HVILKE VALG SOM VISES. Et valg uten treff vises ikke, men et som er valgt, vises alltid, så det kan tas bort.
  // Land og «Har åpent dropp nå» telles blant alle bøndene, så raden ikke hopper når tilbudene endres. Tilbudene
  // telles med filteret, som tallene på dem. Raden med tilbud kommer først når det er minst to å velge mellom.
  const landMedBonder = LAND.filter((land) => bonder.some((bonde) => bonde.land === land))
  const visLand =
    landMedBonder.length > 1 || filter.land
      ? LAND.filter((land) => landMedBonder.includes(land) || filter.land === land)
      : []
  const visApent = filter.apent || bonder.some((bonde) => !!bonde.dropp)
  const medTreff = TILBUDSTYPER.filter((type) => (tall[type] ?? 0) > 0)
  const visTilbud =
    filter.tilbud.length || medTreff.length > 1
      ? TILBUDSTYPER.filter((type) => filter.tilbud.includes(type) || (tall[type] ?? 0) > 0)
      : []

  // Prøvebøndene som passer filteret, etter navn. De er ikke med i tallene over.
  const provetreff = prove
    .filter((bonde) => passer(bonde, filter))
    .sort((a, b) => a.merke.localeCompare(b.merke, sprak))

  // ADRESSEN følger filteret. Filtrerte adresser er «noindex, follow» med canonical til /bonde (siden selv).
  useEffect(() => {
    const adresse = kartadresse(filter, !!postpunkt)
    if (adresse !== location.pathname + location.search) {
      history.replaceState(history.state, "", adresse)
    }
  }, [filter, postpunkt])

  // Kortet på kartet står bare så lenge bonden er i utvalget.
  const apenBonde = apen ? treff.find(({ bonde }) => bonde.handle === apen) : undefined
  const apenHandle = apenBonde ? apen : null

  // Kartet står fast under filteret. Høyden på filteret endres når brikkene brytes, så den måles.
  useEffect(() => {
    const plass = filterplass.current
    if (!plass) {
      return
    }
    const mal = () => settFilterh(plass.offsetHeight)
    mal()
    const observator = new ResizeObserver(mal)
    observator.observe(plass)
    return () => observator.disconnect()
  }, [])

  // POSISJONEN fra nettleseren. Brukes bare til å sortere, og sendes ingen steder.
  const posisjon = () => {
    if (gps) {
      settGps(null)
      return
    }
    if (!navigator.geolocation) {
      settGpsstatus("kanIkke")
      return
    }
    settGpsstatus("finner")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        settGps({ lat: pos.coords.latitude, lon: pos.coords.longitude })
        settGpsstatus("")
        endre({ post: "" })
      },
      () => settGpsstatus("fikkIkke"),
      { timeout: 10000, maximumAge: 600000 }
    )
  }
  const fjernNaer = () => {
    settGps(null)
    settGpsstatus("")
    endre({ post: "" })
  }
  const nullstill = () => {
    settGps(null)
    settGpsstatus("")
    settFilter(TOMT_FILTER)
  }

  const status = gps
    ? { tekst: t("naer.posisjon"), feil: false }
    : gpsstatus
      ? { tekst: t(`naer.${gpsstatus}`), feil: gpsstatus !== "finner" }
      : ugyldig
        ? { tekst: t("naer.ugyldig"), feil: true }
        : { tekst: "", feil: false }

  const bondetall = (n: number) => t("bonder", { antall: n })
  const antalltekst = (
    <>
      <b>{bondetall(antall)}</b>
      {filter.land ? t("iLand", { land: t(`land.${filter.land}`) }) : ""}
    </>
  )
  const sortert = !antall
    ? ""
    : gps
      ? t("sortert.deg")
      : postpunkt && tolket
        ? t("sortert.post", { post: visPostnummer(tolket) })
        : t("sortert.standard")

  // Tomt: hva hun kan ta bort, og hvor mange det gir.
  const forslag: { tekst: string; endring: Partial<Kartfilter> }[] = [
    ...filter.tilbud.map((type) => ({
      tekst: t("ingen.taBort", { navn: tt(type) }),
      endring: { tilbud: filter.tilbud.filter((x) => x !== type) },
    })),
    ...(filter.land ? [{ tekst: t("ingen.alleLand"), endring: { land: "" as const } }] : []),
    ...(filter.apent ? [{ tekst: t("ingen.utenApent"), endring: { apent: false } }] : []),
  ]

  const aktive = filter.tilbud.length + Number(!!filter.land) + Number(filter.apent) + Number(!!naer)
  const filterProps = {
    filter,
    endre,
    land: visLand,
    apent: visApent,
    tilbud: visTilbud,
    tall,
    gps: !!gps,
    postBrukt: !!postpunkt,
    ugyldig,
    status,
    posisjon,
    fjernNaer,
    aktive,
    nullstill,
  }

  const lenke = (tekst: ReactNode) => (
    <Link className="lenke" href="/for-bonder">
      {tekst}
    </Link>
  )
  // Et tips om en bonde som burde være med, går som e-post til oss, med emnet ferdig utfylt. Ikke noe skjema ennå.
  const tips = (tekst: ReactNode) => (
    <a className="lenke" href={`mailto:${EPOST}?subject=${encodeURIComponent(t("tipsEmne"))}`}>
      {tekst}
    </a>
  )

  // FILTERET PÅ MOBIL: arket nedenfra.
  const apneArk = () => {
    settArkApen(true)
    ark.current?.showModal()
  }
  const lukkArk = () => ark.current?.close()

  // MOBIL: listen eller kartet. Siden rulles til toppen av det som vises, etter at det er tegnet, så en kort liste
  // ikke stopper rullingen.
  const rull = useRef(false)
  const bytt = () => {
    rull.current = true
    settVis((v) => (v === "kart" ? "liste" : "kart"))
  }
  useEffect(() => {
    const delt = rot.current?.querySelector(".delt")
    const rad = rot.current?.querySelector<HTMLElement>(".mobilrad")
    if (rull.current && delt) {
      rull.current = false
      scrollTo({ top: delt.getBoundingClientRect().top + scrollY - (rad?.offsetHeight ?? 0) - 6 })
    }
  }, [vis])

  const markert = apenHandle ?? mus

  return (
    <main className="bondekart" ref={rot} style={{ "--filterh": `${filterh}px` } as CSSProperties}>
      <header className="sidetopp">
        <div>
          <h1>{t("tittel")}</h1>
          <p>{t("ingress", { nettsted: NETTSTED })}</p>
        </div>
        <div>
          <p className="blimed">
            {t("foresporsel")}{" "}
            <Link className="lenke" href="/foresporsel">
              {tf("lenke")}
            </Link>
          </p>
          <p className="blimed">{t.rich("blimed", { lenke })}</p>
          <p className="blimed">{t.rich("tips", { lenke: tips })}</p>
        </div>
      </header>

      <div className="filterplass" ref={filterplass}>
        {!arkApen && <Filter {...filterProps} />}
      </div>

      <div className="mobilrad">
        <p className="antallmobil" aria-hidden="true">
          {antalltekst}
        </p>
        <button type="button" className="filterknapp" aria-haspopup="dialog" onClick={apneArk}>
          {FILTERIKON}
          {t("filter.tittel")}
          {aktive ? ` (${aktive})` : ""}
        </button>
      </div>

      <div className="delt" data-visning={kartfeil ? "liste" : vis} data-kart={kartfeil ? "feil" : undefined}>
        <section className="liste" aria-label={t("kartet.liste")}>
          {kartfeil && (
            <div className="kartfeil" role="status">
              <p>{t("kartet.lasterIkke")}</p>
              <button type="button" className="knapp sekundaer" onClick={provKartet}>
                {t("kartet.provIgjen")}
              </button>
            </div>
          )}
          <div className="listetopp">
            <p className="antall" aria-live="polite">
              {antalltekst}
            </p>
            <p className="sortert">{sortert}</p>
          </div>
          <ul className="gardsliste" onMouseLeave={() => settMus(null)} onBlur={() => settMus(null)}>
            {treff.map(({ bonde, km }) => (
              <li
                key={bonde.handle}
                className={`gardkort${bonde.handle === markert ? " aktiv" : ""}`}
                onMouseEnter={() => settMus(bonde.handle)}
                onFocus={() => settMus(bonde.handle)}
              >
                <Gardbilde bonde={bonde} className="gardbilde" />
                <div className="gardinfo">
                  <h2>
                    <Link className="gardlenke" href={bondeadresse(bonde.handle)}>
                      {bonde.merke}
                    </Link>
                  </h2>
                  <p className="gardhvem">{hvemOgHva(bonde)}</p>
                  <Stedlinje bonde={bonde} medLand={!filter.land} km={km} />
                  <Tilbudlapper bonde={bonde} valgte={filter.tilbud} />
                  <Droppmerke bonde={bonde} />
                </div>
              </li>
            ))}
          </ul>
          {!antall && (
            <div className="ingen">
              <h2>{t("ingen.tittel")}</h2>
              <p>{t("ingen.tekst")}</p>
              {/* Bare veiene som gir treff. Nullstill står alltid sist. */}
              <ul className="forslag">
                {forslag.map(({ tekst, endring }) => {
                  const n = utvalg({ ...filter, ...endring }).length
                  return n ? (
                    <li key={tekst}>
                      <button type="button" className="lenke" onClick={() => endre(endring)}>
                        {tekst}
                      </button>{" "}
                      <span>{bondetall(n)}</span>
                    </li>
                  ) : null
                })}
                <li>
                  <button type="button" className="lenke" onClick={nullstill}>
                    {t("ingen.nullstill")}
                  </button>{" "}
                  <span>{bondetall(bonder.length)}</span>
                </li>
              </ul>
            </div>
          )}
          {provetreff.length > 0 && (
            <section className="provebonder" aria-labelledby="bondekart-prove">
              <h2 id="bondekart-prove" className="overlinje">
                {t("prove.tittel")}
              </h2>
              <p>{t("prove.tekst")}</p>
              <ul className="gardsliste">
                {provetreff.map((bonde) => (
                  <li key={bonde.handle} className="gardkort">
                    <Gardbilde bonde={bonde} className="gardbilde" />
                    <div className="gardinfo">
                      <p className="provemerke">{t("prove.merke")}</p>
                      <h3>
                        <Link className="gardlenke" href={bondeadresse(bonde.handle)}>
                          {bonde.merke}
                        </Link>
                      </h3>
                      <p className="gardhvem">{hvemOgHva(bonde)}</p>
                      <Stedlinje bonde={bonde} medLand={!filter.land} km={null} />
                      <Tilbudlapper bonde={bonde} valgte={filter.tilbud} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="mangler">{t.rich("mangler", { lenke, tips })}</p>
        </section>

        <section className="kart" aria-label={t("kartet.navn")} hidden={kartfeil}>
          <Kart
            key={kartforsok}
            feilet={() => settKartfeil(true)}
            treff={treff}
            naer={naer}
            land={filter.land}
            markert={markert}
            apen={apenHandle}
            velg={settApen}
            merk={settMus}
            synlig={!smal || vis === "kart"}
            smal={smal}
            kortRef={kortRef}
          />
          {apenBonde && (
            <article className="kartkort" aria-live="polite" ref={kortRef}>
              <button type="button" className="steng" aria-label={t("kort.lukk")} onClick={() => settApen(null)}>
                ×
              </button>
              <Gardbilde bonde={apenBonde.bonde} className="kkbilde" />
              <div className="kkinfo">
                <h3>{apenBonde.bonde.merke}</h3>
                <p className="gardhvem">{hvemOgHva(apenBonde.bonde)}</p>
                <Stedlinje bonde={apenBonde.bonde} medLand={!filter.land} km={apenBonde.km} />
                <Tilbudlapper bonde={apenBonde.bonde} valgte={filter.tilbud} />
                <Droppmerke bonde={apenBonde.bonde} />
                <p className="omradetekst">{t(`kort.${apenBonde.bonde.punkt?.presisjon ?? "omrade"}`)}</p>
                <Link className="knapp" href={bondeadresse(apenBonde.bonde.handle)}>
                  {t("kort.seSiden")}
                </Link>
              </div>
            </article>
          )}
        </section>
      </div>

      {!kartfeil && (
        <button type="button" className="bytt" onClick={bytt}>
          {vis === "kart" ? LISTEIKON : KARTIKON}
          {vis === "kart" ? t("kartet.tilListen") : t("kartet.kart")}
        </button>
      )}

      <dialog
        className="ark"
        ref={ark}
        aria-labelledby="bondekart-arktittel"
        onClose={() => settArkApen(false)}
        onClick={(e) => {
          if (e.target === ark.current) {
            lukkArk()
          }
        }}
      >
        <header>
          <h2 id="bondekart-arktittel">{t("filter.tittel")}</h2>
          <button type="button" className="steng" aria-label={t("filter.lukk")} onClick={lukkArk}>
            ×
          </button>
        </header>
        <div className="arkinni">{arkApen && <Filter {...filterProps} />}</div>
        <footer>
          <button type="button" className="knapp" onClick={lukkArk}>
            {antall ? t("filter.vis", { antall }) : t("filter.ingenPasser")}
          </button>
        </footer>
      </dialog>
    </main>
  )
}
