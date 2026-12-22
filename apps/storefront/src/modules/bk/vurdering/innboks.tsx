"use client"

import {
  Gjelder,
  Innboks,
  Innboksrad,
  Meldegrunn,
  merkVurderingerLest,
  meldVurdering,
  svarPaVurdering,
} from "@lib/bk/vurdering"
import { useFormatter, useTranslations } from "next-intl"
import { CSSProperties, FormEvent, KeyboardEvent, useEffect, useRef, useState, useTransition } from "react"
import "styles/vurderinger.css"
import { Hake, Las, Stjerne, Stjernerad } from "./stjerne"

// VURDERINGENE I BAKROMMET (/admin/vurderinger), etter design/blaatrykk/bakrommet-vurderinger.html: snittet,
// fordelingen, de nye tilbakemeldingene bare til henne, filtrene, og hver vurdering med svar og «Meld til oss».
// Hun kan ikke skjule eller slette en omtale (docs/vurderinger.md). Svar under en omtale står på siden. Svar på en
// tilbakemelding går på e-post gjennom oss, så ingen ser den andres adresse.

type Slag = "alle" | "omtale" | "privat" | "usvart"
type Tag = "alle" | Gjelder
const SLAG: Slag[] = ["alle", "omtale", "privat", "usvart"]
const TAGGER: Tag[] = ["alle", "sort", "bonde", "kurs", "hendelse"]
const GRUNNER: Meldegrunn[] = ["personlig", "hets", "ikkekjop", "annet"]

type Apen = { id: string; hva: "svar" | "meld" } | null

type Props = { innboks: Innboks; bonde: { navn: string; bilde: string | null; fokus: string | null } }

export default function Vurderingsinnboks({ innboks: start, bonde }: Props) {
  const t = useTranslations("admin.vurderinger")
  const format = useFormatter()
  const [innboks, settInnboks] = useState(start)
  const [slag, settSlag] = useState<Slag>("alle")
  const [tag, settTag] = useState<Tag>("alle")
  const [apen, settApen] = useState<Apen>(null)
  const [tekst, settTekst] = useState("")
  const [grunn, settGrunn] = useState<Meldegrunn | null>(null)
  const [skjemafeil, settSkjemafeil] = useState<string | null>(null)
  const [beskjed, settBeskjed] = useState<{ tekst: string; feil: boolean } | null>(null)
  const [venter, startKall] = useTransition()
  const liste = useRef<HTMLOListElement>(null)
  const beskjedTid = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Hun har sett tilbakemeldingene. «Ny» står til hun forlater siden, men ikke neste gang.
  useEffect(() => {
    if (start.nye) {
      merkVurderingerLest()
    }
  }, [start.nye])

  const si = (tekst: string, feil = false) => {
    clearTimeout(beskjedTid.current)
    settBeskjed({ tekst, feil })
    beskjedTid.current = setTimeout(() => settBeskjed(null), 3600)
  }

  const alle = innboks.vurderinger
  const passer = (v: Innboksrad, s: Slag = slag, g: Tag = tag) =>
    (s === "alle" || (s === "usvart" ? v.slag === "omtale" && !v.svar : v.slag === s)) && (g === "alle" || v.gjelder_type === g)
  const vist = alle.filter((v) => passer(v))
  const fornavn = (v: Innboksrad) => v.navn.split(",")[0]
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long", year: "numeric" })

  const lapp = (v: Innboksrad) =>
    v.gjelder_type === "bonde"
      ? v.aspekter.length
        ? t("lapp.bondeAspekter", { aspekter: v.aspekter.map((a) => t(`aspekt.${a}`)).join(", ") })
        : t("lapp.bonde")
      : t(`lapp.${v.gjelder_type}`, { navn: v.gjelder_navn })

  const apne = (v: Innboksrad, hva: "svar" | "meld") => {
    if (apen?.id === v.id && apen.hva === hva) {
      settApen(null)
      return
    }
    settApen({ id: v.id, hva })
    settTekst(hva === "svar" && v.slag === "omtale" && v.svar ? v.svar.tekst : "")
    settGrunn(null)
    settSkjemafeil(null)
  }

  const lukk = (v: Innboksrad) => {
    const hva = apen?.hva
    settApen(null)
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>(`#v-${v.id} [data-gjor="${hva}"]`)?.focus()
    )
  }

  const sendSvar = (e: FormEvent, v: Innboksrad) => {
    e.preventDefault()
    if (!tekst.trim()) {
      settSkjemafeil(t("skrivNoe"))
      return
    }
    startKall(async () => {
      const svar = await svarPaVurdering(v.vurdering_id, tekst.trim(), v.slag === "omtale")
      if ("feil" in svar) {
        settSkjemafeil(svar.feil)
        return
      }
      settInnboks(svar.innboks)
      lukk(v)
      si(v.slag === "privat" ? t("beskjed.svarSendt", { navn: fornavn(v) }) : v.svar ? t("beskjed.svarEndret") : t("beskjed.svarUte"))
    })
  }

  const sendMeld = (e: FormEvent, v: Innboksrad) => {
    e.preventDefault()
    if (!grunn) {
      settSkjemafeil(t("velgGrunn"))
      return
    }
    startKall(async () => {
      const svar = await meldVurdering(v.vurdering_id, grunn, tekst.trim())
      if ("feil" in svar) {
        settSkjemafeil(svar.feil)
        return
      }
      settInnboks(svar.innboks)
      settApen(null)
      si(t("beskjed.meldt"))
    })
  }

  const til = (id: string) => {
    if (!vist.some((v) => v.id === id)) {
      settSlag("alle")
      settTag("alle")
    }
    requestAnimationFrame(() => {
      const mal = document.getElementById(`v-${id}`)
      if (!mal) {
        return
      }
      mal.scrollIntoView({ block: "center" })
      mal.classList.remove("vist")
      void mal.offsetWidth
      mal.classList.add("vist")
      mal.querySelector<HTMLElement>("[data-gjor]")?.focus({ preventScroll: true })
    })
  }

  const visPrivat = () => {
    settSlag("privat")
    settTag("alle")
    requestAnimationFrame(() => {
      const forste = liste.current?.querySelector<HTMLElement>(".vurd")
      forste?.scrollIntoView({ block: "center" })
      forste?.querySelector<HTMLElement>("[data-gjor]")?.focus({ preventScroll: true })
    })
  }

  const escape = (e: KeyboardEvent, v: Innboksrad) => {
    if (e.key === "Escape") {
      lukk(v)
    }
  }

  const snitt = innboks.snitt ?? 0
  const snittTekst = format.number(snitt, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const tagbilde = (v: Innboksrad) =>
    v.gjelder_type === "sort" ? v.sort?.portrett ?? null : v.gjelder_type === "bonde" ? bonde.bilde : null

  return (
    <div className="vurdinnboks">
      <section className="oversikt" aria-label={t("oversikt")}>
        <div className="snitt">
          <p className="snittall">
            <b>{innboks.antall ? snittTekst : "–"}</b>
            <span>{t("avFem")}</span>
          </p>
          <span className="snittstjerner" role="img" aria-label={t("stjerner", { antall: snittTekst })}>
            <span className="tom" />
            <span className="fylt" style={{ "--andel": `${(snitt / 5) * 100}%` } as CSSProperties} />
          </span>
          <p className="snittlinje">
            {innboks.antall ? t("snittlinje", { antall: innboks.antall }) : t("ingenOmtaler")}
          </p>
        </div>
        <div className="fordeling">
          <h2 className="visuelt-skjult">{t("fordeling")}</h2>
          <ul>
            {(["5", "4", "3", "2", "1"] as const).map((s) => {
              const antall = innboks.fordeling[s] ?? 0
              return (
                <li key={s}>
                  <span className="fstjerne">
                    {s} <Stjerne />
                  </span>
                  <span className="fstang">
                    <i style={{ width: `${innboks.antall ? (antall / innboks.antall) * 100 : 0}%` }} />
                  </span>
                  <span className="fantall">
                    {antall}
                    <span className="visuelt-skjult"> {t("fordelingRad", { stjerner: s })}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="nyeprivat">
          <Las />
          <p>{t.rich("nyePrivat", { antall: innboks.nye, b: (x) => <b>{x}</b> })}</p>
          {alle.some((v) => v.slag === "privat") && (
            <button type="button" className="smaknapp" onClick={visPrivat}>
              {t("lesDem")}
            </button>
          )}
        </div>
      </section>

      <p className="forklaring regel">{t.rich("regel", { b: (x) => <b>{x}</b> })}</p>

      {alle.length === 0 ? (
        <p className="forklaring tomt">{t("ingen")}</p>
      ) : (
        <>
          <div className="filterlinje">
            <div className="vippe" role="group" aria-label={t("vis")}>
              {SLAG.map((s) => (
                <button key={s} type="button" aria-pressed={slag === s} onClick={() => settSlag(s)}>
                  {t(`slag.${s}`)} <span className="tall">{alle.filter((v) => passer(v, s, tag)).length}</span>
                </button>
              ))}
            </div>
            <div className="brikker" role="group" aria-label={t("gjelder")}>
              {TAGGER.map((g) => (
                <button key={g} type="button" className="brikke" aria-pressed={tag === g} onClick={() => settTag(g)}>
                  {t(`tag.${g}`)}
                </button>
              ))}
            </div>
          </div>
          <p className="antall" aria-live="polite">
            {t("antall", { vist: vist.length, alle: alle.length })}
          </p>

          <ol className="vurdliste" ref={liste} aria-busy={venter}>
            {vist.map((v) => {
              const privat = v.slag === "privat"
              const bilde = tagbilde(v)
              const svarApent = apen?.id === v.id && apen.hva === "svar"
              const meldApent = apen?.id === v.id && apen.hva === "meld"
              return (
                <li key={v.id}>
                  <article className={`vurd${privat ? " privat" : ""}`} id={`v-${v.id}`} aria-labelledby={`navn-${v.id}`}>
                    <div className="vurdhode">
                      <Stjernerad antall={v.stjerner} etikett={t("stjerner", { antall: v.stjerner })} klasse="vurdstjerner" />
                      <b className="vurdnavn" id={`navn-${v.id}`}>
                        {v.navn}
                      </b>
                      <span className="vurddato">{dato(v.dato)}</span>
                      {v.ny && <span className="nylapp">{t("ny")}</span>}
                      {privat && (
                        <span className="barelapp">
                          <Las />
                          {t("bareDu")}
                        </span>
                      )}
                    </div>
                    <p className="vurdtag">
                      <span className={`tagbilde${v.gjelder_type === "bonde" ? " rund" : ""}`}>
                        {bilde && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={bilde}
                            alt=""
                            style={v.gjelder_type === "bonde" && bonde.fokus ? ({ "--fokus": bonde.fokus } as CSSProperties) : undefined}
                          />
                        )}
                      </span>
                      {lapp(v)}
                    </p>
                    <p className="vurdekte">
                      <Hake />
                      {t(`kilde.${v.kilde.type}`, { navn: v.kilde.navn })}
                    </p>
                    {v.tekst && <p className="vurdtekst">{v.tekst}</p>}
                    {!!v.framkomst.length && (
                      <div className="framliste">
                        <b>{t("fram.tittel")}</b>
                        {v.framkomst.map((f) => (
                          <span key={f.sort_id}>
                            {f.navn}: {t(`fram.${f.svar}`)}
                            {f.tekst ? `. «${f.tekst}»` : ""}
                          </span>
                        ))}
                      </div>
                    )}
                    {!!v.bilder.length && (
                      <div className="vurdbilder">
                        {v.bilder.map((b, i) => (
                          <a key={b} href={b} target="_blank" rel="noopener noreferrer">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={b} alt={t("bildeAlt", { nr: i + 1, navn: fornavn(v) })} />
                          </a>
                        ))}
                      </div>
                    )}
                    {v.koblet && (
                      <p className="kobling">
                        {privat ? t("kobling.privat", { navn: fornavn(v) }) : t("kobling.omtale", { navn: fornavn(v) })}{" "}
                        <a
                          className="lenke"
                          href={`#v-${v.koblet}`}
                          onClick={(e) => {
                            e.preventDefault()
                            til(v.koblet!)
                          }}
                        >
                          {privat ? t("seOmtalen") : t("seMeldingen")}
                        </a>
                      </p>
                    )}
                    <div className="svarene">
                      {v.svar && (
                        <div className="svar">
                          <p className="svarhode">
                            <b>{t("svarFra", { navn: bonde.navn })}</b> · {dato(v.svar.dato)}
                            {v.svar.endret ? ` · ${t("endret")}` : ""}
                          </p>
                          <p>{v.svar.tekst}</p>
                        </div>
                      )}
                      {(v.epostsvar ?? []).map((s) => (
                        <div key={s.dato} className="svar privatsvar">
                          <p className="svarhode">
                            <b>{t("duSvarte")}</b> · {dato(s.dato)}
                          </p>
                          <p>{s.tekst}</p>
                        </div>
                      ))}
                    </div>
                    <div className="handlinger">
                      <button
                        type="button"
                        className="smaknapp"
                        data-gjor="svar"
                        aria-expanded={svarApent}
                        aria-controls={`svarskjema-${v.id}`}
                        onClick={() => apne(v, "svar")}
                      >
                        {privat ? t("svarEpost") : v.svar ? t("endreSvar") : t("svar")}
                      </button>
                      {!privat && !v.meldt && (
                        <button
                          type="button"
                          className="lenkeknapp dus"
                          data-gjor="meld"
                          aria-expanded={meldApent}
                          aria-controls={`meldskjema-${v.id}`}
                          onClick={() => apne(v, "meld")}
                        >
                          {t("meld")}
                        </button>
                      )}
                    </div>
                    {v.meldt && (
                      <p className="meldt">
                        {v.meldt.status === "apen"
                          ? t.rich("meldt", { dato: dato(v.meldt.dato), b: (x) => <b>{x}</b> })
                          : t("meldtBeholdt")}
                      </p>
                    )}
                    {svarApent && (
                      <form className="svarskjema" id={`svarskjema-${v.id}`} noValidate onSubmit={(e) => sendSvar(e, v)} onKeyDown={(e) => escape(e, v)}>
                        <label htmlFor={`svartekst-${v.id}`}>
                          {privat ? t("svarTil", { navn: fornavn(v) }) : v.svar ? t("endreSvaretDitt") : t("svaretDitt")}
                        </label>
                        <textarea
                          className="inn"
                          id={`svartekst-${v.id}`}
                          rows={3}
                          maxLength={600}
                          autoFocus
                          value={tekst}
                          onChange={(e) => settTekst(e.target.value)}
                        />
                        <p className="hjelp">
                          {privat ? t("hjelpPrivat", { navn: fornavn(v) }) : t("hjelpOffentlig", { navn: fornavn(v) })}
                        </p>
                        {skjemafeil && <p className="feiltekst" role="alert">{skjemafeil}</p>}
                        <div className="skjemaknapper">
                          <button className="knapp" disabled={venter}>
                            {privat ? t("sendSvaret") : v.svar ? t("lagreSvaret") : t("publiser")}
                          </button>
                          <button type="button" className="lenkeknapp" onClick={() => lukk(v)}>
                            {t("avbryt")}
                          </button>
                        </div>
                      </form>
                    )}
                    {meldApent && (
                      <form className="meldskjema" id={`meldskjema-${v.id}`} noValidate onSubmit={(e) => sendMeld(e, v)} onKeyDown={(e) => escape(e, v)}>
                        <fieldset>
                          <legend>{t("meldTittel")}</legend>
                          <div className="valg">
                            {GRUNNER.map((g, i) => (
                              <label key={g}>
                                <input
                                  type="radio"
                                  name={`grunn-${v.id}`}
                                  value={g}
                                  checked={grunn === g}
                                  autoFocus={i === 0}
                                  onChange={() => settGrunn(g)}
                                />
                                {t(`grunn.${g}`)}
                                {(g === "personlig" || g === "ikkekjop") && <small>{t(`grunnHjelp.${g}`)}</small>}
                              </label>
                            ))}
                          </div>
                        </fieldset>
                        <label htmlFor={`meldtekst-${v.id}`}>
                          {t("merTekst")} <small>{t("valgfritt")}</small>
                        </label>
                        <textarea
                          className="inn"
                          id={`meldtekst-${v.id}`}
                          rows={2}
                          maxLength={600}
                          value={tekst}
                          onChange={(e) => settTekst(e.target.value)}
                        />
                        <p className="hjelp">{t("meldHjelp")}</p>
                        {skjemafeil && <p className="feiltekst" role="alert">{skjemafeil}</p>}
                        <div className="skjemaknapper">
                          <button className="knapp" disabled={venter}>
                            {t("sendMeld")}
                          </button>
                          <button type="button" className="lenkeknapp" onClick={() => lukk(v)}>
                            {t("avbryt")}
                          </button>
                        </div>
                      </form>
                    )}
                  </article>
                </li>
              )
            })}
          </ol>
          {!vist.length && (
            <p className="tomliste">
              {t("tom")}{" "}
              <button
                type="button"
                className="lenkeknapp"
                onClick={() => {
                  settSlag("alle")
                  settTag("alle")
                }}
              >
                {t("visAlle")}
              </button>
            </p>
          )}
        </>
      )}

      <div className={`beskjed${beskjed ? "" : " borte"}`} role="status" aria-live="polite" data-feil={beskjed?.feil || undefined}>
        <span>{beskjed?.tekst}</span>
      </div>
    </div>
  )
}
