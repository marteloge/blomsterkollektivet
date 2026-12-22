"use client"

import { lagreOppdrag } from "@lib/bk/foresporsel"
import type { Oppdrag, Oppdragsvisning } from "@lib/bk/foresporsel-typer"
import { BONDEANLEDNINGER, PRODUKTER } from "@modules/bk/foresporsel/valg"
import { useFormatter, useTranslations } from "next-intl"
import { FormEvent, useState, useTransition } from "react"
import { Linje, Tall } from "./felter"

// FORESPØRSLER I PROFILEN (/admin/profil): hva bonden tar av oppdrag, så kundene på /foresporsel finner henne når hun
// passer. Egen seksjon med egen lagring under profilskjemaet: det er andre felt, et eget kall i Medusa
// (/store/bonde/oppdrag), og profilen lagres uendret. Fargene kommer fra sortene på siden hennes og svartiden fra
// «Ta kontakt», så de vises bare her.

const fra = ({ farger: _f, svartid: _s, ...oppdrag }: Oppdragsvisning): Oppdrag => oppdrag
const POST = ["nei", "plugger", "ja"] as const
const SPROYTING = ["nei", "delvis", "ja"] as const

export default function Oppdragsskjema({ oppdrag: start }: { oppdrag: Oppdragsvisning }) {
  const [visning, settVisning] = useState(start)
  const [verdier, settVerdier] = useState(() => fra(start))
  const [melding, settMelding] = useState<{ feil: string } | { ok: string } | null>(null)
  const [venter, startVent] = useTransition()
  const t = useTranslations("admin.oppdrag")
  const tf = useTranslations("foresporsel")
  const format = useFormatter()
  const endret = JSON.stringify(verdier) !== JSON.stringify(fra(visning))
  const endre = (endring: Partial<Oppdrag>) => settVerdier((v) => ({ ...v, ...endring }))
  const kryss = (felt: "anledninger" | "produkter", verdi: string, pa: boolean) =>
    settVerdier((v) => ({ ...v, [felt]: pa ? [...v[felt], verdi] : v[felt].filter((x) => x !== verdi) }))

  const lagre = (e: FormEvent) => {
    e.preventDefault()
    startVent(async () => {
      const svar = await lagreOppdrag(verdier)
      if ("oppdrag" in svar) {
        settVisning(svar.oppdrag)
        settVerdier(fra(svar.oppdrag))
        settMelding({ ok: t("lagret") })
      } else {
        settMelding(svar)
      }
    })
  }

  return (
    <form className="bp-skjema" onSubmit={lagre} id="foresporsler">
      <fieldset className="bp-alt" disabled={venter}>
        <section>
          <h2>{t("tittel")}</h2>
          <p>{t("ingress")}</p>
          <div className="bonde-felter">
            <label className="bonde-pille bp-bryter">
              <input type="checkbox" checked={verdier.foresporsler} onChange={(e) => endre({ foresporsler: e.target.checked })} />
              {t("pa")}
            </label>
            <small className="bonde-hjelp">{t("paHjelp")}</small>
            <fieldset className="bonde-valg">
              <legend>{t("anledninger")}</legend>
              <div className="bonde-valgliste">
                {BONDEANLEDNINGER.map((a) => (
                  <label key={a} className="bonde-pille">
                    <input
                      type="checkbox"
                      checked={verdier.anledninger.includes(a)}
                      onChange={(e) => kryss("anledninger", a, e.target.checked)}
                    />
                    {tf(`anledning.${a}`)}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="bonde-valg">
              <legend>{t("produkter")}</legend>
              <div className="bonde-valgliste">
                {PRODUKTER.map((p) => (
                  <label key={p} className="bonde-pille">
                    <input
                      type="checkbox"
                      checked={verdier.produkter.includes(p)}
                      onChange={(e) => kryss("produkter", p, e.target.checked)}
                    />
                    {tf(`produkt.${p}`)}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="bonde-pille bp-bryter">
              <input type="checkbox" checked={verdier.henting} onChange={(e) => endre({ henting: e.target.checked })} />
              {t("henting")}
            </label>
            <Linje tittel={t("radius")} hjelp={t("radiusHjelp")}>
              <Tall
                hele
                min={0}
                max={1000}
                verdi={verdier.leveringsradius_km}
                endre={(tall) => endre({ leveringsradius_km: Math.max(0, Math.min(1000, tall)) })}
              />
            </Linje>
            <fieldset className="bonde-valg">
              <legend>{t("post")}</legend>
              <div className="bonde-valgliste">
                {POST.map((p) => (
                  <label key={p} className="bonde-pille">
                    <input
                      type="radio"
                      name="sender_med_posten"
                      checked={verdier.sender_med_posten === p}
                      onChange={() => endre({ sender_med_posten: p })}
                    />
                    {t(`postValg.${p}`)}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="bonde-valg">
              <legend>{t("sproyter")}</legend>
              <div className="bonde-valgliste">
                {SPROYTING.map((s) => (
                  <label key={s} className="bonde-pille">
                    <input
                      type="radio"
                      name="sproyter"
                      checked={verdier.sproyter === s}
                      onChange={() => endre({ sproyter: s })}
                    />
                    {t(`sproyterValg.${s}`)}
                  </label>
                ))}
              </div>
              <small className="bonde-hjelp">{t("sproyterHjelp")}</small>
            </fieldset>
            <div className="konto-felt">
              <span>{t("farger")}</span>
              <p className="bonde-hjelp">
                {visning.farger.length
                  ? t("fargerTekst", {
                      farger: format.list(visning.farger.map((f) => tf(`farge.${f}`).toLowerCase()), { type: "conjunction" }),
                    })
                  : t("ingenFarger")}
              </p>
            </div>
            <div className="konto-felt">
              <span>{t("svartid")}</span>
              <p className="bonde-hjelp">
                {t("svartidTekst", {
                  svartid: tf(`t2.svartid.${visning.svartid === "dag" || visning.svartid === "uke" ? visning.svartid : "to"}`),
                })}
              </p>
            </div>
          </div>
        </section>
        <section className="bonde-bunn">
          {melding && "feil" in melding && (
            <p className="konto-feil" role="alert">
              {melding.feil}
            </p>
          )}
          {melding && "ok" in melding && !endret && (
            <p className="konto-ok" role="status">
              {melding.ok}
            </p>
          )}
          <div className="bonde-knapper">
            <button className="knapp" disabled={venter || !endret}>
              {t("lagre")}
            </button>
          </div>
        </section>
      </fieldset>
    </form>
  )
}
