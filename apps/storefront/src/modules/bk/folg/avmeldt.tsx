"use client"

import type {
  Avmelding,
  Avmeldingsgrunn,
  Avmeldingsvalg,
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
import { velgEtter } from "./handlinger"
import { Bjelle, Brev, Kalender, Klokke, Kryss, Merke, Pause } from "./ikoner"

// AVMELDINGEN (design/blaatrykk/varsler-av-valg.html). Valgene står først, og ingenting endres før hun velger: siden
// endrer ikke noe når den åpnes, for lenkeskannere åpner lenker i e-post (docs/folg-og-varsler.md, regel 5).
// Hvert valg er ett trykk og erstatter det forrige. Full avmelding er et kort som de andre, sist. Etter et valg står
// det som gjelder nå øverst, med «Angre». «Hvorfor?» vises bare når hun er meldt av.
// alt: ukesamlingen om flere ting, der lenken gjelder all e-post. Da er «Meld av alt» det eneste valget.

type Kort = Exclude<Avmeldingsvalg, "alt">

const IKON: Record<Kort, () => ReactNode> = {
  bare_dropp: Bjelle,
  uten_frist: Klokke,
  uke: Kalender,
  pause: Pause,
  sjelden: Brev,
  av: Kryss,
}
const GRUNNER: Avmeldingsgrunn[] = [
  "for_mange",
  "ikke_interessant",
  "aldri_bedt",
  "annet",
]
const PAUSE_DAGER = 30

// Ord med bindestrek («e-poster») deles ikke over to linjer ved bindestreken.
const hele = (tekst: string) =>
  tekst
    .split(/(\S+-\S+)/)
    .map((del, i) =>
      i % 2 ? (
        <span key={i} className="helord">
          {del}
        </span>
      ) : (
        del
      )
    )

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
  const [grunn, settGrunn] = useState<Avmeldingsgrunn | null>(null)
  const [takk, settTakk] = useState<string | null>(null)
  const [venter, startOverforing] = useTransition()
  const { si, beskjed } = useBeskjed()
  const status = useRef<HTMLHeadingElement>(null)
  const takkRef = useRef<HTMLParagraphElement>(null)
  // Fokus til overskriften etter et valg, og til takken etter «Hvorfor?», når de er tegnet.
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

  const na = avmelding.tilstand
  const nyhetsbrev = avmelding.type === "nyhetsbrev"
  // Spørsmålet og de milde valgene gjelder bonden eller planten. Full avmelding gjelder alt lenken gjelder: i
  // velkomsten til en som også krysset av for nyhetsbrevet, «Skabiosa og nyhetsbrevet».
  const navn = avmelding.navn
  const navnAv = avmelding.ogsa_nyhetsbrev
    ? format.list([navn, t("nyhetsbrevet")], { type: "conjunction" })
    : navn
  const dato = (iso: string | Date) =>
    format.dateTime(new Date(iso), { day: "numeric", month: "long" })
  // Når en pause som startes nå, slutter. Regnes én gang, ikke ved hver tegning.
  const [omPause] = useState(
    () => new Date(Date.now() + PAUSE_DAGER * 86400000)
  )
  const epost = { epost: avmelding.epost, b: (x: ReactNode) => <b>{x}</b> }
  const gjelder = t.rich("gjelder", epost)

  const velg = (valg: EtterAvmelding) =>
    startOverforing(async () => {
      const svar = await velgEtter(nokkel, { valg })
      if ("feil" in svar) {
        si(svar.feil)
        return
      }
      settAvmelding(svar.avmelding)
      si(tb("lagret"))
      settFokusStatus((n) => n + 1)
    })

  // Teksten øverst: spørsmålet før hun har valgt, så det som gjelder nå.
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
            : avmelding.type === "plante"
            ? t("klarPlante", { navn })
            : t("klar", { navn }),
          linje: t.rich("klarLinje", epost),
          merke: "pa",
        }
      case "av":
        return {
          tekst: nyhetsbrev ? t("avNyhetsbrev") : t("av", { navn: navnAv }),
          linje: gjelder,
          merke: "av",
        }
      case "pause":
        return {
          tekst: t("pause", { dato: dato(avmelding.pause_til ?? omPause) }),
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
          tekst: t(`valg.${na}Status`, { navn }),
          linje: gjelder,
          merke: "pa",
        }
    }
  })()

  // Tittelen og linjen på hvert kort.
  const kort = (v: Kort): [string, string] => {
    switch (v) {
      case "av":
        return nyhetsbrev
          ? [t("valg.avNyhetsbrev"), t("valg.avNyhetsbrevLinje")]
          : [t("valg.av", { navn: navnAv }), t("valg.avLinje")]
      case "pause":
        return [t("valg.pause"), t("valg.pauseLinje", { dato: dato(omPause) })]
      case "uke":
        return [
          t("valg.uke"),
          nyhetsbrev ? t("valg.ukeLinjeNyhetsbrev") : t("valg.ukeLinje"),
        ]
      default:
        return [t(`valg.${v}`, { navn }), t(`valg.${v}Linje`)]
    }
  }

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
      settTakk(grunn === "aldri_bedt" ? t("takkAldri") : t("takk"))
    })
  }

  const bilde = avmelding.bilde
  const altAv = na === "alt" || na === "aldri" || avmelding.sperre !== null
  // Stoppet: bare full avmelding, for et nei skal alltid gå. Sperret: ingen kort.
  const kortene = avmelding.valg.filter(
    (v): v is Kort =>
      v !== "alt" &&
      avmelding.sperre !== "sperret" &&
      (avmelding.sperre !== "stoppet" || v === "av")
  )
  // «Hvorfor?» hører til når hun er meldt av med lenken. Takken etter «aldri bedt om dette» blir stående.
  const visHvorfor =
    na === "av" ||
    (na === "alt" && avmelding.angre) ||
    (na === "aldri" && takk !== null)
  const folger = avmelding.alt
  // Listen viser hva «alt» er. Følger hun ikke noe annet enn det lenken gjelder, står det i stedet. I ukesamlingen
  // gjelder lenken alt, så der står listen alltid.
  const visListe =
    folger.annet ||
    (alt &&
      (folger.bonder.length > 0 ||
        folger.planter.length > 0 ||
        folger.nyhetsbrev))

  return (
    <div className="vs avside">
      <section
        className={avmelding.angre ? "kvittert" : "kvittert klar"}
        aria-labelledby="vs-status"
      >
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
            {hele(visning.tekst)}
          </h1>
          <p className="statuslinje">{visning.linje}</p>
        </div>
        {avmelding.angre && (
          <button
            type="button"
            className="knapp kontur angreknapp"
            disabled={venter}
            onClick={() => velg("angre")}
          >
            {t("angre")}
          </button>
        )}
      </section>

      {!alt && kortene.length > 0 && (
        <section className="avvalg">
          <ul className="hellervalg" aria-labelledby="vs-status">
            {kortene.map((v) => {
                const Ikon = IKON[v]
                const [tittel, linje] = kort(v)
                // Full avmelding står som valgt når hovedfølgingen er avsluttet, også når adressen er stoppet.
                const valgt = na === v || (v === "av" && avmelding.avmeldt)
                return (
                  <li key={v}>
                    <button
                      type="button"
                      aria-pressed={valgt}
                      disabled={venter}
                      onClick={() => !valgt && velg(v)}
                    >
                      <span className="ikon" aria-hidden="true">
                        <Ikon />
                      </span>
                      <span className="valgtekst">
                        <b>{hele(tittel)}</b>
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

      {/* Boksen viser hva «alt» er for henne, så hun ser hva hun melder seg av før hun trykker. */}
      <section className="altav" aria-labelledby="vs-alt">
        <div>
          <h2 id="vs-alt">{t("altTittel")}</h2>
          <p>{t("altTekst")}</p>
          {visListe ? (
            <dl className="altliste">
              {folger.bonder.length > 0 && (
                <div>
                  <dt>{t("altBonder")}</dt>
                  <dd>{folger.bonder.join(", ")}</dd>
                </div>
              )}
              {folger.planter.length > 0 && (
                <div>
                  <dt>{t("altPlanter")}</dt>
                  <dd>{folger.planter.join(", ")}</dd>
                </div>
              )}
              {folger.nyhetsbrev && (
                <div>
                  <dt>{t("altNyhetsbrev")}</dt>
                  <dd>{t("altNyhetsbrevNavn")}</dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="altingen">{t("altIngenAnnet")}</p>
          )}
          <p className="altlenke">
            <Link
              className="lenke"
              href={`/varsler/${encodeURIComponent(avmelding.lenke)}`}
            >
              {t("altEndre")}
            </Link>
          </p>
        </div>
        <button
          type="button"
          className="knapp kontur"
          disabled={altAv || venter}
          onClick={() => velg("alt")}
        >
          {altAv ? t("meldtAv") : t("altKnapp")}
        </button>
      </section>

      {visHvorfor && (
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
      {beskjed}
    </div>
  )
}
