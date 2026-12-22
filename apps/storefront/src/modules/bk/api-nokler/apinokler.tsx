"use client"

import {
  bekreftHendelse,
  hentLogg,
  lagNokkel,
  trekkTilbake,
  type ApiNokkel,
  type Loggrad,
  type Nokkeloversikt,
  type Tilgang,
  type Ventende,
} from "@lib/bk/api-nokler"
import { useFormatter, useTranslations } from "next-intl"
import { useState } from "react"

// API-NØKLENE i Bakrommet: hendelsene som venter på bekreftelse, å lage en nøkkel (vises én gang), nøklene og loggen.

// Gruppene av tilganger i skjemaet. Bestillingene står for seg, med advarselen om personopplysninger.
const GRUPPER: { navn: string; tilganger: Tilgang[] }[] = [
  { navn: "side", tilganger: ["side:les", "side:skriv"] },
  { navn: "hendelser", tilganger: ["hendelser:les", "hendelser:skriv"] },
  { navn: "dropp", tilganger: ["dropp:les", "dropp:soknad"] },
  { navn: "foresporsler", tilganger: ["foresporsler:les"] },
  // Vurderingene (bolk 5): omtalene og tilbakemeldingene, uten e-postene til kundene.
  { navn: "vurderinger", tilganger: ["vurderinger:les", "vurderinger:svar"] },
]
const ORDRE: Tilgang[] = ["ordre:les", "ordre:oppdater"]

// «side:les» blir «side_les», for punktum og kolon kan ikke stå i nøklene til tekstene.
const tekstnokkel = (tilgang: string) => tilgang.replace(":", "_")

type Props = { oversikt: Nokkeloversikt; logg: { logg: Loggrad[]; neste: string | null } }

export default function Apinokler({ oversikt, logg: forsteLogg }: Props) {
  const t = useTranslations("admin.api")
  const format = useFormatter()
  const [nokler, settNokler] = useState<ApiNokkel[]>(oversikt.nokler)
  const [venter, settVenter] = useState<Ventende[]>(oversikt.venter)
  const [logg, settLogg] = useState(forsteLogg)
  const [navn, settNavn] = useState("")
  const [valgt, settValgt] = useState<Tilgang[]>([])
  const [ny, settNy] = useState<string | null>(null)
  const [kopiert, settKopiert] = useState(false)
  const [feil, settFeil] = useState<string | null>(null)
  const [melding, settMelding] = useState<string | null>(null)
  const [opptatt, settOpptatt] = useState<string | null>(null)
  const [trekker, settTrekker] = useState<string | null>(null)

  const tid = (verdi: string) =>
    format.dateTime(new Date(verdi), {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Oslo",
    })
  const dato = (verdi: string) =>
    format.dateTime(new Date(`${verdi}T12:00:00Z`), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Oslo" })

  const oppdaterLogg = async () => {
    const ferskt = await hentLogg()
    if (ferskt) {
      settLogg(ferskt)
    }
  }

  const veksle = (tilgang: Tilgang) =>
    settValgt((liste) => (liste.includes(tilgang) ? liste.filter((x) => x !== tilgang) : [...liste, tilgang]))

  const lag = async (e: React.FormEvent) => {
    e.preventDefault()
    settFeil(null)
    settMelding(null)
    if (!navn.trim()) {
      settFeil(t("skjema.manglerNavn"))
      return
    }
    if (!valgt.length) {
      settFeil(t("skjema.manglerTilgang"))
      return
    }
    settOpptatt("lag")
    const svar = await lagNokkel(navn.trim(), valgt)
    settOpptatt(null)
    if ("feil" in svar) {
      settFeil(svar.feil)
      return
    }
    settNy(svar.nokkel)
    settKopiert(false)
    settNokler(svar.nokler)
    settNavn("")
    settValgt([])
    await oppdaterLogg()
  }

  const kopier = async () => {
    if (ny) {
      await navigator.clipboard.writeText(ny)
      settKopiert(true)
    }
  }

  const trekk = async (id: string) => {
    settFeil(null)
    settOpptatt(id)
    const svar = await trekkTilbake(id)
    settOpptatt(null)
    settTrekker(null)
    if ("feil" in svar) {
      settFeil(svar.feil)
      return
    }
    settNokler(svar.nokler)
    await oppdaterLogg()
  }

  const bekreft = async (hendelse: Ventende) => {
    settFeil(null)
    settOpptatt(hendelse.hendelse_id)
    const svar = await bekreftHendelse(hendelse.hendelse_id)
    settOpptatt(null)
    if ("feil" in svar) {
      settFeil(svar.feil)
      return
    }
    settVenter(svar.venter)
    settMelding(svar.epost_sendt ? t("venter.sendt", { tittel: hendelse.tittel }) : t("venter.ikkeSendt"))
    await oppdaterLogg()
  }

  const flere = async () => {
    if (!logg.neste) {
      return
    }
    const neste = await hentLogg(logg.neste)
    if (neste) {
      settLogg({ logg: [...logg.logg, ...neste.logg], neste: neste.neste })
    }
  }

  // Det som ble gjort, i ord. En handling uten tekst (fra en nyere backend) står som den er.
  const hva = (rad: Loggrad) => {
    const nokkel = `logg.hva.${rad.mal_type}_${rad.handling}`
    return t.has(nokkel) ? t(nokkel, { del: rad.mal_id ?? "" }) : `${rad.mal_type} ${rad.handling}`
  }

  const aktive = nokler.filter((n) => !n.tilbakekalt_at)

  return (
    <>
      {(feil || melding) && (
        <p className={feil ? "apin-feil" : "apin-ok"} role={feil ? "alert" : "status"}>
          {feil ?? melding}
        </p>
      )}

      {venter.length > 0 && (
        <section className="apin-venter" aria-labelledby="apin-venter-tittel">
          <h2 id="apin-venter-tittel">{t("venter.tittel")}</h2>
          <p>{t("venter.tekst")}</p>
          <ul>
            {venter.map((h) => (
              <li key={h.hendelse_id}>
                <span>
                  <strong>{h.tittel}</strong> · {dato(h.dato)}
                  {h.fra ? ` ${h.fra}` : ""}
                  {!h.epost_sendes && <em> · {t("venter.passert")}</em>}
                </span>
                <button
                  type="button"
                  className="knapp bonde-liten"
                  disabled={opptatt === h.hendelse_id}
                  onClick={() => bekreft(h)}
                >
                  {h.epost_sendes ? t("venter.send") : t("venter.ok")}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {oversikt.api && (
        <section aria-labelledby="apin-ny-tittel">
          <h2 id="apin-ny-tittel">{t("skjema.tittel")}</h2>
          {ny ? (
            <div className="apin-vis" role="status">
              <p>
                <strong>{t("vis.tittel")}</strong> {t("vis.tekst")}
              </p>
              <code className="apin-kode">{ny}</code>
              <div className="apin-rad">
                <button type="button" className="knapp bonde-liten" onClick={kopier}>
                  {kopiert ? t("vis.kopiert") : t("vis.kopier")}
                </button>
                <button type="button" className="knapp kontur bonde-liten" onClick={() => settNy(null)}>
                  {t("vis.ferdig")}
                </button>
              </div>
            </div>
          ) : aktive.length >= oversikt.maks ? (
            <p>{t("skjema.fullt", { maks: oversikt.maks })}</p>
          ) : (
            <form className="apin-skjema" onSubmit={lag} noValidate>
              <label className="apin-navn">
                <span>{t("skjema.navn")}</span>
                <input
                  className="apin-felt"
                  value={navn}
                  maxLength={60}
                  placeholder={t("skjema.navnEksempel")}
                  onChange={(e) => settNavn(e.target.value)}
                />
              </label>
              <fieldset className="apin-tilganger">
                <legend>{t("skjema.tilganger")}</legend>
                {GRUPPER.map((gruppe) => (
                  <div key={gruppe.navn} className="apin-gruppe">
                    <h3>{t(`grupper.${gruppe.navn}`)}</h3>
                    {gruppe.tilganger
                      .filter((tilgang) => oversikt.tilganger.includes(tilgang))
                      .map((tilgang) => (
                        <label key={tilgang} className="apin-valg">
                          <input type="checkbox" checked={valgt.includes(tilgang)} onChange={() => veksle(tilgang)} />
                          <span>
                            <code>{tilgang}</code> {t(`tilganger.${tekstnokkel(tilgang)}`)}
                          </span>
                        </label>
                      ))}
                  </div>
                ))}
              </fieldset>
              <fieldset className="apin-ordre">
                <legend>{t("ordre.tittel")}</legend>
                <p>{t("ordre.advarsel")}</p>
                {ORDRE.filter((tilgang) => oversikt.tilganger.includes(tilgang)).map((tilgang) => (
                  <label key={tilgang} className="apin-valg">
                    <input type="checkbox" checked={valgt.includes(tilgang)} onChange={() => veksle(tilgang)} />
                    <span>
                      <code>{tilgang}</code> {t(`tilganger.${tekstnokkel(tilgang)}`)}
                    </span>
                  </label>
                ))}
              </fieldset>
              <button type="submit" className="knapp" disabled={opptatt === "lag"}>
                {opptatt === "lag" ? t("skjema.lager") : t("skjema.lag")}
              </button>
            </form>
          )}
        </section>
      )}

      <section aria-labelledby="apin-nokler-tittel">
        <h2 id="apin-nokler-tittel">{t("liste.tittel")}</h2>
        {nokler.length === 0 ? (
          <p>{t("liste.ingen")}</p>
        ) : (
          <ul className="apin-liste">
            {nokler.map((n) => (
              <li key={n.id} data-tilbakekalt={!!n.tilbakekalt_at}>
                <div className="apin-hode">
                  <strong>{n.navn}</strong>
                  <code>{n.prefiks}…</code>
                </div>
                <ul className="apin-lapper">
                  {n.tilganger.map((tilgang) => (
                    <li key={tilgang}>{tilgang}</li>
                  ))}
                </ul>
                <p className="apin-liten">
                  {n.tilbakekalt_at
                    ? t("liste.tilbakekalt", { tid: tid(n.tilbakekalt_at) })
                    : n.sist_brukt_at
                      ? t("liste.sistBrukt", { tid: tid(n.sist_brukt_at) })
                      : t("liste.aldriBrukt")}{" "}
                  · {t("liste.laget", { tid: tid(n.created_at) })}
                </p>
                {!n.tilbakekalt_at &&
                  (trekker === n.id ? (
                    <div className="apin-rad">
                      <span>{t("liste.sikker")}</span>
                      <button
                        type="button"
                        className="knapp bonde-liten"
                        disabled={opptatt === n.id}
                        onClick={() => trekk(n.id)}
                      >
                        {t("liste.ja")}
                      </button>
                      <button type="button" className="knapp kontur bonde-liten" onClick={() => settTrekker(null)}>
                        {t("liste.avbryt")}
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="knapp kontur bonde-liten" onClick={() => settTrekker(n.id)}>
                      {t("liste.trekk")}
                    </button>
                  ))}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="apin-logg-tittel">
        <h2 id="apin-logg-tittel">{t("logg.tittel")}</h2>
        {logg.logg.length === 0 ? (
          <p>{t("logg.tom")}</p>
        ) : (
          <ol className="apin-logg">
            {logg.logg.map((rad) => (
              <li key={rad.id}>
                <time dateTime={rad.tid}>{tid(rad.tid)}</time>
                <span>{hva(rad)}</span>
                <span className="apin-liten">
                  {rad.kilde === "bakrommet"
                    ? t("logg.bakrommet")
                    : t("logg.nokkel", { navn: rad.nokkel?.navn ?? rad.nokkel?.prefiks ?? "?", kilde: rad.kilde })}
                </span>
              </li>
            ))}
          </ol>
        )}
        {logg.neste && (
          <button type="button" className="knapp kontur bonde-liten apin-flere" onClick={flere}>
            {t("logg.flere")}
          </button>
        )}
      </section>
    </>
  )
}
