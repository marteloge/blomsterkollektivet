"use client"

import type { Bondevalg, Folgemal } from "@lib/bk/folging"
import Personvernlenke from "@modules/bk/juss/personvernlenke"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { FormEvent, KeyboardEvent, ReactNode, useEffect, useId, useRef, useState, useTransition } from "react"
import { useBeskjed } from "./beskjed"
import { endreVarsler, folgMal } from "./handlinger"
import { Bjelle, Hake, Konvolutt } from "./ikoner"
import { lastStatus, settStatus, useFolgestatus } from "./tilstand"
import "styles/folg.css"

// FØLG-KNAPPEN, brukt på bondens side og i plantebiblioteket (design/blaatrykk/folg.html og bonde.html).
// Uten innlogging åpner den boksen: hva hun vil få (for en bonde, alle tre på), e-posten, og nyhetsbrevet som et eget ja
// med tom boks. Hun følger med en gang og får en velkomst-e-post, uten å bekrefte (docs/folg-og-varsler.md).
// Innlogget følger hun med ett trykk. Knappen blir «Følger», og et nytt trykk gir menyen «Slutt å følge» og «Velg hva du får».

export type Folgeinfo = {
  mal: Folgemal
  // Navnet slik det står i en setning: «Følg skabiosa», «Du følger Blomster i Byen».
  navn: string
  // Blomsterhodet øverst i boksen, for en plante.
  bilde?: string | null
}

const BONDEVALG: Bondevalg[] = ["dropp", "frist", "hendelser"]
const ER_EPOST = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Følg og slutt å følge for en innlogget kunde, med beskjeden nederst.
function useEttTrykk(info: Folgeinfo, si: (tekst: string) => void) {
  const t = useTranslations("folg")
  const kilde = usePathname()
  const [venter, start] = useTransition()
  const folg = () =>
    start(async () => {
      const svar = await folgMal({ mal: info.mal, kilde })
      if ("feil" in svar) {
        si(svar.feil)
        return
      }
      settStatus(info.mal, svar.status)
      si(t("beskjed.folger", { navn: info.navn }))
    })
  const slutt = (folging_id: string) =>
    start(async () => {
      const svar = await endreVarsler(null, { handling: "slutt", folging_id })
      if ("feil" in svar) {
        si(svar.feil)
        return
      }
      settStatus(info.mal, { innlogget: true, folger: false, folging_id })
      si(t("beskjed.sluttet", { navn: info.navn }))
    })
  return { folg, slutt, venter }
}

export function Folgknapp({ info, variant }: { info: Folgeinfo; variant: "stor" | "kontur" | "liten" }) {
  const t = useTranslations("folg")
  const status = useFolgestatus(info.mal)
  const { si, beskjed } = useBeskjed()
  const { folg, slutt, venter } = useEttTrykk(info, si)
  const [meny, settMeny] = useState(false)
  const knapp = useRef<HTMLButtonElement>(null)
  const boks = useRef<HTMLDialogElement>(null)
  const omrade = useRef<HTMLSpanElement>(null)
  const menyId = useId()
  const folger = Boolean(status?.folger)
  const liten = variant === "liten"

  // Menyen lukkes ved et trykk utenfor.
  useEffect(() => {
    if (!meny) {
      return
    }
    const utenfor = (e: MouseEvent) => {
      if (!omrade.current?.contains(e.target as Node)) {
        settMeny(false)
      }
    }
    document.addEventListener("click", utenfor)
    return () => document.removeEventListener("click", utenfor)
  }, [meny])

  // Første valg i menyen får fokus når den åpnes.
  useEffect(() => {
    if (meny) {
      omrade.current?.querySelector<HTMLElement>(".folgmeny > *")?.focus()
    }
  }, [meny])

  const lukkMeny = () => {
    settMeny(false)
    knapp.current?.focus()
  }

  const trykk = async () => {
    // Knappen beholder fokus mens den venter, så den gjøres ikke disabled. Et trykk til mens den venter, gjør ingenting.
    if (venter) {
      return
    }
    if (folger) {
      settMeny(!meny)
      return
    }
    const na = status ?? (await lastStatus(info.mal))
    if (na.innlogget) {
      folg()
    } else {
      boks.current?.showModal()
    }
  }

  // Piltastene flytter mellom valgene i menyen. Escape lukker den.
  const tast = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === "Escape") {
      e.preventDefault()
      lukkMeny()
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      const valg = [...(omrade.current?.querySelectorAll<HTMLElement>(".folgmeny > *") ?? [])]
      const i = valg.indexOf(document.activeElement as HTMLElement)
      valg[(i + (e.key === "ArrowDown" ? 1 : -1) + valg.length) % valg.length]?.focus()
    }
  }

  const klasse = {
    stor: "knapp folgknapp",
    kontur: "knapp kontur sekundaer ikon folgknapp",
    liten: "folgknapp liten",
  }[variant]
  const tekst = folger ? t("knapp.folger") : variant === "stor" ? t("knapp.folgNavn", { navn: info.navn }) : t("knapp.folg")

  return (
    <span className="folgvelger" ref={omrade} onKeyDown={meny ? tast : undefined}>
      <button
        ref={knapp}
        type="button"
        className={folger ? `${klasse} folger` : klasse}
        onClick={trykk}
        aria-busy={venter || undefined}
        aria-label={
          liten || variant === "kontur"
            ? folger
              ? t("knapp.folgerNavn", { navn: info.navn })
              : t("knapp.folgNavn", { navn: info.navn })
            : undefined
        }
        aria-haspopup={folger ? "menu" : status?.innlogget ? undefined : "dialog"}
        aria-expanded={folger ? meny : undefined}
        aria-controls={folger && meny ? menyId : undefined}
      >
        <Bjelle />
        <Hake className="hake" />
        <span className="tekst">{tekst}</span>
      </button>
      {folger && meny && (
        <span className="folgmeny" id={menyId} role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              lukkMeny()
              if (status?.folging_id) {
                slutt(status.folging_id)
              }
            }}
          >
            {t("meny.slutt")}
          </button>
          <Link role="menuitem" href="/konto/varsler">
            {t("meny.velg")}
          </Link>
        </span>
      )}
      <Folgboks info={info} ref={boks} lukket={() => knapp.current?.focus()} />
      {beskjed}
    </span>
  )
}

// BOKSEN for å følge uten innlogging. To trinn: skjemaet, så «Du følger …».
function Folgboks({
  info,
  ref,
  lukket,
}: {
  info: Folgeinfo
  ref: React.RefObject<HTMLDialogElement | null>
  lukket: () => void
}) {
  const t = useTranslations("folg.boks")
  const tittel = useId()
  // Ny nøkkel nullstiller skjemaet hver gang boksen lukkes: nyhetsbrevet står alltid tomt når den åpnes.
  const [runde, settRunde] = useState(0)
  return (
    <dialog
      className="folgboks"
      ref={ref}
      aria-labelledby={tittel}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          ref.current?.close()
        }
      }}
      onClose={() => {
        settRunde((r) => r + 1)
        lukket()
      }}
    >
      <div className="inni">
        <header>
          <span className="boksehode" aria-hidden="true">
            {info.bilde && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={info.bilde} alt="" />
            )}
          </span>
          <button type="button" className="steng" aria-label={t("lukk")} onClick={() => ref.current?.close()}>
            ×
          </button>
        </header>
        <Folgskjema key={runde} info={info} tittelId={tittel} medValg={info.mal.type === "bonde"} iBoks />
      </div>
    </dialog>
  )
}

// SKJEMAET, i boksen og nederst på bondens side. Etterpå: «Du følger …» med adressen, og «Feil adresse?».
function Folgskjema(props: { info: Folgeinfo; tittelId: string; medValg: boolean; iBoks?: boolean; tittel?: ReactNode }) {
  const { info, tittelId, medValg, iBoks } = props
  const t = useTranslations("folg.boks")
  const kilde = usePathname()
  const [sendt, settSendt] = useState<string | null>(null)
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  const felt = useRef<HTMLInputElement>(null)
  const takk = useRef<HTMLHeadingElement>(null)
  const feltId = useId()
  const feilId = useId()
  const forrige = useRef(sendt)

  // Fokus til «Du følger …» etterpå, og tilbake til feltet ved «Skriv den på nytt». Bare når sendt har endret seg:
  // React kjører effekten to ganger ved start under utvikling, og fokus ved start ruller siden bort fra ankeret i
  // adressen (#kontakt i lenkene fra e-postene).
  useEffect(() => {
    if (forrige.current === sendt) {
      return
    }
    forrige.current = sendt
    if (sendt) {
      takk.current?.focus()
    } else {
      felt.current?.focus()
      felt.current?.select()
    }
  }, [sendt])

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const epost = String(data.get("epost") ?? "").trim()
    if (!ER_EPOST.test(epost)) {
      settFeil(epost ? t("ikkeEpost") : t("skrivEpost"))
      felt.current?.focus()
      return
    }
    const valg = medValg ? BONDEVALG.filter((v) => data.get(v)) : undefined
    if (valg && valg.length === 0) {
      settFeil(t("ingenValg"))
      return
    }
    settFeil(null)
    start(async () => {
      const svar = await folgMal({
        mal: info.mal,
        epost,
        valg,
        nyhetsbrev: data.get("nyhetsbrev") === "on",
        kilde,
        felle: String(data.get("felle") ?? "") || undefined,
      })
      if ("feil" in svar) {
        settFeil(svar.feil)
        return
      }
      settSendt(epost)
    })
  }

  if (sendt) {
    return (
      <div className="folgtakk">
        <Konvolutt className="konvolutt" />
        <h2 id={tittelId} ref={takk} tabIndex={-1}>
          {t("duFolger", { navn: info.navn })}
        </h2>
        <p>{t.rich("sendt", { epost: sendt, b: (x) => <b>{x}</b> })}</p>
        <p>{t("derKan")}</p>
        <button type="button" className="panytt" onClick={() => settSendt(null)}>
          {t("panytt")}
        </button>
      </div>
    )
  }

  return (
    <form className="folgskjema" onSubmit={send} noValidate>
      {iBoks && <h2 id={tittelId}>{t("tittel", { navn: info.navn })}</h2>}
      {!iBoks && props.tittel}
      {iBoks && !medValg && <p className="boksinfo">{t("plante", { navn: info.navn })}</p>}
      {medValg && (
        <fieldset className="folgvalgene">
          <legend>{t("fa")}</legend>
          {BONDEVALG.map((v) => (
            <label key={v}>
              <input type="checkbox" name={v} defaultChecked />
              <span className="boks" aria-hidden="true" />
              <span>
                <b>{v === "dropp" ? t("dropp", { navn: info.navn }) : t(v)}</b>
                {t(`${v}Linje`)}
              </span>
            </label>
          ))}
        </fieldset>
      )}
      {iBoks ? (
        <>
          <label className="feltnavn" htmlFor={feltId}>
            {t("epost")}
          </label>
          <input
            ref={felt}
            className="felt"
            id={feltId}
            type="email"
            name="epost"
            autoComplete="email"
            required
            placeholder={t("plassholder")}
            aria-invalid={feil ? true : undefined}
            aria-describedby={feilId}
            onInput={() => settFeil(null)}
          />
        </>
      ) : (
        <div className="epostlinje">
          <input
            ref={felt}
            className="felt"
            id={feltId}
            type="email"
            name="epost"
            autoComplete="email"
            required
            placeholder={t("epost")}
            aria-label={t("epost")}
            aria-invalid={feil ? true : undefined}
            aria-describedby={feilId}
            onInput={() => settFeil(null)}
          />
          <button className="knapp" disabled={venter}>
            {t("send")}
          </button>
        </div>
      )}
      <p className="feil" id={feilId} aria-live="polite">
        {feil}
      </p>
      {/* Fella mot roboter: et felt et menneske ikke ser. */}
      <input className="folgfelle" type="text" name="felle" tabIndex={-1} autoComplete="off" aria-label={t("felle")} />
      <label className="avkryss">
        <input type="checkbox" name="nyhetsbrev" />
        <span className="boks" aria-hidden="true" />
        <span>{t("nyhetsbrev")}</span>
      </label>
      {iBoks && (
        <button className="knapp send" disabled={venter}>
          {medValg ? t("sendNavn", { navn: info.navn }) : t("send")}
        </button>
      )}
      <p className="smatekst">
        {t("smaa")} <Personvernlenke />
      </p>
    </form>
  )
}

// FØLG NEDERST PÅ BONDENS SIDE: det samme som knappen i toppen, med de tre valgene på. Innlogget er det én knapp,
// eller «Du følger …» med lenken til innstillingene.
export function FolgDel({ info, tekst }: { info: Folgeinfo; tekst: string }) {
  const t = useTranslations("folg")
  const status = useFolgestatus(info.mal)
  const { si, beskjed } = useBeskjed()
  const { folg, venter } = useEttTrykk(info, si)
  const tittelId = useId()
  const tittel = (
    <>
      <h2 id={tittelId}>{t("bonde.tittel", { navn: info.navn })}</h2>
      <p>{tekst}</p>
    </>
  )

  if (status?.innlogget) {
    return (
      <div className="folgdel">
        {tittel}
        {status.folger ? (
          <p className="dufolger">
            {t("bonde.duFolger", { navn: info.navn })}{" "}
            <Link className="lenke" href="/konto/varsler">
              {t("bonde.velg")}
            </Link>
          </p>
        ) : (
          <button type="button" className="knapp" onClick={folg} disabled={venter}>
            {t("knapp.folgNavn", { navn: info.navn })}
          </button>
        )}
        {beskjed}
      </div>
    )
  }
  return (
    <div className="folgdel">
      <Folgskjema info={info} tittelId={tittelId} medValg={false} tittel={tittel} />
    </div>
  )
}
