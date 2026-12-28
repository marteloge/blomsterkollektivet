import { hentHenteliste, hentHentested, markerHentet, markerKlar } from "@lib/bk/henting"
import { krevBonde } from "@modules/bk/bonde/vakt"
import Hentestedskjema from "@modules/bk/henting/hentestedskjema"
import { Skjema } from "@modules/bk/konto/skjema"
import { statusnokkel } from "@modules/bk/ordre/status"
import { Metadata } from "next"
import { getFormatter, getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound } from "next/navigation"
import "styles/bonde.css"
import "styles/ordre.css"
import "styles/henting.css"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTranslations("henting.meta")
  return { title: t("tittel", { dropp: (await params).id }) }
}

// HENT SELV I ET DROPP for hovedbonden og medbøndene: bryteren «Kunder kan hente hos meg» med adressen og merknaden,
// og listen over det som skal hentes hos henne, også når droppet er en annen bondes. Der ser hun nummer, navn, telefon
// og det som er i pakken, ikke e-post og ikke beløp. «Klar til henting» sender kunden e-post, «Hentet» kan ikke
// angres. Medusa holder reglene og tilgangen (apps/backend/src/workflows/dropp/hentested.ts og workflows/ordre).
export default async function Hentingside({ params }: Props) {
  const { id: handle } = await params
  await krevBonde(`/admin/dropp/${handle}/henting`)
  const [h, liste, t, ts, format] = await Promise.all([
    hentHentested(handle),
    hentHenteliste(handle),
    getTranslations("henting"),
    getTranslations("ordre.status"),
    getFormatter(),
  ])
  if (!h) {
    notFound()
  }
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long", timeZone: "Europe/Oslo" })
  const hoved = h.rolle === "hovedbonde"

  return (
    <div className="ordre-side henting-side">
      <Link className="bonde-tilbake lenke" href="/admin/dropp">
        {t("tilbake")}
      </Link>
      <header className="ordre-topp">
        <div>
          <h1>
            {t("tittel")}: {h.dropp.navn}
          </h1>
          <p className="konto-ingress">{hoved ? t("ingressHoved") : t("ingressMed", { merke: h.hovedbonde.merke })}</p>
        </div>
        {hoved && (
          <div className="ordre-knapper">
            <Link className="knapp konto-kontur bonde-liten" href={`/admin/dropp/${handle}/ordre`}>
              {t("alleBestillinger")}
            </Link>
          </div>
        )}
      </header>

      <section className="henting-sted" aria-labelledby="sted">
        <h2 id="sted">{t("sted.tittel")}</h2>
        <Hentestedskjema h={h} />
      </section>

      {liste && (
        <section aria-labelledby="hentes">
          <h2 id="hentes">{t("liste.tittel", { navn: liste.hentested.navn })}</h2>
          <p className="ordre-under">{t("liste.under")}</p>
          {liste.ordre.length === 0 ? (
            <p className="bonde-tomt">{t("liste.ingen")}</p>
          ) : (
            <ol className="ordre-liste">
              {liste.ordre.map((o) => {
                const status = statusnokkel({ ...o, henting: true })
                return (
                  <li key={o.id} className="ordre-kort" data-status={o.status}>
                    <div className="ordre-hode">
                      <h3>{t("liste.nummer", { nummer: o.nummer })}</h3>
                      <span className="bonde-lapp" data-status={o.status}>
                        {ts(status)}
                      </span>
                      {o.tillegg.length > 0 && (
                        <span className="ordre-dato">
                          {t("liste.tillegg", { antall: o.tillegg.length, numre: o.tillegg.map((x) => x.nummer).join(", ") })}
                        </span>
                      )}
                    </div>
                    <div className="ordre-innhold">
                      <address>
                        <b>{o.navn}</b>
                        {o.telefon && (
                          <>
                            <br />
                            <a className="lenke" href={`tel:${o.telefon.replace(/\s/g, "")}`}>
                              {o.telefon}
                            </a>
                          </>
                        )}
                      </address>
                      <ul className="ordre-varer">
                        {o.linjer.map((l, i) => (
                          <li key={i}>
                            <b>{l.antall} ×</b> {l.navn}
                            {l.type === "pakke" && <small> ({t("liste.plugger", { antall: l.plugger })})</small>}
                          </li>
                        ))}
                        <li className="ordre-sum">{t("liste.plugger", { antall: o.plugger })}</li>
                      </ul>
                    </div>
                    {status === "klar" && o.sendt_at && <p className="ordre-sendt">{t("liste.klarDato", { dato: dato(o.sendt_at) })}</p>}
                    {status === "hentet" && o.hentet_at && (
                      <p className="ordre-sendt">{t("liste.hentetDato", { dato: dato(o.hentet_at) })}</p>
                    )}
                    {/* Hovedbonden pakker. Bonden på hentestedet kan merke klar når det er pakket. */}
                    {(o.status === "pakket" || (hoved && o.status === "betalt")) && (
                      <div className="ordre-handlinger">
                        <Skjema handling={markerKlar} knapp={t("liste.klar")}>
                          <input type="hidden" name="dropp" value={handle} />
                          <input type="hidden" name="ordre" value={o.id} />
                          <input type="hidden" name="nummer" value={o.nummer} />
                          <small className="bonde-hjelp">{t("liste.klarHjelp")}</small>
                        </Skjema>
                      </div>
                    )}
                    {status === "klar" && (
                      <div className="ordre-handlinger">
                        <Skjema handling={markerHentet} knapp={t("liste.hentet")} kontur>
                          <input type="hidden" name="dropp" value={handle} />
                          <input type="hidden" name="ordre" value={o.id} />
                          <input type="hidden" name="nummer" value={o.nummer} />
                        </Skjema>
                      </div>
                    )}
                  </li>
                )
              })}
            </ol>
          )}
        </section>
      )}
    </div>
  )
}
