import { Bondeside } from "@lib/bk/typer"
import { FolgDel } from "@modules/bk/folg/folgknapp"
import { useTranslations } from "next-intl"
import { Delknapp } from "./sideramme"

// FØLG OG DEL, og hvem som selger. Følg er det samme som knappen i toppen, med de tre valgene på (folgknapp.tsx).
// Ved siden av står delingen: lenken, QR-koden og Del-knappen.
// Selgeren står lite og nederst: kunden handler av bonden, ikke av Blomsterkollektivet.

export default function Folg(props: { bonde: Bondeside; visning: string; qr: string; qrfil: string }) {
  const { bonde, visning, qr, qrfil } = props
  const t = useTranslations("bonde.folg")
  const ts = useTranslations("bonde.selger")
  const tf = useTranslations("folg.bonde")
  const selger = [
    bonde.firmanavn && { nokkel: ts("foretak"), verdi: bonde.firmanavn },
    bonde.orgnr && { nokkel: ts("orgnr"), verdi: bonde.orgnr.replace(/(\d{3})(?=\d)/g, "$1 ") },
    bonde.poststed && { nokkel: ts("sted"), verdi: bonde.poststed },
    bonde.epost && {
      nokkel: ts("epost"),
      verdi: (
        <a className="lenke" href={`mailto:${bonde.epost}`}>
          {bonde.epost}
        </a>
      ),
    },
  ].filter((x) => !!x)

  return (
    <section className="bredde" id="folg" aria-labelledby="deltittel-side">
      <div className="folg" data-vis>
        <FolgDel
          info={{ mal: { type: "bonde", handle: bonde.handle }, navn: bonde.merke }}
          tekst={tf("tekst", { navn: bonde.merke })}
        />
        <div className="del">
          <div className="qr">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={t("qr", { merke: bonde.merke })} />
          </div>
          <div>
            <h2 id="deltittel-side">{t("tittel")}</h2>
            <p>{t("tekst")}</p>
            <div className="lenkefelt">
              <code>{visning}</code>
            </div>
            <div className="delknapper">
              <Delknapp className="smaknapp">{t("delEllerKopier")}</Delknapp>
              <a className="smaknapp" href={qr} download={qrfil}>
                {t("lastNedQr")}
              </a>
            </div>
          </div>
        </div>
      </div>

      {selger.length > 0 && (
        <section className="selger" aria-labelledby="selgertittel">
          <h2 id="selgertittel">{ts("tittel")}</h2>
          <dl>
            {selger.map((s) => (
              <div key={s.nokkel}>
                <dt>{s.nokkel}</dt>
                <dd>{s.verdi}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </section>
  )
}
