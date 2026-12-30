import { BondesideOffentlig } from "@lib/bk/api"
import { Hendelse } from "@lib/bk/bondeside-typer"
import { absolutt, bondeadresse } from "@lib/bk/nettsted"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { lagAgenda } from "@modules/bk/bondeside/agenda"
import { apningstekst } from "@modules/bk/bondeside/apningstekst"
import { Kalender } from "@modules/bk/bondeside/ikoner"
import { lagSidedata } from "@modules/bk/bondeside/sidedata"
import { erUtgatt, iOslo } from "@modules/bk/bondeside/tid"
import { Folgknapp } from "@modules/bk/folg/folgknapp"
import { kalenderadresse, pameldingsadresse } from "@modules/bk/innebygd/adresser"
import { kommendeGanger } from "@modules/bk/pamelding/ganger"
import MeldPaKnapp from "@modules/bk/pamelding/meld-pa-knapp"
import Pameldingsramme from "@modules/bk/pamelding/ramme"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"
import { Fragment } from "react"
import { selvplukkadresse } from "./adresser"
import { datotekster, lagEventer, lagSmuler, stedFor } from "./felles"
import "styles/hendelse.css"

// SELVPLUKK: /bonde/<bonde>/selvplukk. Dagene med selvplukk som bonden har lagt inn under «Det som skjer», hver med
// datoene som er igjen, og åpningstidene i hagen fra «Besøk». Uten selvplukkdager finnes ikke siden (404).

export default async function Selvplukkside({ bonde, dager }: { bonde: BondesideOffentlig; dager: Hendelse[] }) {
  const t = await getTranslations("hendelse.selvplukk")
  const tk = await getTranslations("hendelse.kurs")
  const ts = await getTranslations("bonde.skjer")
  const tb = await getTranslations("bonde.besok")
  const tp = await getTranslations("pamelding.skjer")
  const format = await getFormatter()
  const sprak = await getLocale()
  const na = iOslo()
  const { sted } = lagSidedata(bonde, na, sprak)
  const punkter = await lagAgenda(dager, [], { stedsnavn: sted, merke: bonde.merke, na, handle: bonde.handle })
  const { dag, tid } = await datotekster()
  const apning = apningstekst(tb, format, sprak)
  const steder = bonde.side.besok.steder.filter((s) => !erUtgatt(s, na))
  const url = absolutt(selvplukkadresse(bonde.handle))
  const bondeside = bondeadresse(bonde.handle)

  const liste = dager.map((h) => ({ h, punkt: punkter.find((p) => p.id === h.id), ganger: kommendeGanger(h, na) }))

  return (
    <Pameldingsramme bonde={bonde} tilbake={{ href: bondeside, tekst: tk("tilbake", { merke: bonde.merke }) }}>
      <article className="pkort hkort">
        <p className="pover">{t("over")}</p>
        <h1>{t("tittel", { merke: bonde.merke })}</h1>
        <p className="ptekst">{t("under")}</p>
        <div className="hknapper">
          <Folgknapp variant="kontur" info={{ mal: { type: "bonde", handle: bonde.handle }, navn: bonde.merke }} />
          <a className="knapp sekundaer ikon" href={kalenderadresse(bonde.handle)}>
            <Kalender />
            {t("leggIKalenderen")}
          </a>
        </div>

        {liste.map(({ h, punkt, ganger }) => {
          const klokka = tid(h)
          return (
            <section key={h.id} className="hdel" aria-labelledby={`h-${h.id}`}>
              <h2 id={`h-${h.id}`} className="pskjematittel">
                {h.tittel}
              </h2>
              <dl className="pfakta">
                {punkt && (
                  <>
                    <dt>{ts("nar")}</dt>
                    <dd>{punkt.nar}</dd>
                  </>
                )}
                <dt>{ts("hvor")}</dt>
                <dd>{stedFor(bonde, h)}</dd>
                {h.pris && (
                  <>
                    <dt>{ts("pris")}</dt>
                    <dd>{h.pris}</dd>
                  </>
                )}
              </dl>
              {h.tekst && <p className="ptekst">{h.tekst}</p>}
              {punkt?.pamelding && (
                <div className="hknapper">
                  <MeldPaKnapp punkt={{ ...punkt, pamelding: punkt.pamelding }} klasse="knapp" />
                </div>
              )}
              {ganger.length > 0 && (
                <ul className="hdatoer">
                  {ganger.map((g) => (
                    <li key={g.dato}>
                      <span>
                        <b>{dag(g.dato)}</b>
                        {klokka && <span>{klokka}</span>}
                      </span>
                      {h.plasser && g.ledige !== null && (
                        <span className={g.ledige === 0 ? "hfullt" : "hledige"}>
                          {g.ledige > 0 ? tp("ledige", { ledige: g.ledige, plasser: h.plasser }) : tp("fullt")}
                        </span>
                      )}
                      {h.pamelding === "her" && g.ledige !== 0 && (
                        <a className="smaknapp" href={pameldingsadresse(bonde.handle, h.id, g.dato)}>
                          {ts("meldPa")}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}

        {steder.length > 0 && (
          <section className="hdel" aria-labelledby="h-apning">
            <h2 id="h-apning" className="pskjematittel">
              {t("apningstider")}
            </h2>
            <p className="ptekst">{t("apningstiderUnder")}</p>
            <dl className="pfakta">
              {steder.map((s) => (
                <Fragment key={s.id}>
                  <dt>{s.navn}</dt>
                  <dd>
                    {apning.dager(s)} {apning.tid(s)}
                    <br />
                    {apning.sesong(s)}
                  </dd>
                </Fragment>
              ))}
            </dl>
          </section>
        )}
      </article>

      <StrukturertData
        data={{
          "@graph": [
            ...liste.flatMap(({ h, ganger }) => lagEventer(bonde, h, ganger, url)),
            lagSmuler(bonde, t("tittel", { merke: bonde.merke }), url),
          ],
        }}
      />
    </Pameldingsramme>
  )
}
