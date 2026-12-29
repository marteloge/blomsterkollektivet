import { Abonnement, FUNKSJONER, Funksjon, Niva } from "@lib/bk/niva"
import { EPOST } from "@modules/bk/felles/bunn"
import { getFormatter, getTranslations } from "next-intl/server"
import { Nivakort, Salgstabell } from "./nivaer"
import ProvPro from "./prov-pro"

// ABONNEMENTET (/admin/abonnement): nivået hun har, prøvetiden, det hun betaler nå, hva som er med, de tre
// nivåene og tabellen per salg. Innholdet er docs/prismodell.md, kortene og tabellen som i
// design/blaatrykk/for-bonder.html. Betaling for abonnement er ikke valgt, så oppgradering går gjennom oss.

// Funksjonene som finnes i dag. Resten står med «Kommer» til de er bygget.
const BYGGET: Funksjon[] = ["egne_farger", "pro_deler", "widget_uten_merke"]

// Slutten på prøven hvis hun starter den nå: 31. oktober i år, eller neste år når oktober er passert.
const sesongslutt = () => {
  const [aar, maaned] = new Date()
    .toLocaleDateString("sv-SE", { timeZone: "Europe/Oslo" })
    .split("-")
    .map(Number)
  return new Date(Date.UTC(maaned > 10 ? aar + 1 : aar, 9, 31, 12))
}

export default async function Abonnementside({ abonnement, merke }: { abonnement: Abonnement; merke: string }) {
  const [t, format] = await Promise.all([getTranslations("admin.abonnement"), getFormatter()])
  const dato = (tid: string | Date) =>
    format.dateTime(new Date(tid), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Oslo" })
  const navn = (niva: Niva) => t(`nivaer.${niva}.navn`)
  const { niva, andeler } = abonnement
  const iProve = abonnement.i_provetid && abonnement.provetid_til
  const utlopt = abonnement.valgt_niva !== niva

  return (
    <div className="abo">
      <header className="abo-topp">
        <h1>{t("tittel")}</h1>
        <p className="abo-status">
          <span className="abo-niva" data-niva={niva}>
            {navn(niva)}
          </span>
          {iProve
            ? t("status.prover", { dato: dato(abonnement.provetid_til!) })
            : niva === "gratis"
              ? t("status.gratis")
              : t("status.har", { niva: navn(niva) })}
        </p>
        {!iProve && niva !== "gratis" && abonnement.gyldig_til && (
          <p className="abo-ingress">{t("status.til", { dato: dato(abonnement.gyldig_til) })}</p>
        )}
        {iProve && <p className="abo-ingress">{t("status.etterProven")}</p>}
        {utlopt && <p className="abo-ingress">{t("status.over", { niva: navn(abonnement.valgt_niva) })}</p>}
      </header>

      {abonnement.kan_prove && (
        <section className="abo-prove" aria-labelledby="abo-prove-tittel">
          <span className="abo-promerke">Pro</span>
          <h2 id="abo-prove-tittel">{t("prove.tittel")}</h2>
          <p>{t("prove.tekst", { dato: dato(sesongslutt()) })}</p>
          <ProvPro />
        </section>
      )}

      <section className="abo-del" aria-labelledby="abo-naa-tittel">
        <h2 id="abo-naa-tittel">{t("naa.tittel")}</h2>
        <dl className="abo-naa">
          <div>
            <dt>{t("naa.dropp")}</dt>
            <dd>
              {abonnement.uten_andel
                ? t("naa.ingenAndel")
                : andeler.fast_avgift_dropp
                  ? t("naa.droppAvgift", { avgift: andeler.fast_avgift_dropp, andel: andeler.andel_dropp })
                  : t("naa.droppAndel", { andel: andeler.andel_dropp })}
            </dd>
          </div>
          <div>
            <dt>{t("naa.pamelding")}</dt>
            <dd>{t("naa.gratis")}</dd>
          </div>
          <div>
            <dt>
              {t("naa.betaling")} <span className="abo-kommer">{t("salg.kommer")}</span>
            </dt>
            <dd>{t("naa.plass", { andel: andeler.andel_plass })}</dd>
          </div>
        </dl>
        <p className="abo-liten">{t("naa.vipps")}</p>
      </section>

      <section className="abo-del" aria-labelledby="abo-med-tittel">
        <h2 id="abo-med-tittel">{t("med.tittel")}</h2>
        <ul className="abo-med">
          {(Object.keys(FUNKSJONER) as Funksjon[]).map((funksjon) => {
            const har = abonnement.tilganger[funksjon]
            return (
              <li key={funksjon} data-har={har}>
                <span>{t(`med.${funksjon}`)}</span>
                {!BYGGET.includes(funksjon) && <span className="abo-kommer">{t("med.kommer")}</span>}
                <span className="abo-lapp">
                  {har ? t("med.harDu") : t("med.iNiva", { niva: navn(FUNKSJONER[funksjon]) })}
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="abo-del" aria-labelledby="abo-nivaer-tittel">
        <h2 id="abo-nivaer-tittel">{t("nivaer.tittel")}</h2>
        <Nivakort aktiv={niva} forsteSesong={abonnement.kan_prove} />
        {niva !== "premium" && (
          <div className="abo-oppgrader">
            <h3>{t("oppgrader.tittel")}</h3>
            <p>{t("oppgrader.tekst")}</p>
            <a
              className="knapp konto-kontur"
              href={`mailto:${EPOST}?subject=${encodeURIComponent(t("oppgrader.emne", { merke }))}`}
            >
              {t("oppgrader.lenke")}
            </a>
          </div>
        )}
      </section>

      <section className="abo-del abo-salg" aria-labelledby="abo-salg-tittel">
        <h2 id="abo-salg-tittel">{t("salg.tittel")}</h2>
        <Salgstabell aktiv={niva} />
      </section>
    </div>
  )
}
