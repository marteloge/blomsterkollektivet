import { markerHentet, markerKlar } from "@lib/bk/henting"
import { hentDroppordre, hentPakkeliste, markerPakket, markerSendt } from "@lib/bk/ordre"
import { skrivTilKunden } from "@lib/bk/samtale"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { kr } from "@modules/bk/felles/format"
import { Skjema } from "@modules/bk/konto/skjema"
import { SendAlle, SkrivUt } from "@modules/bk/ordre/handlinger"
import { BetalTilbake } from "@modules/bk/ordre/refusjon"
import { statusnokkel } from "@modules/bk/ordre/status"
import { Metadata } from "next"
import { getFormatter, getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound } from "next/navigation"
import "styles/ordre.css"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTranslations("ordre.meta")
  return { title: t("bonde", { dropp: (await params).id }) }
}

// BESTILLINGENE I ET DROPP for bonden: plukklisten, og pakkelisten med hver bestilling sortert på postnummer, med
// «Merk som pakket» og «Merk som sendt». Medusa sjekker at droppet er hennes og logger hver lesing
// (apps/backend/src/workflows/ordre). Kundens e-post står ikke her. Siden kan skrives ut.
// En bestilling som hentes, står med «Hentes hos <sted>» i stedet for adressen, og har «Klar til henting» og «Hentet»
// i stedet for «Merk som sendt». «Send alle pakkede» tar bare med det som skal sendes.
// «Betal tilbake» står på hver kortbetaling i bestillingen som har noe igjen å betale tilbake (bestillingen og hvert
// tillegg har sin egen betaling). Det som er betalt tilbake, også fra Medusa-admin, står under summen.
export default async function Bestillinger({ params }: Props) {
  const { id: handle } = await params
  await krevBonde(`/admin/dropp/${handle}/ordre`)
  const [alle, liste, t, ts, format, tsa, th] = await Promise.all([
    hentDroppordre(handle),
    hentPakkeliste(handle),
    getTranslations("ordre.bonde"),
    getTranslations("ordre.status"),
    getFormatter(),
    getTranslations("samtale.knapp"),
    getTranslations("henting"),
  ])
  if (!alle || !liste) {
    notFound()
  }
  const tell = (status: string) => alle.ordre.filter((o) => o.status === status).length
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Oslo" })
  // Refunderte står ikke i pakkelisten, men skal synes i listen over bestillinger.
  const refundert = alle.ordre.filter((o) => o.status === "refundert")
  const rader = [...liste.pakkeliste, ...refundert]

  return (
    <div className="ordre-side">
      <Link className="bonde-tilbake lenke" href="/admin/dropp">
        {t("tilbake")}
      </Link>
      <header className="ordre-topp">
        <div>
          <h1>
            {t("tittel")}: {alle.dropp.navn}
          </h1>
          <p className="konto-ingress">{t("ingress", { antall: alle.ordre.length, dropp: alle.dropp.navn })}</p>
          <p className="ordre-tall">{t("tall", { betalt: tell("betalt"), pakket: tell("pakket"), sendt: tell("sendt") })}</p>
        </div>
        <div className="ordre-knapper">
          <SkrivUt />
          <a className="knapp konto-kontur bonde-liten" href={`/admin/dropp/${handle}/ordre/csv?liste=ordre`}>
            {t("csvBestillinger")}
          </a>
          <a className="knapp konto-kontur bonde-liten" href={`/admin/dropp/${handle}/ordre/csv?liste=pakkeliste`}>
            {t("csvPakkeliste")}
          </a>
          <SendAlle dropp={handle} antall={alle.ordre.filter((o) => o.status === "pakket" && !o.henting).length} />
        </div>
      </header>

      {alle.ordre.length === 0 ? (
        <p className="bonde-tomt">{t("ingen")}</p>
      ) : (
        <>
          <section className="ordre-plukk" aria-labelledby="plukkliste">
            <h2 id="plukkliste">{t("plukkliste")}</h2>
            <p className="ordre-under">{t("plukkUnder")}</p>
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("sort")}</th>
                  <th scope="col">{t("totalt")}</th>
                  <th scope="col">{t("igjen")}</th>
                </tr>
              </thead>
              <tbody>
                {liste.plukkliste.map((rad) => (
                  <tr key={rad.navn}>
                    <th scope="row">{rad.navn}</th>
                    <td>{rad.totalt}</td>
                    <td>{rad.igjen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section aria-labelledby="pakkeliste">
            <h2 id="pakkeliste">{t("pakkeliste")}</h2>
            <p className="ordre-under">{t("pakkUnder")}</p>
            <ol className="ordre-liste">
              {rader.map((o) => (
                <li key={o.id} className="ordre-kort" data-status={o.status}>
                  <div className="ordre-hode">
                    <h3>{t("nummer", { nummer: o.nummer })}</h3>
                    <span className="bonde-lapp" data-status={o.status}>
                      {ts(statusnokkel(o))}
                    </span>
                    <span className="ordre-dato">
                      {t("bestilt", { dato: dato(o.dato) })}
                      {/* Det kunden har lagt til senere, ligger i samme pakke og er med i linjene og summen. */}
                      {o.tillegg.length > 0 &&
                        ` · ${t("tillegg", { antall: o.tillegg.length, numre: o.tillegg.map((tillegg) => tillegg.nummer).join(", ") })}`}
                    </span>
                  </div>
                  <div className="ordre-innhold">
                    <address>
                      {o.henting && (
                        <>
                          <b>{th("hentesHos", { navn: o.henting.navn })}</b>
                          <br />
                        </>
                      )}
                      <b>{o.navn}</b>
                      <br />
                      {o.adresse}
                      <br />
                      {o.postnummer} {o.poststed}
                      {o.telefon && (
                        <>
                          <br />
                          {o.telefon}
                        </>
                      )}
                    </address>
                    <ul className="ordre-varer">
                      {o.linjer.map((l, i) => (
                        <li key={i}>
                          <b>{l.antall} ×</b> {l.navn}
                          {l.type === "pakke" && <small> ({t("plugger", { antall: l.plugger })})</small>}
                        </li>
                      ))}
                      <li className="ordre-sum">
                        {t("plugger", { antall: o.plugger })} · {t("sum", { belop: kr(o.sum) })}
                      </li>
                    </ul>
                  </div>
                  {o.melding && (
                    <p className="ordre-melding">
                      <b>{t("melding")}:</b> {o.melding}
                    </p>
                  )}
                  {o.status === "sendt" && (
                    <p className="ordre-sendt">
                      {o.henting
                        ? o.hentet_at
                          ? th("liste.hentetDato", { dato: dato(o.hentet_at) })
                          : o.sendt_at && th("liste.klarDato", { dato: dato(o.sendt_at) })
                        : o.sendt_at && t("sendtDato", { dato: dato(o.sendt_at) })}
                      {o.sporingsnummer && ` · ${t("sporing", { nummer: o.sporingsnummer })}`}
                    </p>
                  )}
                  {o.betalinger.some((b) => b.refundert > 0) && (
                    <ul className="ordre-refundert">
                      {o.betalinger
                        .filter((b) => b.refundert > 0)
                        .map((b) => (
                          <li key={b.id}>
                            {o.betalinger.length > 1
                              ? t("betaltTilbakeNr", { belop: kr(b.refundert), nummer: b.nummer })
                              : t("betaltTilbakeSum", { belop: kr(b.refundert) })}
                          </li>
                        ))}
                    </ul>
                  )}
                  {/* Samtalen om bestillingen i innboksen. Den lages først når hun skriver. */}
                  <form action={skrivTilKunden} className="sa-skrivtil">
                    <input type="hidden" name="ordre" value={o.id} />
                    <button className="bonde-tekstknapp">{tsa("tilKunden")}</button>
                  </form>
                  {(o.status === "betalt" || o.status === "pakket") && (
                    <div className="ordre-handlinger">
                      {o.status === "betalt" && (
                        <Skjema handling={markerPakket} knapp={t("pakket")} kontur>
                          <input type="hidden" name="dropp" value={handle} />
                          <input type="hidden" name="ordre" value={o.id} />
                          <input type="hidden" name="nummer" value={o.nummer} />
                        </Skjema>
                      )}
                      {o.henting ? (
                        <Skjema handling={markerKlar} knapp={th("liste.klar")}>
                          <input type="hidden" name="dropp" value={handle} />
                          <input type="hidden" name="ordre" value={o.id} />
                          <input type="hidden" name="nummer" value={o.nummer} />
                          <small className="bonde-hjelp">{th("liste.klarHjelp")}</small>
                        </Skjema>
                      ) : (
                        <Skjema handling={markerSendt} knapp={t("sendt")}>
                          <input type="hidden" name="dropp" value={handle} />
                          <input type="hidden" name="ordre" value={o.id} />
                          <input type="hidden" name="nummer" value={o.nummer} />
                          <label className="konto-felt">
                            <span>{t("sporingsnummer")}</span>
                            <input name="sporingsnummer" maxLength={60} autoComplete="off" />
                            <small>{t("sporingHjelp")}</small>
                          </label>
                        </Skjema>
                      )}
                    </div>
                  )}
                  {/* Står også når alt er betalt tilbake, så svaret på den siste refusjonen blir stående. */}
                  {o.betalinger.length > 0 && (
                    <div className="ordre-handlinger ordre-tilbakerad">
                      {o.betalinger.map((b) => (
                        <BetalTilbake key={b.id} dropp={handle} navn={o.navn} betaling={b} nummerVises={o.betalinger.length > 1} />
                      ))}
                    </div>
                  )}
                  {o.henting && o.status === "sendt" && !o.hentet_at && (
                    <div className="ordre-handlinger">
                      <Skjema handling={markerHentet} knapp={th("liste.hentet")} kontur>
                        <input type="hidden" name="dropp" value={handle} />
                        <input type="hidden" name="ordre" value={o.id} />
                        <input type="hidden" name="nummer" value={o.nummer} />
                      </Skjema>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  )
}
