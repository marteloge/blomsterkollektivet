import { BondesideOffentlig } from "@lib/bk/api"
import { bondeadresse, droppadresse } from "@lib/bk/nettsted"
import { bondeneI, merkene } from "@modules/bk/felles/bondemerke"
import { dagerTil } from "@modules/bk/felles/format"
import { getFormatter, getTranslations } from "next-intl/server"

// DET ÅPNE DROPPET på bondens egen nettside. Kortet med sortene, fristen og «Bestill». Kassen åpner hos oss i en ny
// fane: i en ramme på et annet nettsted ville handlekurven, innloggingen og Vipps ikke virket (docs/innebygd.md).
// Er ingen åpne, står de som kommer. Er det ingen dropp, står en lenke til siden hennes.

const HODER = 6

export default async function Droppwidget({ bonde }: { bonde: BondesideOffentlig }) {
  const t = await getTranslations("bonde.dropp")
  const ti = await getTranslations("innebygd")
  const ts = await getTranslations("dropp.sluttsalg")
  const format = await getFormatter()
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })
  const apne = bonde.dropp.filter((d) => d.status === "apent")
  const kommer = bonde.dropp.filter((d) => d.status !== "apent")
  // Et dropp bonden har sammen med andre bønder, sier hvem: «Sammen med Blom i vase».
  const sammenMed = (d: (typeof bonde.dropp)[number]) => {
    const andre = bondeneI(d).filter((b) => b.handle !== bonde.handle)
    return andre.length ? t("sammenMed", { bonder: merkene(format, andre) }) : null
  }

  return (
    <section className="ib-dropp" aria-labelledby="ib-tittel">
      <h2 id="ib-tittel">{t("tittel", { merke: bonde.merke })}</h2>

      {apne.map((d) => {
        const hoder = d.hoder.filter((h) => h.portrett).slice(0, HODER)
        return (
          <article key={d.handle} className="ib-kort">
            {hoder.length > 0 && (
              <ul className="ib-hoder" aria-label={ti("sortene")}>
                {hoder.map((h, i) => (
                  <li key={i} title={h.navn}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={h.portrett!.url} alt={h.navn} loading="lazy" />
                  </li>
                ))}
              </ul>
            )}
            <p className="ib-status">
              <span className="ib-prikk" />
              {d.fase === "sluttsalg" && d.stenger_at
                ? ts("liste", { dager: dagerTil(d.stenger_at) })
                : d.frist_at
                  ? t("igjen", { dager: dagerTil(d.frist_at) })
                  : t("apent")}
            </p>
            <h3>{d.navn}</h3>
            {sammenMed(d) && <p className="ib-ingress">{sammenMed(d)}</p>}
            {d.ingress && <p className="ib-ingress">{d.ingress}</p>}
            {(d.tagger.length > 0 || d.levering.length > 0) && (
              <ul className="ib-tagger">
                {d.tagger.map((x) => (
                  <li key={`t-${x}`}>{x}</li>
                ))}
                {d.levering.map((x) => (
                  <li key={`l-${x}`}>{x}</li>
                ))}
              </ul>
            )}
            <dl className="ib-nar">
              {d.fase === "sluttsalg" && d.stenger_at ? (
                <div>
                  <dt>{ts.rich("til", { merke: (del) => del })}</dt>
                  <dd>{dato(d.stenger_at)}</dd>
                </div>
              ) : (
                d.frist_at && (
                  <div>
                    <dt>{t("bestillInnen")}</dt>
                    <dd>{dato(d.frist_at)}</dd>
                  </div>
                )
              )}
              <div>
                <dt>{t("sendes")}</dt>
                <dd>{d.sendes}</dd>
              </div>
            </dl>
            <a className="ib-knapp" href={droppadresse(d.bonde?.handle ?? bonde.handle, d.handle)} target="_blank" rel="noopener">
              {ti("bestill")}
            </a>
          </article>
        )
      })}

      {kommer.length > 0 && (
        <div className="ib-kommer">
          {apne.length > 0 && <h3>{t("kommer")}</h3>}
          <ul>
            {kommer.map((d) => (
              <li key={d.handle}>
                <b>{d.navn}</b>
                <span>
                  {sammenMed(d) && `${sammenMed(d)}. `}
                  {d.apner_at ? t("apner", { dato: dato(d.apner_at) }) : t("apnerSnart")}
                </span>
                <a className="ib-lenke" href={droppadresse(d.bonde?.handle ?? bonde.handle, d.handle)} target="_blank" rel="noopener">
                  {t("seDroppet")}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {bonde.dropp.length === 0 && (
        <p className="ib-tomt">
          {ti("ingenDropp")}{" "}
          <a className="ib-lenke" href={bondeadresse(bonde.handle)} target="_blank" rel="noopener">
            {ti("seSiden", { merke: bonde.merke })}
          </a>
        </p>
      )}
    </section>
  )
}
