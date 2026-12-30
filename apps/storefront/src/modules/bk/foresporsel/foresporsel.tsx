"use client"

import type { Blomstvalg, Kandidat, Kandidater, Lapp, Svar } from "@lib/bk/foresporsel-typer"
import { hentKandidater, sendForesporsel } from "@lib/bk/foresporsel"
import { bondeadresse } from "@lib/bk/nettsted"
import Personvernlenke from "@modules/bk/juss/personvernlenke"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { ChangeEvent, FormEvent, ReactNode, useEffect, useRef, useState, useTransition } from "react"
import {
  ANLEDNINGER,
  AVSTANDER,
  BUDSJETTER,
  FARGER,
  LEVERING,
  MAKS,
  OVERRASK,
  PRODUKTER,
  produktbilde,
  SESONG,
} from "./valg"

// FORESPØRSELEN (/foresporsel), portert fra design/blaatrykk/foresporsel.html. Tre trinn: hva hun ønsker, hvem som
// får det (opptil fem), og hvem hun er. Svarene i trinn 1 og filteret i trinn 2 er den samme tilstanden. Bøndene
// vurderes og rangeres av Medusa (GET /store/foresporsel/kandidater) hver gang filteret endres.
// Ingen vedlegg: bilder fra ukjente avsendere må kunne stoppes før de når bøndene, og det finnes ikke ennå.
// Hun kan sende bilder når bonden svarer på e-post.

type Settbare = "levering" | "produkter" | "farger" | "blomster"
type T = ReturnType<typeof useTranslations<"foresporsel">>

const TOMT: Svar = {
  anledning: "",
  dato: "",
  fleksibel: false,
  sted: "",
  levering: [],
  avstand: 50,
  produkter: [],
  farger: [],
  blomster: [],
  budsjett: "",
  tekst: "",
  usproytet: false,
}

// I dag i Norden, som «2026-12-21», for den tidligste datoen hun kan velge.
const iDag = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Oslo" })

export default function Foresporsel({ start }: { start: Kandidater }) {
  const t = useTranslations("foresporsel")
  const format = useFormatter()
  const [svar, settSvar] = useState<Svar>(TOMT)
  const [trinn, settTrinn] = useState<1 | 2 | 3>(1)
  const [sendt, settSendt] = useState<{ bonder: string[]; epost: string } | null>(null)
  const [valgt, settValgt] = useState<string[]>([])
  const [kandidater, settKandidater] = useState<Kandidater>(start)
  const [henter, startHent] = useTransition()
  const [feil1, settFeil1] = useState<{ anledning?: boolean; sted?: boolean; samlet?: boolean }>({})
  const [arkApent, settArkApent] = useState(false)
  const ark = useRef<HTMLDialogElement>(null)
  const filterknapp = useRef<HTMLButtonElement>(null)

  const endre = (endring: Partial<Svar>) => settSvar((s) => ({ ...s, ...endring }))
  // En avkrysning i en liste. «Bare sesongen» og «Overrask meg» står alene.
  const kryss = (felt: Settbare, verdi: string, pa: boolean) =>
    settSvar((s) => {
      const alene = felt === "farger" ? SESONG : felt === "blomster" ? OVERRASK : null
      let liste = s[felt].filter((v) => v !== verdi)
      if (pa) {
        liste = alene && verdi === alene ? [verdi] : [...liste.filter((v) => v !== alene), verdi]
      }
      return { ...s, [felt]: liste }
    })

  // Bøndene hentes på nytt når hun står på trinn 2 og endrer noe. Stedet skrives bokstav for bokstav, så kallet
  // venter litt. Svaret som kommer sist, gjelder: et eldre svar som kommer etter et nyere, kastes.
  const sok = JSON.stringify([svar.anledning, svar.sted, svar.levering, svar.avstand, svar.produkter, svar.farger, svar.blomster, svar.usproytet])
  const siste = useRef(0)
  useEffect(() => {
    if (trinn !== 2) {
      return
    }
    const nr = ++siste.current
    const vent = setTimeout(() => {
      startHent(async () => {
        // Svarer ikke Medusa, står listen som den var. Neste endring prøver igjen.
        const nye = await hentKandidater(svar).catch(() => null)
        if (nye && nr === siste.current) {
          settKandidater(nye)
        }
      })
    }, 250)
    return () => clearTimeout(vent)
    // svar er med i sok. Teksten «Fortell mer» og budsjettet endrer ikke listen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sok, trinn])

  const tittel = useRef<Record<number, HTMLHeadingElement | null>>({})
  const ga = (til: 1 | 2 | 3) => {
    // Mangler anledning eller sted, går hun tilbake til trinn 1, og feilen vises der.
    if (til > 1 && !(svar.anledning && svar.sted.trim())) {
      settTrinn(1)
      settFeil1({ anledning: !svar.anledning, sted: !svar.sted.trim(), samlet: true })
      return
    }
    settTrinn(til === 3 && !valgt.length ? 2 : til)
    scrollTo(0, 0)
    requestAnimationFrame(() => tittel.current[til === 3 && !valgt.length ? 2 : til]?.focus({ preventScroll: true }))
  }

  const lapp = (l: Lapp) => lappTekst(t, format, l)
  const etterHandle = new Map(kandidater.bonder.map((b) => [b.handle, b]))
  const valgte = valgt.flatMap((h) => etterHandle.get(h) ?? [])

  return (
    <div className={`fsp${sendt ? " sendt" : ""}`}>
      <nav className="fremdrift" aria-label={t("trinn.navn")}>
        <ol className="bredde">
          {([1, 2, 3] as const).map((i) => (
            <li
              key={i}
              className={sendt || i < trinn ? "ferdig" : undefined}
              aria-current={!sendt && i === trinn ? "step" : undefined}
            >
              <button type="button" disabled={!!sendt || i > trinn} onClick={() => ga(i)}>
                <span className="tall">{i}</span>
                <span className="navn">{t(`trinn.${i}`)}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <main>
        {trinn === 1 && (
          <Trinn1
            t={t}
            svar={svar}
            endre={endre}
            kryss={kryss}
            blomster={start.blomster}
            feil={feil1}
            settFeil={settFeil1}
            tittel={(el) => (tittel.current[1] = el)}
            neste={() => ga(2)}
          />
        )}

        {trinn === 2 && (
          <section className="trinn bredde" id="trinn2" aria-labelledby="t2tittel">
            <header className="trinntopp">
              <p className="overlinje">{t("trinn.steg", { nr: 2 })}</p>
              <h1 id="t2tittel" tabIndex={-1} ref={(el) => void (tittel.current[2] = el)}>
                {t("t2.tittel")}
              </h1>
              <p>
                {t("t2.ingress")}{" "}
                <Link className="lenke" href="/bonde">
                  {t("t2.alle")}
                </Link>
              </p>
            </header>
            <div className="velger">
              <aside className="filter" aria-label={t("t2.filter")}>
                {!arkApent && <Filter t={t} id="f" svar={svar} endre={endre} kryss={kryss} blomster={start.blomster} />}
              </aside>
              <div className="treff" aria-busy={henter}>
                <Liste
                  t={t}
                  lapp={lapp}
                  kandidater={kandidater}
                  svar={svar}
                  valgt={valgt}
                  settValgt={settValgt}
                  filterknapp={filterknapp}
                  apneFilter={() => {
                    settArkApent(true)
                    ark.current?.showModal()
                  }}
                />
              </div>
            </div>
          </section>
        )}

        {trinn === 3 && (
          <section className="trinn bredde smal" id="trinn3" aria-labelledby={sendt ? "sendttittel" : "t3tittel"}>
            {sendt ? (
              <Kvittering t={t} format={format} sendt={sendt} tittel={(el) => (tittel.current[3] = el)} />
            ) : (
              <Trinn3
                t={t}
                format={format}
                svar={svar}
                valgte={valgte}
                blomster={start.blomster}
                stedNavn={kandidater.sted?.navn ?? null}
                fjern={(h) => settValgt((v) => v.filter((x) => x !== h))}
                ga={ga}
                tittel={(el) => (tittel.current[3] = el)}
                sendt={(epost) => {
                  settSendt({ bonder: valgte.map((b) => b.merke), epost })
                  scrollTo(0, 0)
                  requestAnimationFrame(() => document.getElementById("sendttittel")?.focus({ preventScroll: true }))
                }}
              />
            )}
          </section>
        )}
      </main>

      {trinn === 2 && (
        <div className="stripe">
          <div className="bredde stripeinni">
            <div className="valgtvisning">
              <span className="smaabilder" aria-hidden="true">
                {valgte.map((b) => (
                  <Portrett key={b.handle} bonde={b} />
                ))}
              </span>
              <p aria-live="polite">
                {t.rich("t2.valgt", { antall: valgt.length, b: (deler) => <b>{deler}</b> })}
                {valgt.length === MAKS ? `. ${t("t2.fullt")}` : ""}
              </p>
            </div>
            <div className="stripeknapper">
              <button type="button" className="knapp sekundaer" onClick={() => ga(1)}>
                {t("t2.tilbake")}
              </button>
              <button type="button" className="knapp" disabled={!valgt.length} onClick={() => ga(3)}>
                {t("t2.neste")} <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FILTERET PÅ MOBIL: et ark nedenfra. Filteret i siden er tatt bort mens arket er åpent, så feltene ikke
          finnes to ganger. */}
      <dialog
        className="ark"
        ref={ark}
        aria-labelledby="arktittel"
        onClick={(e) => e.target === ark.current && ark.current?.close()}
        onClose={() => {
          settArkApent(false)
          filterknapp.current?.focus()
        }}
      >
        <header>
          <h2 id="arktittel">{t("t2.filter")}</h2>
          <button type="button" className="steng" aria-label={t("t2.lukk")} onClick={() => ark.current?.close()}>
            ×
          </button>
        </header>
        <div className="arkinni">
          {arkApent && <Filter t={t} id="a" svar={svar} endre={endre} kryss={kryss} blomster={start.blomster} />}
        </div>
        <footer>
          <button type="button" className="knapp" onClick={() => ark.current?.close()}>
            {t("t2.vis", { antall: kandidater.bonder.filter((b) => b.passer).length })}
          </button>
        </footer>
      </dialog>
    </div>
  )
}

type Endre = (endring: Partial<Svar>) => void
type Kryss = (felt: Settbare, verdi: string, pa: boolean) => void
type Format = ReturnType<typeof useFormatter>

// TRINN 1: HVA ØNSKER DU DEG? Bare anledning og sted må fylles ut.
function Trinn1({
  t,
  svar,
  endre,
  kryss,
  blomster,
  feil,
  settFeil,
  tittel,
  neste,
}: {
  t: T
  svar: Svar
  endre: Endre
  kryss: Kryss
  blomster: Blomstvalg[]
  feil: { anledning?: boolean; sted?: boolean; samlet?: boolean }
  settFeil: (feil: { anledning?: boolean; sted?: boolean; samlet?: boolean }) => void
  tittel: (el: HTMLHeadingElement | null) => void
  neste: () => void
}) {
  const sted = useRef<HTMLInputElement>(null)
  const forsteAnledning = useRef<HTMLInputElement>(null)
  // Feilen forsvinner idet hun retter den.
  useEffect(() => {
    if ((feil.anledning && svar.anledning) || (feil.sted && svar.sted.trim())) {
      const nye = { anledning: feil.anledning && !svar.anledning, sted: feil.sted && !svar.sted.trim() }
      settFeil({ ...nye, samlet: nye.anledning || nye.sted })
    }
  }, [svar.anledning, svar.sted, feil, settFeil])
  // Markøren settes i feltet med feil, og hele spørsmålet rulles fram, så overskriften og feilmeldingen over
  // valgene også synes. Ellers ruller nettleseren bare fram den skjulte radioknappen.
  const visFeil = (felt: HTMLInputElement | null) => {
    felt?.focus({ preventScroll: true })
    felt?.closest(".sporsmal")?.scrollIntoView({ block: "nearest" })
  }
  // Når hun sendes tilbake hit med feil, står markøren der feilen er.
  useEffect(() => {
    if (feil.samlet) {
      visFeil((feil.anledning ? forsteAnledning : sted).current)
    }
    // Bare idet feilen vises.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feil.samlet])

  const videre = () => {
    if (svar.anledning && svar.sted.trim()) {
      neste()
    } else {
      settFeil({ anledning: !svar.anledning, sted: !svar.sted.trim(), samlet: true })
      visFeil((svar.anledning ? sted : forsteAnledning).current)
    }
  }

  // «Flere ønsker» står åpen når hun har fylt ut noe der, også når hun kommer tilbake fra trinn 2. Ingen av feltene
  // der er påkrevd, så ingen feil kan skjule seg i en lukket del. Lukkes delen, står feltene i siden, bare skjult,
  // og verdiene er i svar uansett.
  const [flereApen, settFlereApen] = useState(
    () =>
      !!(svar.dato || svar.fleksibel || svar.levering.length || svar.produkter.length || svar.farger.length) ||
      !!(svar.blomster.length || svar.budsjett || svar.tekst.trim())
  )

  return (
    <section className="trinn bredde" id="trinn1" aria-labelledby="t1tittel">
      <header className="trinntopp">
        <p className="overlinje">{t("trinn.steg", { nr: 1 })}</p>
        <h1 id="t1tittel" tabIndex={-1} ref={tittel}>
          {t("t1.tittel")}
        </h1>
        <p>{t("t1.ingress")}</p>
      </header>
      <form className="onske" noValidate onSubmit={(e) => (e.preventDefault(), videre())}>
        <fieldset className="sporsmal hoved" aria-describedby="anledningfeil">
          <legend>{t("t1.anledning")}</legend>
          <p className="feil" id="anledningfeil">
            {feil.anledning ? t("t1.feilAnledning") : ""}
          </p>
          <div className="brikker">
            {ANLEDNINGER.map((a, i) => (
              <label key={a} className="brikke">
                <input
                  ref={i === 0 ? forsteAnledning : undefined}
                  type="radio"
                  name="anledning"
                  value={a}
                  checked={svar.anledning === a}
                  onChange={() => endre({ anledning: a })}
                />
                <span>{t(`anledning.${a}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="sporsmal hoved">
          <label className="hovednavn" htmlFor="sted">
            {t("t1.sted")}
          </label>
          <input
            id="sted"
            ref={sted}
            className="tekstfelt"
            autoComplete="postal-code"
            placeholder={t("t1.stedPlassholder")}
            value={svar.sted}
            aria-invalid={feil.sted || undefined}
            aria-describedby="stedfeil"
            onChange={(e) => endre({ sted: e.target.value })}
          />
          <p className="feil" id="stedfeil">
            {feil.sted ? t("t1.feilSted") : ""}
          </p>
        </div>

        <details className="flere" open={flereApen} onToggle={(e) => settFlereApen(e.currentTarget.open)}>
          <summary>{t("t1.flere")}</summary>
          <fieldset className="sporsmal">
            <legend>{t("t1.nar")}</legend>
            <label className="visuelt-skjult" htmlFor="dato">
              {t("t1.dato")}
            </label>
            <div className="datorad">
              <input
                type="date"
                id="dato"
                className="tekstfelt"
                min={iDag()}
                value={svar.dato}
                disabled={svar.fleksibel}
                onChange={(e) => endre({ dato: e.target.value })}
              />
              <label className="brikke">
                <input type="checkbox" checked={svar.fleksibel} onChange={(e) => endre({ fleksibel: e.target.checked })} />
                <span>{t("t1.fleksibel")}</span>
              </label>
            </div>
          </fieldset>

          <fieldset className="sporsmal">
            <legend>{t("t1.levering")}</legend>
            <div className="brikker">
              {LEVERING.map((l) => (
                <label key={l} className="brikke">
                  <input
                    type="checkbox"
                    checked={svar.levering.includes(l)}
                    onChange={(e) => kryss("levering", l, e.target.checked)}
                  />
                  <span>{t(`levering.${l}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="sporsmal">
            <legend>{t("t1.hva")}</legend>
            <div className="produktkort">
              {PRODUKTER.map((p) => (
                <label key={p} className="produkt">
                  <input
                    type="checkbox"
                    checked={svar.produkter.includes(p)}
                    onChange={(e) => kryss("produkter", p, e.target.checked)}
                  />
                  <span className="produktbilde">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={produktbilde(p)} alt="" loading="lazy" />
                  </span>
                  <span className="produktnavn">{t(`produkt.${p}`)}</span>
                  <span className="hake" aria-hidden="true" />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="sporsmal">
            <legend>{t("t1.farger")}</legend>
            <Fargevalg t={t} svar={svar} kryss={kryss} />
          </fieldset>

          {blomster.length > 0 && (
            <fieldset className="sporsmal">
              <legend>{t("t1.blomster")}</legend>
              <div className="blomster">
                {[...blomster, null].map((b) => (
                  <Blomst key={b?.handle ?? OVERRASK} t={t} blomst={b} svar={svar} kryss={kryss} />
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="sporsmal">
            <legend>{t("t1.budsjett")}</legend>
            <div className="brikker">
              {BUDSJETTER.map((b) => (
                <label key={b} className="brikke">
                  <input
                    type="radio"
                    name="budsjett"
                    value={b}
                    checked={svar.budsjett === b}
                    onChange={() => endre({ budsjett: b })}
                  />
                  <span>{t(`budsjett.${b}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="sporsmal">
            <label className="feltnavn" htmlFor="tekst">
              {t("t1.mer")}
            </label>
            <textarea
              id="tekst"
              className="tekstfelt"
              rows={4}
              maxLength={3000}
              placeholder={t("t1.merPlassholder")}
              value={svar.tekst}
              onChange={(e) => endre({ tekst: e.target.value })}
            />
          </div>
        </details>

        <div className="trinnbunn">
          <p className="feilsamlet" role="alert">
            {feil.samlet ? t("t1.feilSamlet") : ""}
          </p>
          <button className="knapp">
            {t("t1.neste")} <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </section>
  )
}

function Fargevalg({ t, svar, kryss, liten }: { t: T; svar: Svar; kryss: Kryss; liten?: boolean }) {
  return (
    <div className={`farger${liten ? " liten" : ""}`}>
      {FARGER.map(([f, farge]) => (
        <label key={f} className={`fargevalg${liten ? " liten" : ""}`}>
          <input
            type="checkbox"
            checked={svar.farger.includes(f)}
            onChange={(e) => kryss("farger", f, e.target.checked)}
          />
          <span
            className={`prove${f === SESONG ? " sesong" : ""}`}
            style={{ "--c": farge || "transparent" } as React.CSSProperties}
          />
          <span className="provenavn">{t(`farge.${f}`)}</span>
        </label>
      ))}
    </div>
  )
}

// Et blomsterhode fra plantebiblioteket, eller «Overrask meg» (blomst er null).
function Blomst({ t, blomst, svar, kryss, liten }: { t: T; blomst: Blomstvalg | null; svar: Svar; kryss: Kryss; liten?: boolean }) {
  const verdi = blomst?.handle ?? OVERRASK
  return (
    <label className={`blomstvalg${liten ? " liten" : ""}`}>
      <input
        type="checkbox"
        checked={svar.blomster.includes(verdi)}
        onChange={(e) => kryss("blomster", verdi, e.target.checked)}
      />
      <span className="blomsthode foto">
        {blomst?.bilde ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={blomst.bilde} alt="" loading="lazy" />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </span>
      <span className="blomstnavn">{blomst?.navn ?? t("overrask")}</span>
    </label>
  )
}

// FILTERET i trinn 2: de samme svarene som i trinn 1, pluss avstand og «Uten sprøyting». id skiller filteret i siden
// fra filteret i arket på mobil.
function Filter({
  t,
  id,
  svar,
  endre,
  kryss,
  blomster,
}: {
  t: T
  id: string
  svar: Svar
  endre: Endre
  kryss: Kryss
  blomster: Blomstvalg[]
}) {
  const brikke = (felt: Settbare, verdi: string, tekst: string) => (
    <label key={verdi} className="brikke">
      <input type="checkbox" checked={svar[felt].includes(verdi)} onChange={(e) => kryss(felt, verdi, e.target.checked)} />
      <span>{tekst}</span>
    </label>
  )
  return (
    <form className="filterskjema" noValidate onSubmit={(e) => e.preventDefault()}>
      <div className="filterhode">
        <h2>{t("t2.filter")}</h2>
        {/* Anledningen og stedet står igjen. De må være med i en forespørsel. */}
        <button
          type="button"
          className="lenke"
          onClick={() => endre({ levering: [], avstand: 0, produkter: [], farger: [], blomster: [], usproytet: false })}
        >
          {t("t2.nullstill")}
        </button>
      </div>
      <fieldset className="fasett">
        <legend>{t("t2.fAnledning")}</legend>
        <div className="brikker liten">
          {ANLEDNINGER.map((a) => (
            <label key={a} className="brikke">
              <input
                type="radio"
                name={`${id}-anledning`}
                checked={svar.anledning === a}
                onChange={() => endre({ anledning: a })}
              />
              <span>{t(`anledning.${a}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="fasett">
        <legend>{t("t2.fHvor")}</legend>
        <label className="visuelt-skjult" htmlFor={`${id}-sted`}>
          {t("t1.sted")}
        </label>
        <input
          id={`${id}-sted`}
          className="tekstfelt liten"
          placeholder={t("t1.sted")}
          value={svar.sted}
          onChange={(e: ChangeEvent<HTMLInputElement>) => endre({ sted: e.target.value })}
        />
        <div className="brikker liten">{LEVERING.map((l) => brikke("levering", l, t(`levering.${l}`)))}</div>
        <p className="undernavn">{t("t2.avstand")}</p>
        <div className="brikker liten">
          {AVSTANDER.map((a) => (
            <label key={a} className="brikke">
              <input
                type="radio"
                name={`${id}-avstand`}
                checked={svar.avstand === a}
                onChange={() => endre({ avstand: a })}
              />
              <span>{a ? `${a} km` : t("t2.heleLandet")}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="fasett">
        <legend>{t("t2.fHva")}</legend>
        <div className="brikker liten">{PRODUKTER.map((p) => brikke("produkter", p, t(`produkt.${p}`)))}</div>
      </fieldset>
      <fieldset className="fasett">
        <legend>{t("t2.fFarger")}</legend>
        <Fargevalg t={t} svar={svar} kryss={kryss} liten />
      </fieldset>
      {blomster.length > 0 && (
        <fieldset className="fasett">
          <legend>{t("t2.fBlomster")}</legend>
          <div className="brikker liten">
            {[...blomster, null].map((b) => (
              <Blomst key={b?.handle ?? OVERRASK} t={t} blomst={b} svar={svar} kryss={kryss} liten />
            ))}
          </div>
        </fieldset>
      )}
      <fieldset className="fasett">
        <legend className="visuelt-skjult">{t("t2.dyrking")}</legend>
        <label className="bryterrad">
          <input type="checkbox" checked={svar.usproytet} onChange={(e) => endre({ usproytet: e.target.checked })} />
          <span className="spor" aria-hidden="true" />
          <span>{t("t2.usproytet")}</span>
        </label>
      </fieldset>
    </form>
  )
}

// Portrettet i utsnittet bonden har valgt, eller forbokstaven når hun ikke har bilde.
function Portrett({ bonde, zoom = false }: { bonde: Kandidat; zoom?: boolean }) {
  if (!bonde.bilde) {
    return (
      <span className="uten-bilde" aria-hidden="true">
        {bonde.merke.charAt(0)}
      </span>
    )
  }
  const fokus = bonde.bilde_fokus ?? "50% 50%"
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={bonde.bilde}
      alt=""
      loading="lazy"
      style={{ objectPosition: fokus, transformOrigin: fokus, scale: zoom && bonde.bilde_zoom ? String(bonde.bilde_zoom) : undefined }}
    />
  )
}

// «12 km», «120 km». Under halvannen er det «1 km». Over hundre rundes til nærmeste ti, som i skissen.
const visKm = (km: number) => `${km < 1.5 ? 1 : km < 100 ? Math.round(km) : Math.round(km / 10) * 10} km`

// TRINN 2: bøndene som passer, og de andre under.
function Liste({
  t,
  lapp,
  kandidater,
  svar,
  valgt,
  settValgt,
  filterknapp,
  apneFilter,
}: {
  t: T
  lapp: (l: Lapp) => string
  kandidater: Kandidater
  svar: Svar
  valgt: string[]
  settValgt: (fn: (v: string[]) => string[]) => void
  filterknapp: React.RefObject<HTMLButtonElement | null>
  apneFilter: () => void
}) {
  const ja = kandidater.bonder.filter((b) => b.passer)
  const nei = kandidater.bonder.filter((b) => !b.passer)
  const aktive = [svar.anledning, svar.levering.length, svar.produkter.length, svar.farger.length, svar.blomster.length, svar.usproytet].filter(Boolean).length
  const kort = (b: Kandidat) => {
    const erValgt = valgt.includes(b.handle)
    return (
      <li key={b.handle} className={`bondekort${erValgt ? " valgt" : ""}`}>
        <span className="bondebilde">
          <Portrett bonde={b} zoom />
        </span>
        <div className="bondetekst">
          <h3>{b.merke}</h3>
          <p className="hvemhvor">
            {b.navn} · {b.sted}
            {b.km !== null && (
              <>
                {" · "}
                <b>{visKm(b.km)}</b>
              </>
            )}
          </p>
          {b.treff.length > 0 && (
            <ul className="lapper">
              {b.treff.map((l, i) => (
                <li key={i}>{lapp(l)}</li>
              ))}
            </ul>
          )}
          {b.mangler.length > 0 && (
            <ul className="lapper ikke">
              {b.mangler.map((l, i) => (
                <li key={i}>{lapp(l)}</li>
              ))}
            </ul>
          )}
          <p className="svartid">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 7.5V12l3 2" />
            </svg>
            {t(`t2.svartid.${b.svartid === "dag" || b.svartid === "uke" ? b.svartid : "to"}`)} ·{" "}
            {/* Ny fane, så det hun har fylt ut, står når hun kommer tilbake. */}
            <a className="lenke" href={bondeadresse(b.handle)} target="_blank" rel="noopener">
              {t("t2.seSiden")}
              <span className="visuelt-skjult"> {b.merke}</span>
            </a>
          </p>
        </div>
        <label className="sendtil">
          <input
            type="checkbox"
            checked={erValgt}
            disabled={!erValgt && valgt.length >= MAKS}
            onChange={(e) =>
              settValgt((v) => (e.target.checked ? [...v.filter((h) => h !== b.handle), b.handle] : v.filter((h) => h !== b.handle)))
            }
          />
          <span className="boks" aria-hidden="true" />
          <span>
            {t("t2.sendTil")} <span className="visuelt-skjult">{b.merke}</span>
          </span>
        </label>
      </li>
    )
  }
  return (
    <>
      <div className="trefftopp">
        <p id="antall" aria-live="polite">
          <b>{t("t2.antall", { antall: ja.length })}</b>
          {kandidater.sted ? ` ${t("t2.naer", { sted: kandidater.sted.navn })}` : ""}
        </p>
        <button type="button" className="filterknapp" ref={filterknapp} aria-haspopup="dialog" onClick={apneFilter}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
            <circle cx="16" cy="7" r="2" />
            <circle cx="10" cy="17" r="2" />
          </svg>
          {t("t2.filter")}
          {aktive ? ` (${aktive})` : ""}
        </button>
      </div>
      {!kandidater.sted && svar.sted.trim() && <p className="ukjentsted">{t("t2.ukjentSted", { sted: svar.sted.trim() })}</p>}
      <ul className="bondeliste">
        {ja.length ? ja.map(kort) : <li className="ingentreff">{kandidater.bonder.length ? t("t2.ingen") : t("t2.ingenBonder")}</li>}
      </ul>
      {nei.length > 0 && (
        <details className="andre">
          <summary>{t("t2.andre", { antall: nei.length })}</summary>
          <p className="andrelinje">{t("t2.andreLinje")}</p>
          <ul className="bondeliste">{nei.map(kort)}</ul>
        </details>
      )}
    </>
  )
}

// Teksten på en lapp. Listene settes sammen med «og» (det som passer) eller «eller» (det som mangler).
function lappTekst(t: T, format: Format, l: Lapp) {
  const og = (deler: string[]) => format.list(deler, { type: "conjunction" })
  const eller = (deler: string[]) => format.list(deler, { type: "disjunction" })
  // Listene er nøkler for produktene og fargene, og navn for blomstene. De slås opp bare for lappen som trenger dem.
  const produkter = () => (l.liste ?? []).map((p) => t(`produktOrd.${p}`))
  const farger = () => (l.liste ?? []).map((f) => t(`farge.${f}`).toLowerCase())
  const blomster = () => (l.liste ?? []).map((b) => b.toLowerCase())
  const [kode, verdi] = l.kode.split(".")
  switch (kode) {
    case "tar":
    case "tarIkke":
      return t(`lapp.${kode}.${verdi}`)
    case "tilbyr":
      return t("lapp.tilbyr", { liste: og(produkter()) })
    case "tilbyrIkke":
      return t("lapp.tilbyrIkke", { liste: eller(produkter()) })
    case "farger": {
      const tekst = og(farger())
      return tekst.charAt(0).toUpperCase() + tekst.slice(1)
    }
    case "ikkeFarger":
      return t("lapp.ikkeFarger", { liste: eller(farger()) })
    case "dyrker":
      return t("lapp.dyrker", { liste: og(blomster()) })
    case "dyrkerIkke":
      return t("lapp.dyrkerIkke", { liste: eller(blomster()) })
    case "leverer":
    case "levererIkke":
      return t(`lapp.${kode}`, { sted: l.sted ?? "" })
    default:
      return t(`lapp.${kode as "hentes"}`)
  }
}

// TRINN 3: SE OVER OG SEND.
function Trinn3({
  t,
  format,
  svar,
  valgte,
  blomster,
  stedNavn,
  fjern,
  ga,
  tittel,
  sendt,
}: {
  t: T
  format: Format
  svar: Svar
  valgte: Kandidat[]
  blomster: Blomstvalg[]
  // Stedet postnummeret ble slått opp til, som «Stavanger».
  stedNavn: string | null
  fjern: (handle: string) => void
  ga: (til: 1 | 2 | 3) => void
  tittel: (el: HTMLHeadingElement | null) => void
  sendt: (epost: string) => void
}) {
  const [kontakt, settKontakt] = useState({ navn: "", epost: "", telefon: "", nyhetsbrev: false, felle: "" })
  const [feil, settFeil] = useState<{ navn?: string; epost?: string; send?: string }>({})
  const [sender, startSend] = useTransition()
  const navn = useRef<HTMLInputElement>(null)
  const epost = useRef<HTMLInputElement>(null)
  const blomstnavn = new Map(blomster.map((b) => [b.handle, b.navn]))
  const rader: [string, string][] = (
    [
      ["anledning", svar.anledning ? t(`anledning.${svar.anledning}`) : ""],
      [
        "nar",
        svar.fleksibel
          ? t("sammendrag.fleksibel")
          : svar.dato
            ? format.dateTime(new Date(`${svar.dato}T12:00:00Z`), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
            : "",
      ],
      ["hvor", [/^\d/.test(svar.sted.trim()) && stedNavn ? `${svar.sted.trim()} ${stedNavn}` : svar.sted.trim(), svar.levering.map((l) => t(`levering.${l}`).toLowerCase()).join(", ")].filter(Boolean).join(", ")],
      ["hva", svar.produkter.map((p) => t(`produkt.${p}`)).join(", ")],
      ["farger", svar.farger.map((f) => t(`farge.${f}`)).join(", ")],
      ["blomster", svar.blomster.map((b) => (b === OVERRASK ? t("overrask") : blomstnavn.get(b) ?? b)).join(", ")],
      ["budsjett", svar.budsjett ? t(`budsjett.${svar.budsjett}`) : ""],
      ["mer", svar.tekst.trim()],
      ["usproytet", svar.usproytet ? t("sammendrag.ja") : ""],
    ] as [string, string][]
  ).filter(([, verdi]) => verdi)

  const send = (e: FormEvent) => {
    e.preventDefault()
    const feilNavn = kontakt.navn.trim() ? undefined : t("t3.feilNavn")
    const feilEpost = !kontakt.epost.trim()
      ? t("t3.feilEpost")
      : epost.current?.validity.valid
        ? undefined
        : t("t3.feilEpostForm")
    settFeil({ navn: feilNavn, epost: feilEpost })
    if (feilNavn || feilEpost) {
      ;(feilNavn ? navn : epost).current?.focus()
      return
    }
    startSend(async () => {
      const svaret = await sendForesporsel(
        svar,
        valgte.map((b) => b.handle),
        { ...kontakt, navn: kontakt.navn.trim(), epost: kontakt.epost.trim(), telefon: kontakt.telefon.trim() }
      )
      if ("feil" in svaret) {
        settFeil({ send: svaret.feil })
      } else {
        sendt(kontakt.epost.trim())
      }
    })
  }

  return (
    <div>
      <header className="trinntopp">
        <p className="overlinje">{t("trinn.steg", { nr: 3 })}</p>
        <h1 id="t3tittel" tabIndex={-1} ref={tittel}>
          {t("t3.tittel")}
        </h1>
        <p>{t("t3.ingress")}</p>
      </header>
      <div className="oversikt">
        <section className="kort" aria-labelledby="dittonske">
          <header className="korthode">
            <h2 id="dittonske">{t("t3.onsket")}</h2>
            <button type="button" className="lenke" onClick={() => ga(1)}>
              {t("t3.endre")}
            </button>
          </header>
          <dl className="sammendrag">
            {rader.map(([felt, verdi]) => (
              <div key={felt}>
                <dt>{t(`sammendrag.${felt as "anledning"}`)}</dt>
                <dd>{verdi}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="kort" aria-labelledby="mottakere">
          <header className="korthode">
            <h2 id="mottakere">{t("t3.sendesTil")}</h2>
            <button type="button" className="lenke" onClick={() => ga(2)}>
              {t("t3.velgFlere")}
            </button>
          </header>
          <ul className="valgteliste">
            {valgte.map((b) => (
              <li key={b.handle}>
                <Portrett bonde={b} />
                <span>
                  <b>{b.merke}</b>
                  {b.navn}, {b.sted}
                </span>
                <button type="button" className="fjern" onClick={() => fjern(b.handle)}>
                  {t("t3.fjern")}
                  <span className="visuelt-skjult"> {b.merke}</span>
                </button>
              </li>
            ))}
          </ul>
          {!valgte.length && (
            <p className="ingenvalgt">
              {t("t3.ingenValgt")}{" "}
              <button type="button" className="lenke" onClick={() => ga(2)}>
                {t("t3.velgBonder")}
              </button>
            </p>
          )}
        </section>
      </div>
      <form className="kort kontakt" noValidate onSubmit={send}>
        <h2>{t("t3.hvem")}</h2>
        <p className="kontaktlinje">
          {t("t3.hvemLinje")} <Personvernlenke />
        </p>
        <div className="felter">
          <div className="felt">
            <label htmlFor="navn">{t("t3.navn")}</label>
            <input
              id="navn"
              ref={navn}
              autoComplete="name"
              required
              maxLength={100}
              aria-describedby="navnfeil"
              aria-invalid={feil.navn ? true : undefined}
              value={kontakt.navn}
              onChange={(e) => settKontakt((k) => ({ ...k, navn: e.target.value }))}
            />
            <p className="feil" id="navnfeil">
              {feil.navn ?? ""}
            </p>
          </div>
          <div className="felt">
            <label htmlFor="epost">{t("t3.epost")}</label>
            <input
              id="epost"
              ref={epost}
              type="email"
              autoComplete="email"
              required
              maxLength={200}
              aria-describedby="epostfeil"
              aria-invalid={feil.epost ? true : undefined}
              value={kontakt.epost}
              onChange={(e) => settKontakt((k) => ({ ...k, epost: e.target.value }))}
            />
            <p className="feil" id="epostfeil">
              {feil.epost ?? ""}
            </p>
          </div>
          <div className="felt">
            <label htmlFor="telefon">
              {t("t3.telefon")} <span>{t("t3.valgfri")}</span>
            </label>
            <input
              id="telefon"
              type="tel"
              autoComplete="tel"
              maxLength={40}
              value={kontakt.telefon}
              onChange={(e) => settKontakt((k) => ({ ...k, telefon: e.target.value }))}
            />
          </div>
        </div>
        {/* Fella mot roboter: et felt mennesker ikke ser. Er det fylt ut, sendes ingenting. */}
        <div className="visuelt-skjult" aria-hidden="true">
          <label htmlFor="nettsted">{t("t3.felle")}</label>
          <input
            id="nettsted"
            tabIndex={-1}
            autoComplete="off"
            value={kontakt.felle}
            onChange={(e) => settKontakt((k) => ({ ...k, felle: e.target.value }))}
          />
        </div>
        <label className="avkryss">
          <input
            type="checkbox"
            checked={kontakt.nyhetsbrev}
            onChange={(e) => settKontakt((k) => ({ ...k, nyhetsbrev: e.target.checked }))}
          />
          <span className="boks" aria-hidden="true" />
          <span>{t("t3.nyhetsbrev")}</span>
        </label>
        <p className="feilsamlet sendfeil" role="alert">
          {feil.send ?? ""}
        </p>
        <div className="sendrad">
          <button type="button" className="knapp sekundaer" onClick={() => ga(2)}>
            {t("t2.tilbake")}
          </button>
          <button className="knapp" disabled={!valgte.length || sender}>
            {sender ? t("t3.sender") : valgte.length ? t("t3.send", { antall: valgte.length }) : t("t3.velgMinst")}
          </button>
        </div>
        <p className="smatekst">{t("t3.smatekst")}</p>
      </form>
    </div>
  )
}

// KVITTERINGEN: hva som skjer nå.
function Kvittering({
  t,
  format,
  sendt,
  tittel,
}: {
  t: T
  format: Format
  sendt: { bonder: string[]; epost: string }
  tittel: (el: HTMLHeadingElement | null) => void
}) {
  const b = (deler: ReactNode) => <b>{deler}</b>
  return (
    <div className="kvittering">
      <div className="sendtmerke" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>
      <h1 id="sendttittel" tabIndex={-1} ref={tittel}>
        {t("sendt.tittel")}
      </h1>
      <p className="sendtlinje">{t("sendt.linje", { antall: sendt.bonder.length })}</p>
      <ol className="naa">
        <li>
          <b>{t("sendt.beskjed")}</b>
          <span>{t("sendt.beskjedLinje", { bonder: format.list(sendt.bonder, { type: "conjunction" }) })}</span>
        </li>
        <li>
          <b>{t("sendt.svarer")}</b>
          <span>{t.rich("sendt.svarerLinje", { epost: sendt.epost, b })}</span>
        </li>
        <li>
          <b>{t("sendt.velger")}</b>
          <span>{t("sendt.velgerLinje")}</span>
        </li>
      </ol>
      <p className="sendtbunn">
        <Link className="knapp" href="/dropp">
          {t("sendt.droppene")}
        </Link>
      </p>
    </div>
  )
}
