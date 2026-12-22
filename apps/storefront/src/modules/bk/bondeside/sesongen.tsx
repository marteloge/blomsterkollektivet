import { Blomsterkort } from "@lib/bk/api"
import { Sesongrad } from "@lib/bk/bondeside-typer"
import { useFormatter, useTranslations } from "next-intl"
import { CSSProperties } from "react"

// SESONGEN. Én rad per blomst og en strek over månedene den blomstrer, i blomstens egen farge. Måneden vi er i,
// er markert. Bonden krysser av månedene i admin, så en blomst kan ha mer enn én periode.

// Periodene som sammenhengende måneder: [fra, til], 1 er januar.
const perioder = (mnd: boolean[]) => {
  const ut: [number, number][] = []
  mnd.forEach((pa, i) => {
    if (!pa) {
      return
    }
    const siste = ut[ut.length - 1]
    if (siste && siste[1] === i) {
      siste[1] = i + 1
    } else {
      ut.push([i + 1, i + 1])
    }
  })
  return ut
}

const FARGE = /^#[0-9a-f]{6}$/i

export default function Sesongen(props: {
  sted: string
  navn: string
  rader: Sesongrad[]
  blomster: Blomsterkort[]
  maned: number
}) {
  const { sted, navn, rader, blomster, maned } = props
  const t = useTranslations("bonde.sesongen")
  const format = useFormatter()
  const mnd = Array.from({ length: 12 }, (_, i) =>
    format.dateTime(new Date(Date.UTC(2026, i, 15)), { month: "short" }).replace(".", "")
  )
  const bilde = (slekt: string) => blomster.find((b) => b.slekt.handle === slekt && b.portrett)?.portrett

  return (
    <section className="bredde sesongen" id="sesongen" aria-labelledby="sesongtittel">
      <h2 id="sesongtittel" data-vis>
        {t("tittel", { sted })}
      </h2>
      <p className="under" data-vis style={{ "--i": 1 } as CSSProperties}>
        {t("under", { navn })}
      </p>
      <div className="kalender">
        <table>
          <thead>
            <tr>
              <th scope="col">
                <span className="visuelt-skjult">{t("blomst")}</span>
              </th>
              {mnd.map((m, i) => (
                <th scope="col" key={i} className={i === maned ? "na" : undefined}>
                  <span className="lang">{m}</span>
                  <span className="kort" aria-hidden="true">
                    {m.charAt(0)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rader
              .filter((r) => r.mnd.some(Boolean))
              .map((r, i) => {
                const portrett = bilde(r.slekt)
                const farge = FARGE.test(r.farge) ? r.farge : "var(--tittelfarge)"
                const pa = perioder(r.mnd)
                return (
                  <tr key={`${r.slekt}-${i}`}>
                    <th scope="row">
                      <span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {portrett && <img src={portrett} alt="" />}
                        {r.navn}
                      </span>
                    </th>
                    <td colSpan={12} className="spor">
                      <span className="visuelt-skjult">
                        {t("blomstrer", {
                          perioder: format.list(
                            pa.map(([fra, til]) => (fra === til ? mnd[fra - 1] : `${mnd[fra - 1]}–${mnd[til - 1]}`)),
                            { type: "conjunction" }
                          ),
                        })}
                      </span>
                      <div className="rad" aria-hidden="true">
                        {mnd.map((_, m) => (
                          <span key={m} className={m === maned ? "na" : undefined} />
                        ))}
                        {pa.map(([fra, til]) => (
                          <span
                            key={fra}
                            className="strek"
                            style={{ "--c": farge, "--fra": fra, "--til": til, "--i": i } as CSSProperties}
                          />
                        ))}
                      </div>
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>
      <div className="forklaring">
        <span>
          <i />
          {t("forklaring")}
        </span>
      </div>
    </section>
  )
}
