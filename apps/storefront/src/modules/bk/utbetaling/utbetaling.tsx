import type { Droppantall, Kravdel, Utbetaling } from "@lib/bk/utbetaling"
import { getFormatter, getTranslations } from "next-intl/server"
import Stripeknapp from "./stripeknapp"

// UTBETALING (/admin/utbetaling): kontoen hennes hos Stripe, saldoen og utbetalingene, og hva Stripe og vi tar.
// Designet er design/blaatrykk/kasse-bonde-utbetaling.html (docs/kassedesign.md, «Bondens side: /admin/utbetaling»).
// Tilstandene: ikke koblet til, Stripe trenger mer, Stripe sjekker, og klar. Alle tall kommer fra Medusa, som henter
// dem fra Stripe. I testmodus står merket øverst.

// Det som alltid vises i listen over det Stripe trenger: med grønn prikk når det er på plass. De andre delene vises
// bare når de mangler.
const HOVEDDELER: Kravdel[] = ["foretak", "person", "bank"]

// Regnestykket: en bestilling på 15 plugger med mengderabatt og 79 kr i frakt (skissen). Stripe tar 2,4 % og 2 kr for
// et norsk kort, og 25 % mva på det (målt i sandboxen, docs/betaling-i-kassen.md). Andelen vår er for nivået hennes.
const EKSEMPEL = { plugger: 15, pluggene: 101250, frakt: 7900 }

function regnestykke(andel: number) {
  const kunden = EKSEMPEL.pluggene + EKSEMPEL.frakt
  const gebyr = Math.round(kunden * 0.024) + 200
  const stripe = gebyr + Math.round(gebyr * 0.25)
  const vaar = Math.round((EKSEMPEL.pluggene * andel) / 100)
  return { kunden, stripe, vaar, du: kunden - stripe - vaar }
}

const LAPP: Record<string, { farge: string; tekst: "lappPaVei" | "lappUtbetalt" | "lappFeilet" }> = {
  pending: { farge: "gul", tekst: "lappPaVei" },
  in_transit: { farge: "gul", tekst: "lappPaVei" },
  paid: { farge: "gronn", tekst: "lappUtbetalt" },
  failed: { farge: "rod", tekst: "lappFeilet" },
  canceled: { farge: "rod", tekst: "lappFeilet" },
}

export default async function Utbetalingsside({ u }: { u: Utbetaling }) {
  const [t, tNiva, format] = await Promise.all([
    getTranslations("admin.utbetaling"),
    getTranslations("admin.abonnement.nivaer"),
    getFormatter(),
  ])
  const kr = (sum: number) => format.number(sum, { style: "currency", currency: (u.saldo?.valuta ?? "nok").toUpperCase() })
  const ore = (sum: number) => kr(sum / 100)
  const dato = (tid: string) =>
    format.dateTime(new Date(tid), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Oslo" })
  const bestillinger = (liste: Droppantall[]) =>
    t("utbetalingLinje", {
      antall: liste.reduce((sum, d) => sum + d.antall, 0),
      dropp: format.list(
        liste.map((d) => d.dropp),
        { type: "conjunction" }
      ),
    })
  const regning = regnestykke(u.andel_dropp)
  const mangler = new Set(u.krav?.deler ?? [])
  const deler = [...HOVEDDELER, ...(u.krav?.deler ?? []).filter((d) => !HOVEDDELER.includes(d))]

  return (
    <div className="utbetaling-side">
      <h1>{t("tittel")}</h1>
      <p className="utb-ingress">{t("ingress")}</p>
      {u.stripe.pa && u.stripe.test && (
        <>
          <span className="utb-test">{t("test")}</span>
          <p className="utb-forklar">{t("testTekst")}</p>
        </>
      )}

      {!u.stripe.pa ? (
        <section aria-labelledby="utb-status">
          <h2 id="utb-status">{t("avTittel")}</h2>
          <div className="utb-kort">
            <p>{t("avTekst")}</p>
          </div>
        </section>
      ) : (
        <section aria-labelledby="utb-status">
          <h2 id="utb-status">{u.status === "ikke_koblet" ? t("kobleTittel") : t("kontoTittel")}</h2>

          {u.status === "ikke_koblet" && (
            <div className="utb-kort">
              <p>{t("kobleTekst")}</p>
              <h3>{t("trenger")}</h3>
              <ul className="utb-mangler">
                <li>{t("trengerOrgnr")}</li>
                <li>{t("trengerKonto")}</li>
                <li>{t("trengerId")}</li>
                <li>{t("trengerTid")}</li>
              </ul>
              <div className="utb-knapprad">
                <Stripeknapp hva="skjema" tekst={t("koble")} />
                <span className="utb-forklar">{t("kobleUnder")}</span>
              </div>
              <p className="utb-melding">{t("ikkeApne")}</p>
            </div>
          )}

          {u.status === "pabegynt" && (
            <div className="utb-kort">
              <span className="utb-lapp" data-farge="gul">
                {t("mangler")}
              </span>
              <ul className="utb-mangler">
                {deler.map((del) => (
                  <li key={del} data-ok={!mangler.has(del) || undefined}>
                    {t(`del.${del}`)}
                  </li>
                ))}
              </ul>
              {!!u.krav?.feil.length && (
                <div className="utb-stripefeil">
                  <p>{t("stripeSkriver")}</p>
                  <ul>
                    {u.krav.feil.map((f) => (
                      <li key={f} lang="en">
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="utb-knapprad">
                <Stripeknapp hva="skjema" tekst={t("fortsett")} />
              </div>
              <p className="utb-forklar">{t("lagret")}</p>
            </div>
          )}

          {u.status === "venter" && (
            <div className="utb-kort">
              <span className="utb-lapp" data-farge="gul">
                {t("sjekker")}
              </span>
              <p>{t("sjekkerTekst")}</p>
              <div className="utb-knapprad">
                <Stripeknapp hva="skjema" tekst={t("seOver")} kontur />
              </div>
            </div>
          )}

          {u.status === "klar" && (
            <div className="utb-kort">
              <span className="utb-lapp" data-farge="gronn">
                {t("klar")}
              </span>
              <p>{u.saldo?.konto_siste ? t("kontoen", { siste: u.saldo.konto_siste }) : t("kontoenUkjent")}</p>
              <div className="utb-knapprad">
                <Stripeknapp hva="oversikt" tekst={t("oversikt")} kontur />
              </div>
            </div>
          )}
        </section>
      )}

      {u.status === "klar" && u.stripe.pa && (
        <section aria-labelledby="utb-saldo">
          <h2 id="utb-saldo">{t("saldo")}</h2>
          {!u.saldo ? (
            <p className="utb-melding">{t("ikkeSvar")}</p>
          ) : (
            <>
              <dl className="utb-tall">
                <div>
                  <dt>{t("holdes")}</dt>
                  <dd>{kr(u.saldo.holdes)}</dd>
                  <small>
                    {u.saldo.holdes_ordre.length
                      ? t("holdesUnder", {
                          antall: u.saldo.holdes_ordre.reduce((sum, d) => sum + d.antall, 0),
                          dropp: format.list(
                            u.saldo.holdes_ordre.map((d) => d.dropp),
                            { type: "conjunction" }
                          ),
                        })
                      : t("holdesIngen")}
                  </small>
                </div>
                <div>
                  <dt>{t("paVei")}</dt>
                  <dd>{kr(u.saldo.pa_vei)}</dd>
                  <small>{t("paVeiUnder")}</small>
                </div>
                <div>
                  <dt>{t("utbetaltAr")}</dt>
                  <dd>{kr(u.saldo.utbetalt_i_ar.belop)}</dd>
                  <small>{t("utbetaltArUnder", { antall: u.saldo.utbetalt_i_ar.antall })}</small>
                </div>
              </dl>
              <p className="utb-forklar">{t("regel")}</p>

              <h3>{t("utbetalinger")}</h3>
              {u.saldo.utbetalinger.length ? (
                <ul className="utb-kort utb-liste">
                  {u.saldo.utbetalinger.map((p) => {
                    const lapp = LAPP[p.status] ?? LAPP.pending
                    return (
                      <li key={p.id}>
                        <span>
                          {dato(p.dato)}
                          {p.ordre.length > 0 && <small>{bestillinger(p.ordre)}</small>}
                        </span>
                        <span className="utb-belop">
                          <span>{kr(p.belop)}</span>
                          <span className="utb-lapp" data-farge={lapp.farge}>
                            {t(lapp.tekst)}
                          </span>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="utb-melding">{t("ingenUtbetalinger")}</p>
              )}
            </>
          )}
        </section>
      )}

      <section aria-labelledby="utb-pris">
        <h2 id="utb-pris">{t("prisTittel")}</h2>
        <p className="utb-forklar">
          {t("prisEksempel", { plugger: EKSEMPEL.plugger, frakt: ore(EKSEMPEL.frakt), niva: tNiva(`${u.niva}.navn`) })}
        </p>
        <div className="utb-kort">
          <dl className="utb-regnestykke">
            <div>
              <dt>{t("kundenBetaler")}</dt>
              <dd>{ore(regning.kunden)}</dd>
            </div>
            <div>
              <dt>{t("stripeTar")}</dt>
              <dd>−{ore(regning.stripe)}</dd>
            </div>
            <div>
              <dt>{u.uten_andel ? t("viTarIngen") : t("viTar", { prosent: u.andel_dropp, belop: ore(EKSEMPEL.pluggene) })}</dt>
              <dd>{u.uten_andel ? ore(0) : `−${ore(regning.vaar)}`}</dd>
            </div>
            <div data-sum>
              <dt>{t("duFar")}</dt>
              <dd>{ore(regning.du)}</dd>
            </div>
          </dl>
          <ul className="utb-slik">
            <li>{t("frakten")}</li>
            {!u.uten_andel && <li>{t("nivaer")}</li>}
            <li>{t("utbetales")}</li>
            <li>{t("utenforEos")}</li>
            <li>{t(u.uten_andel ? "refusjonUtenAndel" : "refusjon")}</li>
            <li>{t("gratis")}</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
