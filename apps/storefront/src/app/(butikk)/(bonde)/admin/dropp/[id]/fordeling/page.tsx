import { hentBonder } from "@lib/bk/api"
import { hentFordeling, hentFordelingsrapport } from "@lib/bk/fordeling"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { kr } from "@modules/bk/felles/format"
import Fordelingsskjema from "@modules/bk/fordeling/fordelingsskjema"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound } from "next/navigation"
import "styles/ordre.css"
import "styles/fordeling.css"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTranslations("fordeling.meta")
  return { title: t("tittel", { dropp: (await params).id }) }
}

const prosent = (andel: number) => `${andel.toLocaleString("nb-NO", { maximumFractionDigits: 2 })} %`

// FORDELINGEN AV SALGET I ET DROPP mellom hovedbonden og medbøndene. Hver sort har én eier, eller er felles.
// Hovedbonden velger medbøndene, gir dem en prosent av de felles sortene, og merker sortene som er felles. Under står
// rapporten: salget per sort delt etter eier og prosent, og summen per bonde. En medbonde ser bare rapporten. Medusa
// sjekker hvem som får se hva (apps/backend/src/workflows/dropp/fordeling.ts).
export default async function Fordelingsside({ params }: Props) {
  const { id: handle } = await params
  await krevBonde(`/admin/dropp/${handle}/fordeling`)
  const [rapport, t, tb] = await Promise.all([
    hentFordelingsrapport(handle),
    getTranslations("fordeling"),
    getTranslations("ordre.bonde"),
  ])
  if (!rapport) {
    notFound()
  }
  const hovedbonde = rapport.rolle === "hovedbonde"
  const [fordeling, bonder] = hovedbonde ? await Promise.all([hentFordeling(handle), hentBonder()]) : [null, []]
  const hoved = rapport.bonder[0]
  const merkeFor = new Map(rapport.bonder.map((b) => [b.handle, b.merke]))

  return (
    <div className="ordre-side fordeling-side">
      <Link className="bonde-tilbake lenke" href="/admin/dropp">
        {t("tilbake")}
      </Link>
      <header className="ordre-topp">
        <div>
          <h1>
            {t("tittel")}: {rapport.dropp.navn}
          </h1>
          <p className="konto-ingress">
            {hovedbonde
              ? t("ingressHovedbonde")
              : t("ingressMedbonde", { dropp: rapport.dropp.navn, merke: hoved?.merke ?? "" })}
          </p>
        </div>
        {hovedbonde && (
          <div className="ordre-knapper">
            <Link className="knapp konto-kontur bonde-liten" href={`/admin/dropp/${handle}/ordre`}>
              {tb("bestillinger")}
            </Link>
          </div>
        )}
      </header>

      {fordeling && (
        <Fordelingsskjema start={fordeling} bonder={bonder.map((b) => ({ handle: b.handle, merke: b.merke }))} />
      )}

      <section className="ordre-plukk fordeling-tabell" aria-labelledby="rapport">
        <h2 id="rapport">{t("rapport.tittel")}</h2>
        <p className="ordre-under">
          {t("rapport.under", { ordre: rapport.ordre })}{" "}
          {rapport.refundert > 0 && t("rapport.refundert", { antall: rapport.refundert })}
        </p>
        <div className="fordeling-rull">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("rapport.sort")}</th>
                <th scope="col">{t("rapport.iDroppet")}</th>
                <th scope="col">{t("rapport.solgt")}</th>
                <th scope="col">{t("rapport.omsetning")}</th>
                {rapport.bonder.map((b) => (
                  <th scope="col" key={b.handle}>
                    {b.merke}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rapport.sorter.map((sort) => (
                <tr key={sort.vare_id}>
                  <th scope="row">
                    {sort.navn}
                    {/* Samme sort kan stå to ganger, én per bonde. Eieren skiller dem. */}
                    {(sort.eier || sort.felles) && (
                      <small className="fordeling-del">
                        {sort.eier ? (merkeFor.get(sort.eier) ?? sort.eier) : t("rapport.felles")}
                      </small>
                    )}
                  </th>
                  <td>{sort.lager}</td>
                  <td>{sort.solgt}</td>
                  <td>{kr(sort.omsetning)}</td>
                  {sort.bonder.map((del) => (
                    <td key={del.handle}>
                      <b>{kr(del.belop)}</b>
                      <small className="fordeling-del">{prosent(del.andel)}</small>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">{t("rapport.sum")}</th>
                <td />
                <td>{rapport.sorter.reduce((sum, s) => sum + s.solgt, 0)}</td>
                <td>{kr(rapport.omsetning)}</td>
                {rapport.totalt.map((b) => (
                  <td key={b.handle}>{kr(b.belop)}</td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="ordre-plukk fordeling-tabell" aria-labelledby="per-bonde">
        <h2 id="per-bonde">{t("rapport.perBonde")}</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">{t("rapport.bonde")}</th>
              <th scope="col">{t("rapport.belop")}</th>
              {rapport.plattform_prosent != null && (
                <th scope="col">{t("rapport.plattform", { prosent: rapport.plattform_prosent })}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {rapport.totalt.map((b) => (
              <tr key={b.handle}>
                <th scope="row">
                  {b.merke}
                  {b.handle === hoved?.handle && <small className="fordeling-del">{t("rapport.hovedbonde")}</small>}
                </th>
                <td>{kr(b.belop)}</td>
                {rapport.plattform_prosent != null && <td>{b.plattform == null ? "" : kr(b.plattform)}</td>}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">{t("rapport.sum")}</th>
              <td>{kr(rapport.omsetning)}</td>
              {rapport.plattform_prosent != null && <td>{rapport.plattform == null ? "" : kr(rapport.plattform)}</td>}
            </tr>
          </tfoot>
        </table>
        <p className="ordre-under fordeling-hjelp">{t("rapport.frakt", { belop: kr(rapport.frakt) })}</p>
        {rapport.delvis_refundert > 0 && (
          <p className="ordre-under fordeling-hjelp">
            <b>{t("rapport.delvisRefundert", { belop: kr(rapport.delvis_refundert) })}</b>
          </p>
        )}
        {rapport.ufordelt > 0 && (
          <p className="konto-feil" role="alert">
            {t("rapport.ufordelt", { belop: kr(rapport.ufordelt) })}
          </p>
        )}
        <p className="ordre-under fordeling-hjelp">{t("rapport.gebyr")}</p>
      </section>
    </div>
  )
}
