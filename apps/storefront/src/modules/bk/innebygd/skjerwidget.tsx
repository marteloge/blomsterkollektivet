import { BondesideOffentlig } from "@lib/bk/api"
import { bondeadresse } from "@lib/bk/nettsted"
import { lagAgenda } from "@modules/bk/bondeside/agenda"
import { iOslo } from "@modules/bk/bondeside/tid"
import { getTranslations } from "next-intl/server"
import { hendelseside } from "@modules/bk/hendelse/adresser"
import { kalenderadresse, pameldingsadresse } from "./adresser"

// DET SOM SKJER på bondens egen nettside: kurs, åpen hage, marked og droppene, med «Legg i kalenderen».
// Listen er den samme som på siden hennes (agenda.ts). Påmeldingen og droppet åpner hos oss i en ny fane.

const VIS = 6

export default async function Skjerwidget({ bonde }: { bonde: BondesideOffentlig }) {
  const t = await getTranslations("bonde.skjer")
  const ti = await getTranslations("innebygd")
  const na = iOslo()
  const agenda = await lagAgenda(bonde.hendelser, bonde.dropp, {
    stedsnavn: bonde.side.topp.sted || bonde.sted,
    merke: bonde.merke,
    na,
  })
  const pamelding = new Set(bonde.hendelser.filter((h) => h.pamelding === "her").map((h) => h.id))
  // Kurset og selvplukken har egne sider. Tittelen lenker dit.
  const sider = new Map(bonde.hendelser.map((h) => [h.id, hendelseside(bonde.handle, h)]))
  const vises = agenda.slice(0, VIS)

  return (
    <section className="ib-skjer" aria-labelledby="ib-tittel">
      <div className="ib-hode">
        <h2 id="ib-tittel">{t("tittel")}</h2>
        <a className="ib-lenke" href={kalenderadresse(bonde.handle)} target="_blank" rel="noopener">
          {ti("leggIKalenderen")}
        </a>
      </div>
      {vises.length === 0 ? (
        <p className="ib-tomt">{t("ingenting")}</p>
      ) : (
        <ol className="ib-liste">
          {vises.map((p) => {
            const gjor = pamelding.has(p.id)
              ? { tekst: t("meldPa"), href: pameldingsadresse(bonde.handle, p.id, p.dato) }
              : p.gjor
            const side = sider.get(p.id)
            return (
              <li key={p.id}>
                <p className="ib-dato">
                  <b>{p.dag}</b>
                  <span>{p.kortdag}</span>
                </p>
                <div className="ib-hva">
                  <span className={`ib-type m-${p.gruppe}`}>{p.merke}</span>
                  <h3>
                    {side ? (
                      <a href={side} target="_blank" rel="noopener">
                        {p.tittel}
                      </a>
                    ) : (
                      p.tittel
                    )}
                  </h3>
                  <p>
                    {p.maned} · {p.meta}
                  </p>
                </div>
                {gjor && (
                  <a className="ib-liten" href={gjor.href} target="_blank" rel="noopener">
                    {gjor.tekst}
                  </a>
                )}
              </li>
            )
          })}
        </ol>
      )}
      {agenda.length > VIS && (
        <p className="ib-mer">
          <a className="ib-lenke" href={`${bondeadresse(bonde.handle)}#skjer`} target="_blank" rel="noopener">
            {ti("seAlt", { antall: agenda.length, merke: bonde.merke })}
          </a>
        </p>
      )}
    </section>
  )
}
