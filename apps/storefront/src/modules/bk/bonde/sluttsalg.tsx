"use client"

import { endreDropp } from "@lib/bk/bonde"
import { droppadresse } from "@lib/bk/nettsted"
import { hentKodeutsending, hentRabattkort, lagRabattkode, sendRabattkode, stoppRabattkode } from "@lib/bk/rabattkode"
import { Droppendring, Droppendringsgrunnlag, Kodeutsending, Rabattkort } from "@lib/bk/typer"
import { useFormatter, useTranslations } from "next-intl"
import { CSSProperties, FormEvent, useEffect, useState, useTransition } from "react"
import "styles/sluttsalg.css"

// KORTET «SLUTTSALG OG RABATTKODE» på /admin/dropp/<dropp> (design/blaatrykk/kasse-bonde-dropp.html). De to fristene
// står her sammen, fordi de kontrolleres sammen: bestillingsfristen (gratis avbestilling fram til den) og «Lukker for
// pakking» (siste dag det går an å bestille). Mellom dem er det sluttsalg, og bare der virker rabattkoden.
// Reglene og regnestykket er Medusas (apps/backend/src/workflows/dropp/rabattkode.ts, src/lib/rabattkode.ts).

type Props = {
  dropp: Droppendringsgrunnlag
  // Droppet slik Medusa lagret det etter at datoene er endret.
  lagret: (dropp: Droppendringsgrunnlag) => void
  start: Rabattkort | null
}

type Melding = { feil: string } | { ok: string } | null

// Forslaget til kode: navnet på droppet med store bokstaver, uten tegn, og prosenten. «scoop» med 20 % blir SCOOP20.
const forslag = (handle: string, prosent: number) =>
  `${handle.replace(/[^a-z0-9]/g, "").toUpperCase().slice(0, 16)}${prosent}`.slice(0, 20)

function Kopier({ tekst, knapp }: { tekst: string; knapp: string }) {
  const t = useTranslations("admin.dropp.rabattkode")
  const [kopiert, setKopiert] = useState(false)
  return (
    <div className="kopirad">
      <code>{tekst}</code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(tekst)
          setKopiert(true)
          setTimeout(() => setKopiert(false), 2000)
        }}
      >
        {kopiert ? t("kopiert") : knapp}
      </button>
    </div>
  )
}

// E-POSTEN MED KODEN (apps/backend/src/workflows/dropp/send-rabattkode.ts): hvor mange som får den i hver gruppe (bare
// antall), «Send koden» med et spørsmål først, og etterpå når den ble sendt og til hvor mange. Før fristen sier den
// når koden kan sendes. Hver gruppe får koden én gang.
function Kodeepost({ handle, kode, sluttsalg, fra }: { handle: string; kode: string; sluttsalg: boolean; fra: string }) {
  const t = useTranslations("admin.dropp.rabattkode.epost")
  const tr = useTranslations("admin.dropp.rabattkode")
  const format = useFormatter()
  const [u, setU] = useState<Kodeutsending | null>(null)
  const [sporSend, setSporSend] = useState(false)
  const [feil, setFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  useEffect(() => {
    let aktiv = true
    hentKodeutsending(handle).then((svar) => {
      if (aktiv) {
        if ("feil" in svar) setFeil(svar.feil)
        else setU(svar.utsending)
      }
    })
    return () => {
      aktiv = false
    }
  }, [handle, kode, sluttsalg])

  if (!u) {
    return feil ? (
      <p className="konto-feil" role="alert">
        {feil}
      </p>
    ) : null
  }
  const tid = (at: string) =>
    format.dateTime(new Date(at), { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Oslo" })
  const rad = (navn: string, antall: number, sendt: Kodeutsending["sendt_kjopere"]) => (
    <div>
      <dt>{navn}</dt>
      <dd>{sendt ? t("sendtTil", { antall: sendt.antall, tid: tid(sendt.at) }) : antall}</dd>
    </div>
  )
  const igjen = (u.sendt_kjopere ? 0 : u.kjopere) + (u.folgere !== null && !u.sendt_folgere ? u.folgere : 0)
  const alleSendt = !!u.sendt_kjopere && (u.folgere === null || !!u.sendt_folgere)
  const send = () =>
    start(async () => {
      const svar = await sendRabattkode(handle)
      if ("feil" in svar) {
        setFeil(svar.feil)
        return
      }
      setU(svar.utsending)
      setFeil(null)
      setSporSend(false)
    })

  return (
    <>
      <h3>{t("tittel")}</h3>
      <div className="akort">
        <p className="forklar">{t("tekst")}</p>
        <dl className="regnestykke">
          {rad(t("kjopere"), u.kjopere, u.sendt_kjopere)}
          {u.folgere !== null && rad(t("folgere"), u.folgere, u.sendt_folgere)}
        </dl>
        {u.folgere === null && <p className="forklar">{t("bareKjopere")}</p>}
        {alleSendt ? (
          <p className="forklar">{t("sendt")}</p>
        ) : !sluttsalg ? (
          <p className="forklar">{t("forFristen", { dato: fra })}</p>
        ) : !igjen ? (
          <p className="forklar">{t("ingen")}</p>
        ) : sporSend ? (
          <div className="stoppsporsmal" role="alertdialog" aria-labelledby="sendsporsmal">
            <b id="sendsporsmal">{t("sporsmal", { kode: u.kode, antall: igjen })}</b>
            {t("sporsmalTekst")}
            <div className="knapprad">
              <button type="button" className="knapp" disabled={venter || !u.kan_sendes} onClick={send}>
                {t("sendJa")}
              </button>
              <button type="button" className="knapp kontur" onClick={() => setSporSend(false)}>
                {tr("avbryt")}
              </button>
            </div>
          </div>
        ) : (
          <div className="knapprad">
            <button type="button" className="knapp" disabled={!u.kan_sendes} onClick={() => setSporSend(true)}>
              {t("send")}
            </button>
          </div>
        )}
        {feil && (
          <p className="konto-feil" role="alert">
            {feil}
          </p>
        )}
      </div>
    </>
  )
}

export default function Sluttsalgkort({ dropp, lagret, start }: Props) {
  const ts = useTranslations("admin.dropp.sluttsalg")
  const t = useTranslations("admin.dropp.rabattkode")
  const format = useFormatter()
  const dato = (tid: string | Date) => format.dateTime(new Date(tid), { day: "numeric", month: "long", timeZone: "Europe/Oslo" })
  const kr = (belop: number) => format.number(belop, { style: "currency", currency: "NOK", maximumFractionDigits: 2 })
  const [kort, setKort] = useState(start)
  const [venter, start_] = useTransition()

  // DATOENE. Dagene som «2027-02-28», som feltene viser dem.
  const [frist, setFrist] = useState(dropp.frist ?? "")
  const [stenger, setStenger] = useState(dropp.stenger ?? "")
  const [datomelding, setDatomelding] = useState<Melding>(null)
  const lagreDatoene = (e: FormEvent) => {
    e.preventDefault()
    const endring: Droppendring = {}
    if (frist && frist !== (dropp.frist ?? "")) endring.frist = frist
    if (stenger !== (dropp.stenger ?? "")) endring.stenger = stenger || null
    if (!Object.keys(endring).length) {
      setDatomelding({ feil: ts("ingenEndring") })
      return
    }
    start_(async () => {
      const svar = await endreDropp(dropp.handle, endring)
      if ("feil" in svar) {
        setDatomelding(svar)
        return
      }
      lagret(svar.dropp)
      setFrist(svar.dropp.frist ?? "")
      setStenger(svar.dropp.stenger ?? "")
      setDatomelding({ ok: ts("lagret") })
      const nytt = await hentRabattkort(dropp.handle)
      if ("rabattkort" in nytt) setKort(nytt.rabattkort)
    })
  }

  // SKJEMAET for en ny kode. Forslaget følger prosenten til bonden har skrevet en kode selv.
  const [prosent, setProsent] = useState(20)
  const [kode, setKode] = useState(() => forslag(dropp.handle, 20))
  const [egenKode, setEgenKode] = useState(false)
  const [hvem, setHvem] = useState<"alle" | "kjopere">("alle")
  const [nyKode, setNyKode] = useState(false)
  const [kodemelding, setKodemelding] = useState<Melding>(null)
  const [sporStopp, setSporStopp] = useState(false)

  // Regnestykket regnes av Medusa med prosenten hun skriver, litt etter at hun har sluttet å skrive.
  useEffect(() => {
    if (kort?.kode || prosent < 5 || prosent > 70 || prosent === kort?.regnestykke.prosent) {
      return
    }
    const vent = setTimeout(async () => {
      const svar = await hentRabattkort(dropp.handle, prosent)
      if ("rabattkort" in svar) setKort(svar.rabattkort)
    }, 300)
    return () => clearTimeout(vent)
  }, [prosent, kort?.kode, kort?.regnestykke.prosent, dropp.handle])

  // Lenken kunden åpner. Adressen er butikkens egen, også lokalt.
  const [opprinnelse, setOpprinnelse] = useState("")
  useEffect(() => setOpprinnelse(location.origin), [])

  if (!kort) {
    return null
  }

  const lagKode = (e: FormEvent) => {
    e.preventDefault()
    start_(async () => {
      const svar = await lagRabattkode(dropp.handle, { kode, prosent, hvem })
      if ("feil" in svar) {
        setKodemelding(svar)
        return
      }
      setKort(svar.rabattkort)
      setKodemelding(null)
      setNyKode(false)
    })
  }
  const stopp = () =>
    start_(async () => {
      const svar = await stoppRabattkode(dropp.handle)
      if ("feil" in svar) {
        setKodemelding(svar)
        return
      }
      setKort(svar.rabattkort)
      setSporStopp(false)
    })

  const frist_at = kort.frist_at
  const stenger_at = kort.stenger_at
  const sluttsalg = kort.har_sluttsalg && !!stenger_at
  // Delen av tidslinjen droppet er i nå.
  const lukket = kort.status === "pakkes" || kort.status === "sendt" || (kort.status === "apent" && !kort.fase)
  const na = lukket ? "lukket" : kort.fase === "sluttsalg" ? "slutt" : "apent"
  const dagenEtter = (tid: string) => new Date(new Date(tid).getTime() + 1000)
  const hvemTekst = (h: "alle" | "kjopere") => (h === "alle" ? t("alle") : t("kjopere"))
  const lenke = (k: string) => `${opprinnelse}${droppadresse(kort.bonde, kort.handle)}?kode=${k}`

  // Regnestykket: listeprisen, med koden, og med koden og hvert rabattrinn. Har sortene ulik pris, vises begge.
  const regnestykke = (alleTrinn: boolean) =>
    kort.regnestykke.priser.map((p, i) => {
      const trinn = alleTrinn ? p.trinn : p.trinn.slice(-1)
      return (
        <dl className="regnestykke" key={p.pris}>
          {kort.regnestykke.priser.length > 1 && (
            <div>
              <dt>
                <b>{i === 0 ? t("billigst") : t("dyrest")}</b>
              </dt>
              <dd />
            </div>
          )}
          <div>
            <dt>{t("prisNa")}</dt>
            <dd>{kr(p.pris)}</dd>
          </div>
          <div className={trinn.length ? undefined : "sum"}>
            <dt>{t("medKode", { prosent: kort.regnestykke.prosent })}</dt>
            <dd>{trinn.length ? kr(p.med_kode) : t("under", { pris: kr(p.med_kode), prosent: p.under })}</dd>
          </div>
          {trinn.map((tr, j) => (
            <div key={tr.fra} className={j === trinn.length - 1 ? "sum" : undefined}>
              <dt>{t("medKodeOgTrinn", { prosent: tr.prosent, fra: tr.fra })}</dt>
              <dd>{j === trinn.length - 1 ? t("under", { pris: kr(tr.pris), prosent: p.under }) : kr(tr.pris)}</dd>
            </div>
          ))}
        </dl>
      )
    })

  const vist = kort.kode ?? (nyKode ? null : kort.sist_stoppet)

  return (
    <section className="sluttsalg-kort" aria-labelledby="sluttsalg-tittel">
      <h2 id="sluttsalg-tittel">{ts("tittel")}</h2>
      <p className="forklar">{ts("tekst")}</p>

      {frist_at && (
        <ol className="tidslinje" aria-label={ts("tidslinje")} style={{ "--deler": sluttsalg ? 3 : 2 } as CSSProperties}>
          <li className={na === "apent" ? "na" : undefined}>
            <b>{ts("apent")}</b>
            <span>{ts("apentTekst", { frist: dato(frist_at) })}</span>
          </li>
          {sluttsalg && (
            <li className={na === "slutt" ? "na" : undefined}>
              <b>{ts("slutt")}</b>
              <span>{ts("sluttTekst", { fra: dato(dagenEtter(frist_at)), stenger: dato(stenger_at!) })}</span>
            </li>
          )}
          <li className={na === "lukket" ? "na" : undefined}>
            <b>{ts("lukket")}</b>
            <span>{ts("lukketTekst", { dato: dato(dagenEtter(stenger_at ?? frist_at)), sendes: dropp.sendes })}</span>
          </li>
        </ol>
      )}

      {dropp.kan_endres && (
        <form className="akort" id="lukker" onSubmit={lagreDatoene}>
          <div className="feltrad" style={{ marginTop: 0 }}>
            <label className="afelt">
              {ts("frist")}
              <input
                type="date"
                value={frist}
                min={dropp.frist ?? undefined}
                required={!!dropp.frist}
                onChange={(e) => setFrist(e.target.value)}
              />
              <small>{ts("fristHjelp")}</small>
            </label>
            <label className="afelt">
              {ts("stenger")}
              <input type="date" value={stenger} min={frist || undefined} onChange={(e) => setStenger(e.target.value)} />
              <small>{ts("stengerHjelp")}</small>
            </label>
          </div>
          <div className="knapprad">
            <button className="knapp" disabled={venter}>
              {ts("lagre")}
            </button>
            {datomelding && (
              <p className={"feil" in datomelding ? "konto-feil" : "konto-ok"} role={"feil" in datomelding ? "alert" : "status"}>
                {"feil" in datomelding ? datomelding.feil : datomelding.ok}
              </p>
            )}
          </div>
        </form>
      )}

      <h3>{t("tittel")}</h3>

      {vist ? (
        <div className="akort">
          <div className="kodekort">
            <span className="stor">{vist.kode}</span>
            <span>
              {"stoppet_at" in vist ? (
                <span className="bonde-lapp" data-status="stoppet">
                  {t("stoppetDa", {
                    tid: format.dateTime(new Date(vist.stoppet_at), {
                      day: "numeric",
                      month: "long",
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Europe/Oslo",
                    }),
                  })}
                </span>
              ) : kort.fase === "sluttsalg" ? (
                <span className="bonde-lapp" data-status="virker">
                  {t("virker")}
                </span>
              ) : (
                kort.virker_fra && (
                  <span className="bonde-lapp" data-status="venter">
                    {t("virkerFra", { dato: dato(kort.virker_fra) })}
                  </span>
                )
              )}
            </span>
            <span className="om">
              {t("om", { prosent: vist.prosent, hvem: hvemTekst(vist.hvem) })} · {t("brukt", { antall: vist.bestillinger })}
            </span>
          </div>
          {"stoppet_at" in vist ? (
            <>
              <p className="forklar">{t("stoppet")}</p>
              <div className="knapprad">
                <button type="button" className="knapp" onClick={() => setNyKode(true)}>
                  {t("ny")}
                </button>
              </div>
            </>
          ) : (
            <>
              <Kopier tekst={lenke(vist.kode)} knapp={t("kopierLenken")} />
              <Kopier tekst={vist.kode} knapp={t("kopierKoden")} />
              <p className="forklar">{t("del")}</p>
              {regnestykke(false)}
              {sporStopp ? (
                <div className="stoppsporsmal" role="alertdialog" aria-labelledby="stoppsporsmal">
                  <b id="stoppsporsmal">{t("stoppSporsmal", { kode: vist.kode })}</b>
                  {t("stoppTekst")}
                  <div className="knapprad">
                    <button type="button" className="knapp fare" disabled={venter} onClick={stopp}>
                      {t("stoppJa")}
                    </button>
                    <button type="button" className="knapp kontur" onClick={() => setSporStopp(false)}>
                      {t("avbryt")}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="knapprad">
                  <button type="button" className="knapp kontur fare" onClick={() => setSporStopp(true)}>
                    {t("stopp")}
                  </button>
                  <span className="forklar">{t("kanIkkeEndres")}</span>
                </div>
              )}
            </>
          )}
          {kodemelding && "feil" in kodemelding && (
            <p className="konto-feil" role="alert">
              {kodemelding.feil}
            </p>
          )}
        </div>
      ) : !sluttsalg ? (
        <div className="akort">
          <p className="forklar">{t("utenSluttsalg")}</p>
          {dropp.kan_endres && (
            <p>
              <a className="lenke" href="#lukker">
                {t("settDatoen")}
              </a>
            </p>
          )}
        </div>
      ) : (
        <form className="akort" onSubmit={lagKode}>
          <p className="forklar">{t("ingen", { fra: dato(kort.virker_fra ?? frist_at!) })}</p>
          <div className="feltrad">
            <label className="afelt kodeinn">
              {t("kode")}
              <input
                value={kode}
                maxLength={20}
                autoComplete="off"
                spellCheck={false}
                required
                onChange={(e) => {
                  setEgenKode(true)
                  setKode(e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase())
                }}
              />
              <small>{t("kodeHjelp")}</small>
            </label>
            <label className="afelt">
              {t("prosent")}
              <span className="medtegn">
                <input
                  type="number"
                  min={5}
                  max={70}
                  step={1}
                  inputMode="numeric"
                  value={prosent}
                  required
                  onChange={(e) => {
                    const ny = Number(e.target.value)
                    setProsent(ny)
                    if (!egenKode && ny >= 5 && ny <= 70) setKode(forslag(dropp.handle, ny))
                  }}
                />{" "}
                %
              </span>
              <small>{t("prosentHjelp")}</small>
            </label>
          </div>
          <fieldset className="afelt hvem">
            <legend>{t("hvem")}</legend>
            <div className="valg">
              {(["alle", "kjopere"] as const).map((h) => (
                <label key={h}>
                  <input type="radio" name="hvem" checked={hvem === h} onChange={() => setHvem(h)} />
                  <span>
                    <b>{hvemTekst(h)}</b>
                    {h === "alle" ? t("alleTekst") : t("kjopereTekst")}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <h3>{t("prisTittel")}</h3>
          {regnestykke(true)}
          <p className="forklar">{t("prisTekst")}</p>
          <div className="knapprad">
            <button className="knapp" disabled={venter}>
              {t("lag")}
            </button>
          </div>
          {kodemelding && "feil" in kodemelding && (
            <p className="konto-feil" role="alert">
              {kodemelding.feil}
            </p>
          )}
        </form>
      )}

      {kort.kode && (
        <Kodeepost
          handle={kort.handle}
          kode={kort.kode.kode}
          sluttsalg={kort.fase === "sluttsalg"}
          fra={kort.virker_fra ? dato(kort.virker_fra) : ""}
        />
      )}
    </section>
  )
}
