"use client"

import type {
  Avmelding,
  Avmeldingsgrunn,
  EtterAvmelding,
} from "@lib/bk/folging"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import {
  CSSProperties,
  FormEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react"
import { useBeskjed } from "./beskjed"
import { meldAvNa, velgEtter } from "./handlinger"
import { Bjelle, Brev, Kalender, Klokke, Merke, Pause, Sort } from "./ikoner"

// AVMELDT (design/blaatrykk/varsler-av.html). Avmeldingen har skjedd når siden vises. Ett trykk melder av alt fra bonden,
// planten eller nyhetsbrevet. Siden lar henne så snevre inn eller utvide, med ett trykk per valg, og si hvorfor.

type Tilstand = Avmelding["tilstand"]
type Hellervalg = Exclude<EtterAvmelding, "angre" | "alt">

const IKON: Record<Hellervalg, () => ReactNode> = {
  bare_dropp: Bjelle,
  uten_frist: Klokke,
  uke: Kalender,
  pause: Pause,
  bare_sort: Sort,
  sjelden: Brev,
}
const GRUNNER: Avmeldingsgrunn[] = [
  "for_mange",
  "ikke_interessant",
  "aldri_bedt",
  "annet",
]
const PAUSE_DAGER = 30

// Tilstanden øverst kommer fra Medusa (Avmelding.tilstand): «av» første gang, og det hun valgte sist når lenken åpnes
// på nytt.
// Før hun har trykket («klar») vises bare «Meld av»-knappen: siden melder ikke av når den åpnes, for lenkeskannere
// åpner lenker i e-post (docs/folg-og-varsler.md, regel 5). alt: ukesamlingen, der knappen stopper all e-post.
export default function Avmeldt({
  nokkel,
  start,
  alt,
}: {
  nokkel: string
  start: Avmelding
  alt: boolean
}) {
  const t = useTranslations("folg.av")
  const tb = useTranslations("folg.beskjed")
  const format = useFormatter()
  const [avmelding, settAvmelding] = useState(start)
  const [na, settNa] = useState<Tilstand>(start.tilstand)
  const [grunn, settGrunn] = useState<Avmeldingsgrunn | null>(null)
  const [takk, settTakk] = useState<string | null>(null)
  const [venter, startOverforing] = useTransition()
  const { si, beskjed } = useBeskjed()
  const status = useRef<HTMLHeadingElement>(null)
  const takkRef = useRef<HTMLParagraphElement>(null)
  // Fokus til overskriften etter «Angre» og «Meld av alt», og til takken etter «Hvorfor?», når de er tegnet.
  const [fokusStatus, settFokusStatus] = useState(0)
  useEffect(() => {
    if (fokusStatus) {
      status.current?.focus()
    }
  }, [fokusStatus])
  useEffect(() => {
    if (takk) {
      takkRef.current?.focus()
    }
  }, [takk])

  const nyhetsbrev = avmelding.type === "nyhetsbrev"
  const navn = avmelding.navn
  const sort = avmelding.sort?.navn ?? ""
  const dato = (iso: string | Date) =>
    format.dateTime(new Date(iso), { day: "numeric", month: "long" })
  // Når en pause som startes nå, slutter. Regnes én gang, ikke ved hver tegning.
  const [omPause] = useState(
    () => new Date(Date.now() + PAUSE_DAGER * 86400000)
  )
  const pauseTil = avmelding.status.pause_til ?? omPause.toISOString()
  const gjelder = t.rich("gjelder", {
    epost: avmelding.epost,
    b: (x) => <b>{x}</b>,
  })

  const velg = (valg: EtterAvmelding, ny: Tilstand, fokus = false) =>
    startOverforing(async () => {
      const svar = await velgEtter(nokkel, {
        valg,
        sort_id: valg === "bare_sort" ? avmelding.sort?.id : undefined,
      })
      if ("feil" in svar) {
        si(svar.feil)
        return
      }
      settAvmelding(svar.avmelding)
      settNa(ny)
      si(tb("lagret"))
      if (fokus) {
        settFokusStatus((n) => n + 1)
      }
    })

  // «Meld av»: først nå skjer avmeldingen. Så vises valgene.
  const meldAvNaa = () =>
    startOverforing(async () => {
      const svar = await meldAvNa(nokkel, alt)
      if ("feil" in svar) {
        si(svar.feil)
        return
      }
      settAvmelding(svar.avmelding)
      settNa(svar.avmelding.tilstand)
      settFokusStatus((n) => n + 1)
    })

  // Teksten øverst følger det hun har valgt.
  const visning: {
    tekst: string
    linje: ReactNode
    merke: "av" | "pa" | "pause"
  } = (() => {
    switch (na) {
      case "klar":
        return {
          tekst: alt
            ? t("klarAlt")
            : nyhetsbrev
            ? t("klarNyhetsbrev")
            : t("klar", { navn }),
          linje: gjelder,
          merke: "pa",
        }
      case "av":
        return {
          tekst: nyhetsbrev ? t("avNyhetsbrev") : t("av", { navn }),
          linje: gjelder,
          merke: "av",
        }
      case "igjen":
        return {
          tekst: nyhetsbrev ? t("igjenNyhetsbrev") : t("igjen", { navn }),
          linje: gjelder,
          merke: "pa",
        }
      case "pause":
        return {
          tekst: t("pause", { dato: dato(pauseTil) }),
          linje: (
            <>
              {t("pauseLinje")} {gjelder}
            </>
          ),
          merke: "pause",
        }
      case "alt":
        return {
          tekst: t("alt"),
          linje: (
            <>
              {t("altLinje")} {gjelder}
            </>
          ),
          merke: "av",
        }
      case "aldri":
        return { tekst: t("aldri"), linje: t("aldriLinje"), merke: "av" }
      case "uke":
        return {
          tekst: nyhetsbrev
            ? t("valg.ukeStatusNyhetsbrev")
            : t("valg.ukeStatus", { navn }),
          linje: gjelder,
          merke: "pa",
        }
      default:
        return {
          tekst: t(`valg.${na}Status`, { navn, sort }),
          linje: gjelder,
          merke: "pa",
        }
    }
  })()

  const sendGrunn = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!grunn) {
      return
    }
    const tekst =
      grunn === "annet"
        ? String(new FormData(e.currentTarget).get("tekst") ?? "").trim()
        : ""
    startOverforing(async () => {
      const svar = await velgEtter(nokkel, { grunn, tekst: tekst || undefined })
      if ("feil" in svar) {
        si(svar.feil)
        return
      }
      settAvmelding(svar.avmelding)
      if (grunn === "aldri_bedt") {
        settNa("aldri")
      }
      settTakk(grunn === "aldri_bedt" ? t("takkAldri") : t("takk"))
    })
  }

  const bilde = avmelding.bilde
  const altAv = na === "alt" || na === "aldri"

  return (
    <div className="vs avside">
      <section className="kvittert" aria-labelledby="vs-status">
        <div className="kvittertbilde">
          <span className={bilde?.portrett ? "avbilde" : "avbilde hode"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bilde?.url ?? "/blaatrykk/hoder/zinnia-korall.webp"}
              alt=""
              style={
                bilde?.portrett
                  ? ({
                      "--fokus": bilde.fokus ?? "50% 50%",
                      "--zoom": bilde.zoom ?? 1,
                    } as CSSProperties)
                  : undefined
              }
            />
          </span>
          <span className="merke" data-merke={visning.merke} aria-hidden="true">
            <Merke />
          </span>
        </div>
        <div className="kvitterttekst" aria-live="polite">
          <h1 id="vs-status" ref={status} tabIndex={-1}>
            {visning.tekst}
          </h1>
          <p className="statuslinje">{visning.linje}</p>
        </div>
        {na === "klar" ? (
          <button
            type="button"
            className="knapp angreknapp"
            disabled={venter}
            onClick={meldAvNaa}
          >
            {t("meldAvKnapp")}
          </button>
        ) : (
          na !== "igjen" &&
          na !== "aldri" && (
            <button
              type="button"
              className="knapp kontur angreknapp"
              disabled={venter}
              onClick={() => velg("angre", "igjen", true)}
            >
              {t("angre")}
            </button>
          )
        )}
      </section>

      {na !== "aldri" && na !== "klar" && (
        <section className="heller" aria-labelledby="vs-heller">
          <h2 id="vs-heller">{t("heller")}</h2>
          <ul className="hellervalg">
            {avmelding.valg
              .filter((v): v is Hellervalg => v !== "angre" && v !== "alt")
              .map((v) => {
                const Ikon = IKON[v]
                const linje =
                  v === "pause"
                    ? t("valg.pauseLinje", { dato: dato(omPause) })
                    : t(`valg.${v}Linje`, { navn, sort })
                return (
                  <li key={v}>
                    <button
                      type="button"
                      aria-pressed={na === v}
                      disabled={venter}
                      onClick={() => na !== v && velg(v, v)}
                    >
                      <span className="ikon" aria-hidden="true">
                        <Ikon />
                      </span>
                      <span className="valgtekst">
                        <b>{t(`valg.${v}`, { navn, sort })}</b>
                        <small>{linje}</small>
                      </span>
                      <span className="valgt" aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      </span>
                    </button>
                  </li>
                )
              })}
          </ul>
        </section>
      )}

      {na !== "klar" && (
        <section className="altav" aria-labelledby="vs-alt">
          <div>
            <h2 id="vs-alt">{t("altTittel")}</h2>
            <p>{t("altTekst")}</p>
          </div>
          <button
            type="button"
            className="knapp kontur"
            disabled={altAv || venter}
            onClick={() => velg("alt", "alt", true)}
          >
            {altAv ? t("meldtAv") : t("altKnapp")}
          </button>
        </section>
      )}

      {na !== "klar" && (
        <section className="hvorfor" aria-labelledby="vs-hvorfor">
          {takk ? (
            <p className="takk" ref={takkRef} tabIndex={-1}>
              {takk}
            </p>
          ) : (
            <form onSubmit={sendGrunn}>
              <fieldset>
                <legend>
                  <h2 id="vs-hvorfor">{t("hvorfor")}</h2>
                  <span>{t("valgfritt")}</span>
                </legend>
                <div className="grunner">
                  {GRUNNER.map((g) => (
                    <label key={g}>
                      <input
                        type="radio"
                        name="grunn"
                        value={g}
                        checked={grunn === g}
                        onChange={() => settGrunn(g)}
                      />
                      <span className="radio" aria-hidden="true" />
                      {t(`grunn.${g}`)}
                    </label>
                  ))}
                </div>
                {grunn === "annet" && (
                  <div className="annet">
                    <label htmlFor="vs-annet">{t("fortell")}</label>
                    <textarea
                      id="vs-annet"
                      name="tekst"
                      rows={3}
                      maxLength={1000}
                    />
                  </div>
                )}
                <button className="knapp" disabled={!grunn || venter}>
                  {t("sendSvar")}
                </button>
              </fieldset>
            </form>
          )}
        </section>
      )}

      <p className="noyaktig">
        <Link
          className="lenke"
          href={`/varsler/${encodeURIComponent(avmelding.lenke)}`}
        >
          {t("noyaktig")}
        </Link>
      </p>
      {beskjed}
    </div>
  )
}
