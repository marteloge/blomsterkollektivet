import { BondesideOffentlig } from "@lib/bk/api"
import { Hendelse } from "@lib/bk/bondeside-typer"
import { absolutt, bondeadresse } from "@lib/bk/nettsted"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { lagAgenda } from "@modules/bk/bondeside/agenda"
import { Del, Kalender } from "@modules/bk/bondeside/ikoner"
import { qrkode } from "@modules/bk/bondeside/qr"
import Sideramme, { Delknapp } from "@modules/bk/bondeside/sideramme"
import { lagSidedata } from "@modules/bk/bondeside/sidedata"
import { iOslo } from "@modules/bk/bondeside/tid"
import { Folgknapp } from "@modules/bk/folg/folgknapp"
import { pameldingsadresse } from "@modules/bk/innebygd/adresser"
import { kommendeGanger } from "@modules/bk/pamelding/ganger"
import MeldPaKnapp from "@modules/bk/pamelding/meld-pa-knapp"
import Pameldingsramme from "@modules/bk/pamelding/ramme"
import { getLocale, getTranslations } from "next-intl/server"
import { CSSProperties } from "react"
import { kalenderfil, kursadresse } from "./adresser"
import { datotekster, lagEventer, lagSmuler, stedFor } from "./felles"
import "styles/hendelse.css"

// KURSSIDEN: /bonde/<bonde>/kurs/<kurs>. Ett kurs med alle datoene som er igjen, pris, plasser, hvor og hvem, i
// bondens egne farger og skrift. Påmeldingen er den samme dialogen som under «Det som skjer», følg er den samme
// knappen som i toppen av siden hennes, og deleboksen er den samme. Passerte datoer står ikke.

export default async function Kursside({ bonde, kurs }: { bonde: BondesideOffentlig; kurs: Hendelse }) {
  const t = await getTranslations("hendelse.kurs")
  const ts = await getTranslations("bonde.skjer")
  const tp = await getTranslations("pamelding.skjer")
  const sprak = await getLocale()
  const na = iOslo()
  const { portrett, sted } = lagSidedata(bonde, na, sprak)
  const [punkt] = await lagAgenda([kurs], [], { stedsnavn: sted, merke: bonde.merke, na, handle: bonde.handle })
  const ganger = kommendeGanger(kurs, na)
  const { dag, tid } = await datotekster()
  const klokka = tid(kurs)

  const sti = kursadresse(bonde.handle, kurs.handle)
  const url = absolutt(sti)
  const qr = await qrkode(url)
  const bondeside = bondeadresse(bonde.handle)
  const neste = ganger[0]

  return (
    <Pameldingsramme bonde={bonde} tilbake={{ href: bondeside, tekst: t("tilbake", { merke: bonde.merke }) }}>
      <Sideramme
        merke={kurs.tittel}
        portrett={portrett}
        bilder={[]}
        deling={{
          url,
          visning: url.replace(/^https?:\/\//, ""),
          qr,
          qrfil: `${kurs.handle}-qr.svg`,
          merke: kurs.tittel,
          tekst: t("meta", { tittel: kurs.tittel, merke: bonde.merke }),
          kort: {
            bilde: kurs.bilde ?? portrett?.src ?? null,
            fokus: kurs.bilde ? (kurs.bilde_fokus ?? undefined) : portrett?.fokus,
            sted: t("over", { merke: bonde.merke }),
            lapp: punkt?.nar ?? null,
            overskrift: kurs.tittel,
            vert: new URL(url).host,
          },
        }}
      >
        <article className="pkort hkort">
          {kurs.bilde && (
            <span className="hbilde">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={kurs.bilde} alt="" style={{ objectPosition: kurs.bilde_fokus ?? undefined } as CSSProperties} />
            </span>
          )}
          <p className="pover">{t("over", { merke: bonde.merke })}</p>
          <h1>{kurs.tittel}</h1>
          <dl className="pfakta">
            {punkt && (
              <>
                <dt>{ts("nar")}</dt>
                <dd>{punkt.nar}</dd>
              </>
            )}
            <dt>{ts("hvor")}</dt>
            <dd>{stedFor(bonde, kurs)}</dd>
            {kurs.pris && (
              <>
                <dt>{ts("pris")}</dt>
                <dd>{kurs.pris}</dd>
              </>
            )}
            {kurs.plasser && neste && neste.ledige !== null && (
              <>
                <dt>{ts("plasser")}</dt>
                <dd>
                  {neste.ledige > 0 ? tp("ledige", { ledige: neste.ledige, plasser: kurs.plasser }) : tp("fullt")}
                </dd>
              </>
            )}
            <dt>{t("holdesAv")}</dt>
            <dd>
              <a className="lenke" href={bondeside}>
                {bonde.merke}
              </a>
              {bonde.navn && bonde.navn !== bonde.merke ? `, ${bonde.navn}` : ""}
            </dd>
          </dl>

          <div className="hknapper">
            {punkt?.pamelding && <MeldPaKnapp punkt={{ ...punkt, pamelding: punkt.pamelding }} klasse="knapp" />}
            {/* Én fylt hovedhandling: med påmelding her er lenken til bondens egen påmelding det rolige alternativet. */}
            {punkt?.gjor && (
              <a
                className={punkt.pamelding ? "knapp sekundaer" : "knapp"}
                href={punkt.gjor.href}
                target="_blank"
                rel="noopener"
              >
                {punkt.gjor.tekst}
              </a>
            )}
            <Folgknapp variant="kontur" info={{ mal: { type: "bonde", handle: bonde.handle }, navn: bonde.merke }} />
            <Delknapp className="knapp sekundaer ikon">
              <Del />
              {t("del")}
            </Delknapp>
            <a className="knapp sekundaer ikon" href={kalenderfil(bonde.handle, kurs.handle)} download>
              <Kalender />
              {t("leggIKalenderen")}
            </a>
          </div>

          {kurs.tekst && <p className="ptekst">{kurs.tekst}</p>}

          <h2 className="pskjematittel">{t("datoer")}</h2>
          {ganger.length ? (
            <ul className="hdatoer">
              {ganger.map((g) => (
                <li key={g.dato}>
                  <span>
                    <b>{dag(g.dato)}</b>
                    {klokka && <span>{klokka}</span>}
                  </span>
                  {kurs.plasser && g.ledige !== null && (
                    <span className={g.ledige === 0 ? "hfullt" : "hledige"}>
                      {g.ledige > 0 ? tp("ledige", { ledige: g.ledige, plasser: kurs.plasser }) : tp("fullt")}
                    </span>
                  )}
                  {kurs.pamelding === "her" && g.ledige !== 0 && (
                    <a className="smaknapp" href={pameldingsadresse(bonde.handle, kurs.id, g.dato)}>
                      {ts("meldPa")}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="pfullt">{t("ingenDatoer")}</p>
          )}
        </article>
      </Sideramme>

      <StrukturertData
        data={{
          "@graph": [
            ...lagEventer(bonde, kurs, ganger, url),
            lagSmuler(bonde, kurs.tittel, url),
          ],
        }}
      />
    </Pameldingsramme>
  )
}
