import { ANDELER, Niva, NIVAER } from "@lib/bk/niva"
import { getTranslations } from "next-intl/server"

// NIVÅENE og prisen per salg, som i prisdelen av design/blaatrykk/for-bonder.html. Brukes på /admin/abonnement,
// der nivået hun har er merket, og på /for-bonder, der ingen nivå er valgt. Stilen står i styles/abonnement.css.
// Tallene kommer fra ANDELER (lib/bk/niva.ts) og årsprisen fra tekstene (admin.abonnement.nivaer.<niva>.pris).

const PUNKTER: Record<Niva, string[]> = {
  gratis: ["1", "2", "3", "4"],
  pro: ["1", "2", "3", "4", "5"],
  premium: ["1", "2", "3", "4"],
}

// Eksempelet under tabellen: et kurs til 650 kr med åtte plasser.
const KURS = 650 * 8

type Props = {
  // Nivået hun har. Uten det er ingen kort eller kolonne merket.
  aktiv?: Niva
  // Pro får merket «Første sesong gratis» når hun kan prøve, eller på /for-bonder.
  forsteSesong: boolean
}

export async function Nivakort({ aktiv, forsteSesong }: Props) {
  const t = await getTranslations("admin.abonnement.nivaer")
  return (
    <div className="abo-kort">
      {NIVAER.map((kort) => (
        <article key={kort} className="abo-pris" data-niva={kort} aria-current={kort === aktiv || undefined}>
          {kort === aktiv ? (
            <p className="abo-merke">{t("duHar")}</p>
          ) : (
            kort === "pro" && forsteSesong && <p className="abo-merke">{t("forsteSesong")}</p>
          )}
          <h3>{t(`${kort}.navn`)}</h3>
          <p className="abo-belop">
            {t(`${kort}.pris`)}
            <span> {t("iAaret")}</span>
          </p>
          <ul>
            {PUNKTER[kort].map((punkt) => (
              <li key={punkt}>{t(`${kort}.punkter.${punkt}`)}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}

export async function Salgstabell({ aktiv }: { aktiv?: Niva }) {
  const t = await getTranslations("admin.abonnement")
  const celle = (kolonne: Niva, innhold: string) => (
    <td key={kolonne} data-din={kolonne === aktiv || undefined}>
      {innhold}
    </td>
  )
  return (
    <>
      <div className="abo-tabell">
        <table>
          <thead>
            <tr>
              <td />
              {NIVAER.map((kolonne) => (
                <th key={kolonne} scope="col" data-din={kolonne === aktiv || undefined}>
                  {t(`nivaer.${kolonne}.navn`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{t("salg.dropp")}</th>
              {NIVAER.map((kolonne) => {
                const { andel_dropp: andel, fast_avgift_dropp: avgift } = ANDELER[kolonne]
                return celle(kolonne, avgift ? t("salg.droppGratis", { avgift, andel }) : t("salg.prosent", { andel }))
              })}
            </tr>
            <tr>
              <th scope="row">{t("salg.pamelding")}</th>
              {NIVAER.map((kolonne) => celle(kolonne, t("salg.null")))}
            </tr>
            <tr>
              <th scope="row">
                {t("salg.betaling")} <span className="abo-kommer">{t("salg.kommer")}</span>
              </th>
              {NIVAER.map((kolonne) => celle(kolonne, t("salg.perPlass", { andel: ANDELER[kolonne].andel_plass })))}
            </tr>
            <tr>
              <th scope="row">{t("salg.utenom")}</th>
              {NIVAER.map((kolonne) => celle(kolonne, t("salg.null")))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="abo-liten">
        {t("salg.eksempel", {
          gratis: (KURS * ANDELER.gratis.andel_plass) / 100,
          pro: (KURS * ANDELER.pro.andel_plass) / 100,
          premium: (KURS * ANDELER.premium.andel_plass) / 100,
        })}
      </p>
    </>
  )
}
