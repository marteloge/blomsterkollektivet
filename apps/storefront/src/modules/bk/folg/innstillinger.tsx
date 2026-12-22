"use client"

import type { Bondevalg, Endring, Innstillinger } from "@lib/bk/folging"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CSSProperties, ReactNode, useEffect, useRef, useState, useTransition } from "react"
import { useBeskjed } from "./beskjed"
import { endreVarsler, lagNyLenke } from "./handlinger"
import { Brev, Klokke, Las, Pause, Pil } from "./ikoner"

// FØLGER OG VARSLER (design/blaatrykk/konto-varsler.html). Den samme siden under Min side (/konto/varsler, lenke = null)
// og fra «Velg hva du får» i en e-post (/varsler/<lenke>), der den bare kan endre e-postene og viser adressen delvis.
// Alt lagres med en gang og sier fra med «Lagret». Det finnes ingen Lagre-knapp.

const BONDEVALG: Bondevalg[] = ["dropp", "frist", "hendelser"]
const VALGTEKST = { dropp: "nyeDropp", frist: "sisteDager", hendelser: "kurs" } as const
const PAUSER = [
  { dager: 7, tekst: "uke1" },
  { dager: 30, tekst: "dager30" },
  { dager: 90, tekst: "maneder3" },
] as const

// «kari.nordmann@gmail.com» blir «k•••@gmail.com», som avmeldingssiden: lenken kan ha blitt videresendt.
const maskert = (epost: string) => {
  const [navn, domene] = epost.split("@")
  return `${navn.slice(0, 1)}•••@${domene ?? ""}`
}

function Bryter(props: { pa: boolean; endre: () => void; tittel: string; linje?: string; stor?: boolean; id?: string; beskrevet?: string }) {
  return (
    <button
      type="button"
      id={props.id}
      className={props.stor ? "bryter stor" : "bryter"}
      role="switch"
      aria-checked={props.pa}
      aria-describedby={props.beskrevet}
      onClick={props.endre}
    >
      <span className="brytertekst">
        <b>{props.tittel}</b>
        {props.linje && <small>{props.linje}</small>}
      </span>
      <span className="spor" aria-hidden="true" />
    </button>
  )
}

export default function Varselinnstillinger({ start, lenke, nav }: { start: Innstillinger; lenke: string | null; nav?: ReactNode }) {
  const t = useTranslations("folg.innstillinger")
  const tb = useTranslations("folg.beskjed")
  const format = useFormatter()
  const router = useRouter()
  const [inn, settInn] = useState(start)
  const [, startOverforing] = useTransition()
  const { si, beskjed } = useBeskjed()
  const pausetittel = useRef<HTMLElement>(null)
  // Fokus til «Pause til …» når pausen er valgt og tegnet.
  const [fokusPause, settFokusPause] = useState(0)
  useEffect(() => {
    if (fokusPause) {
      pausetittel.current?.focus()
    }
  }, [fokusPause])
  const fraEpost = lenke !== null

  // Lagrer én endring. Siden viser endringen med en gang (foreslatt), og tar så imot det Medusa lagret.
  const endre = (endring: Endring, foreslatt?: Innstillinger, ferdig?: (ny: Innstillinger) => void) => {
    const for_ = inn
    if (foreslatt) {
      settInn(foreslatt)
    }
    startOverforing(async () => {
      const svar = await endreVarsler(lenke, endring)
      if ("feil" in svar) {
        settInn(for_)
        si(svar.feil)
        return
      }
      settInn(svar.innstillinger)
      if (ferdig) {
        ferdig(svar.innstillinger)
      } else {
        si(tb("lagret"))
      }
    })
  }

  const stoppet = inn.stoppet
  const dato = (iso: string) => format.dateTime(new Date(iso), { day: "numeric", month: "long" })

  const settValg = (rad: Innstillinger["bonder"][number], valg: Bondevalg) => {
    const ny = { ...rad.valg, [valg]: !rad.valg[valg] }
    endre(
      { handling: "valg", folging_id: rad.folging_id, valg: BONDEVALG.filter((v) => ny[v]) },
      { ...inn, bonder: inn.bonder.map((b) => (b.folging_id === rad.folging_id ? { ...b, valg: ny } : b)) }
    )
  }

  // SLUTT Å FØLGE. Raden blir stående dempet med «Følg igjen», og beskjeden har «Angre».
  const slutt = (folging_id: string, navn: string) =>
    endre({ handling: "slutt", folging_id }, undefined, () =>
      si(tb("sluttet", { navn }), { tekst: tb("angre"), gjor: () => folgIgjen(folging_id, navn) })
    )
  const folgIgjen = (folging_id: string, navn: string) =>
    endre({ handling: "folg", folging_id }, undefined, () => si(tb("igjen", { navn })))

  const nyhetsbrev = (pa: boolean, hvem = inn.nyhetsbrev.hvem ?? "hobby") =>
    endre(
      { handling: "nyhetsbrev", pa, hvem },
      { ...inn, nyhetsbrev: { ...inn.nyhetsbrev, pa, hvem } }
    )

  const nyLenke = () =>
    startOverforing(async () => {
      if (!lenke) {
        return
      }
      const svar = await lagNyLenke(lenke)
      if ("feil" in svar) {
        si(svar.feil)
        return
      }
      router.replace(`/varsler/${encodeURIComponent(svar.lenke)}`)
      si(tb("lagret"))
    })

  const bonder = inn.bonder
  const planter = inn.planter
  const ingen = bonder.length === 0 && planter.length === 0
  const aktiveBonder = bonder.filter((b) => b.aktiv).length
  const aktivePlanter = planter.filter((p) => p.aktiv).length

  return (
    <div className={fraEpost ? "vs fraepost" : "vs"}>
      {fraEpost && (
        <div className="utlogget" role="note">
          <div className="utloggetboks">
            <Las />
            <p>
              {t.rich("utlogget", { epost: maskert(inn.epost), b: (x) => <b>{x}</b> })}{" "}
              <Link className="lenke" href="/logg-inn?neste=%2Fkonto%2Fvarsler">
                {t("loggInn")}
              </Link>
            </p>
          </div>
        </div>
      )}

      <div className="vs-konto">
        {nav}
        <div className="innhold">
          <div className="sidetopp">
            <div>
              {!fraEpost && (
                <ol className="smuler" aria-label={t("smuler")}>
                  <li>
                    <Link href="/konto">{t("minSide")}</Link>
                  </li>
                  <li aria-current="page">{t("tittel")}</li>
                </ol>
              )}
              <h1>{t("tittel")}</h1>
              <p className="sidelinje">{t("linje")}</p>
            </div>
            <div className="pynt" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/blaatrykk/hoder/marshmallow.webp" alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/blaatrykk/hoder/sensation.webp" alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/blaatrykk/hoder/banana.webp" alt="" />
            </div>
          </div>

          {/* ADRESSEN, STOPP ALL E-POST og TA EN PAUSE i samme kort. Stopp vinner over pausen. */}
          <div className={stoppet ? "postkort stoppet" : "postkort"} role="region" aria-label={t("postkort")}>
            <div className="adresse">
              <Brev />
              <p>
                <span>{t("gaarTil")}</span>
                <b>{fraEpost ? maskert(inn.epost) : inn.epost}</b>
              </p>
            </div>
            <div className="stoppfelt">
              <Bryter
                stor
                pa={stoppet}
                tittel={t("stopp")}
                beskrevet="vs-stopplinje"
                endre={() => endre({ handling: "stopp", pa: !stoppet }, { ...inn, stoppet: !stoppet })}
              />
              <p id="vs-stopplinje" className="stopplinje">
                {t("stoppLinje")}
              </p>
            </div>
            <div className={stoppet ? "pausefelt lukket" : "pausefelt"}>
              {inn.pause_til && !stoppet ? (
                <div className="pausepa">
                  <Pause />
                  <p>
                    <b ref={pausetittel} tabIndex={-1}>
                      {t("pauseTil", { dato: dato(inn.pause_til) })}
                    </b>
                    <span>{t("pauseTilLinje")}</span>
                  </p>
                  <button
                    type="button"
                    className="avfolg"
                    onClick={() => endre({ handling: "pause", dager: 0 }, { ...inn, pause_til: null })}
                  >
                    {t("avsluttPause")}
                  </button>
                </div>
              ) : (
                <div className="pausevalg">
                  <p className="pausetittel" id="vs-pausetittel">
                    <b>{t("pause")}</b>
                    <span>{t("pauseLinje")}</span>
                  </p>
                  <div className="pauseknapper" role="group" aria-labelledby="vs-pausetittel">
                    {PAUSER.map((p) => (
                      <button
                        key={p.dager}
                        type="button"
                        disabled={stoppet}
                        onClick={() =>
                          endre({ handling: "pause", dager: p.dager }, undefined, () => {
                            si(tb("lagret"))
                            settFokusPause((n) => n + 1)
                          })
                        }
                      >
                        {t(p.tekst)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {stoppet && <p className="pausestopp">{t("pauseStopp")}</p>}
            </div>
          </div>

          {inn.sperret && (
            <div className="pausemelding">
              <Pause />
              <div>
                <h2>{t("sperretTittel")}</h2>
                <p>{t("sperretLinje")}</p>
              </div>
              <button type="button" className="knapp" onClick={() => endre({ handling: "apne" }, { ...inn, sperret: false })}>
                {t("apne")}
              </button>
            </div>
          )}
          {stoppet && !inn.sperret && (
            <div className="pausemelding">
              <Pause />
              <div>
                <h2>{t("stoppetTittel")}</h2>
                <p>{t("stoppetLinje")}</p>
              </div>
              <button type="button" className="knapp" onClick={() => endre({ handling: "stopp", pa: false }, { ...inn, stoppet: false })}>
                {t("slaPa")}
              </button>
            </div>
          )}

          {/* Når alt er stoppet, står valgene der, men dempet og låst. De gjelder igjen når hun slår på. */}
          <div className={stoppet || inn.sperret ? "valgene pause" : "valgene"} inert={stoppet || inn.sperret}>
            {ingen ? (
              <div className="ingen" role="region" aria-labelledby="vs-ingen">
                <div className="ingenhoder" aria-hidden="true">
                  {["zinnia-korall", "marshmallow", "kornblomst", "ringblomst"].map((h) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={h} src={`/blaatrykk/hoder/${h}.webp`} alt="" />
                  ))}
                </div>
                <h2 id="vs-ingen">{t("ingen")}</h2>
                <p>{t("ingenLinje")}</p>
                <div className="ingenvalg">
                  <Link className="knapp" href="/bonde">
                    {t("finnBonder")}
                  </Link>
                  <Link className="knapp kontur" href="/blomst">
                    {t("finnPlanter")}
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="del" role="region" aria-labelledby="vs-bonder">
                  <header className="delhode">
                    <h2 id="vs-bonder">{t("bonder")}</h2>
                    <span className="antall">{aktiveBonder}</span>
                  </header>
                  <p className="delforklaring">{t("bonderLinje")}</p>
                  {bonder.length === 0 ? (
                    <p className="tomliste">
                      {t("ingenBonder")}{" "}
                      <Link className="lenke" href="/bonde">
                        {t("finnBonder")}
                      </Link>
                    </p>
                  ) : (
                    <ul className="rader">
                      {bonder.map((b) => {
                        const navn = b.merke
                        return (
                          <li key={b.folging_id} className={b.aktiv ? "rad bonderad" : "rad bonderad sluttet"}>
                            <div className="radtopp">
                              <span className="portrett">
                                {b.bilde && (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={b.bilde}
                                    alt=""
                                    style={{ "--fokus": b.bilde_fokus ?? "50% 50%", "--zoom": b.bilde_zoom ?? 1 } as CSSProperties}
                                  />
                                )}
                              </span>
                              <div className="hvem">
                                <h3>{navn}</h3>
                                <p>
                                  {[b.navn, b.sted].filter(Boolean).join(", ")}
                                  {b.handle && (
                                    <>
                                      {(b.navn || b.sted) && " · "}
                                      <Link className="lenke" href={`/bonde/${b.handle}`}>
                                        {t("tilSiden")}
                                      </Link>
                                    </>
                                  )}
                                </p>
                              </div>
                              <button
                                type="button"
                                className="avfolg"
                                onClick={() => (b.aktiv ? slutt(b.folging_id, navn) : folgIgjen(b.folging_id, navn))}
                              >
                                {b.aktiv ? t("slutt") : t("folgIgjen")}
                              </button>
                            </div>
                            {b.aktiv && (
                              <>
                                <div className="brytere">
                                  {BONDEVALG.map((v) => (
                                    <Bryter
                                      key={v}
                                      pa={b.valg[v]}
                                      tittel={t(VALGTEKST[v])}
                                      linje={t(`${VALGTEKST[v]}Linje`, { navn })}
                                      endre={() => settValg(b, v)}
                                    />
                                  ))}
                                </div>
                                {!BONDEVALG.some((v) => b.valg[v]) && <p className="hint">{t("hint", { navn })}</p>}
                              </>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>

                <div className="del" role="region" aria-labelledby="vs-planter">
                  <header className="delhode">
                    <h2 id="vs-planter">{t("planter")}</h2>
                    <span className="antall">{aktivePlanter}</span>
                  </header>
                  <p className="delforklaring">{t("planterLinje")}</p>
                  {planter.length === 0 ? (
                    <p className="tomliste">{t("ingenPlanter")}</p>
                  ) : (
                    <ul className="rader">
                      {planter.map((p) => {
                        const til =
                          p.type === "slekt" && p.handle
                            ? `/blomst/${p.handle}`
                            : p.slekt_handle && p.handle
                              ? `/blomst/${p.slekt_handle}/${p.handle}`
                              : null
                        return (
                          <li key={p.folging_id} className={p.aktiv ? "rad planterad" : "rad planterad sluttet"}>
                            <span className="plantehode">
                              {p.bilde && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={p.bilde} alt="" />
                              )}
                            </span>
                            <div className="hvem">
                              <h3>
                                {til ? <Link href={til}>{p.navn}</Link> : p.navn}{" "}
                                <span className="slag">{p.type === "slekt" ? t("heleSlekten") : t("enSort")}</span>
                              </h3>
                              <p>{t("planteLinje", { navn: p.navn })}</p>
                            </div>
                            <button
                              type="button"
                              className="avfolg"
                              onClick={() => (p.aktiv ? slutt(p.folging_id, p.navn) : folgIgjen(p.folging_id, p.navn))}
                            >
                              {p.aktiv ? t("slutt") : t("folgIgjen")}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                  <Link className="finnflere" href="/blomst">
                    {t("finnFlere")}
                    <Pil />
                  </Link>
                </div>
              </>
            )}

            {/* NYHETSBREVET. Et eget ja. «Jobb» eller «Hobby» styrer hvilken utgave hun får. */}
            <div className="del" role="region" aria-labelledby="vs-nyhetsbrev">
              <header className="delhode">
                <h2 id="vs-nyhetsbrev">{t("nyhetsbrev")}</h2>
              </header>
              <div className="kort nyhetskort">
                <Bryter
                  pa={inn.nyhetsbrev.pa}
                  tittel={t("faNyhetsbrev")}
                  linje={inn.nyhetsbrev.sjelden ? t("nyhetsbrevSjelden") : t("nyhetsbrevLinje")}
                  endre={() => nyhetsbrev(!inn.nyhetsbrev.pa)}
                />
                <fieldset className="segment" disabled={!inn.nyhetsbrev.pa}>
                  <legend>{t("hvem")}</legend>
                  <div className="segmentvalg">
                    {(["jobb", "hobby"] as const).map((h) => (
                      <label key={h}>
                        <input
                          type="radio"
                          name="vs-hvem"
                          value={h}
                          checked={(inn.nyhetsbrev.hvem ?? "hobby") === h}
                          onChange={() => nyhetsbrev(true, h)}
                        />
                        <span>{t(h)}</span>
                      </label>
                    ))}
                  </div>
                  <p className="segmentforklaring">{t("hvemLinje")}</p>
                </fieldset>
              </div>
            </div>

            {/* HVOR OFTE. Grensen på én e-post om dagen per bonde gjelder uansett. */}
            <div className="del" role="region" aria-labelledby="vs-takt">
              <header className="delhode">
                <h2 id="vs-takt">{t("takt")}</h2>
              </header>
              <fieldset className="taktvalg">
                <legend className="visuelt-skjult">{t("taktSporsmal")}</legend>
                {(["straks", "uke"] as const).map((takt) => (
                  <label key={takt} className="kort taktkort">
                    <input
                      type="radio"
                      name="vs-takt"
                      value={takt}
                      checked={inn.takt === takt}
                      onChange={() => endre({ handling: "takt", takt }, { ...inn, takt })}
                    />
                    <span className="radio" aria-hidden="true" />
                    <span>
                      <b>{t(takt)}</b>
                      <small>{t(`${takt}Linje`)}</small>
                    </span>
                  </label>
                ))}
              </fieldset>
              <p className="regel">
                <Klokke />
                {t("regel")}
              </p>
            </div>
          </div>

          <p className="kvittering">{t("kvittering")}</p>
          {fraEpost && (
            <p className="nylenke">
              {t("nyLenkeTekst")}{" "}
              <button type="button" className="lenke" onClick={nyLenke}>
                {t("nyLenke")}
              </button>
            </p>
          )}
        </div>
      </div>
      {beskjed}
    </div>
  )
}
