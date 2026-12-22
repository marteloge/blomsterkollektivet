"use client"

import type { Blomsterkort } from "@lib/bk/api"
import { Sesongrad } from "@lib/bk/bondeside-typer"
import { useFormatter, useTranslations } from "next-intl"
import { CSSProperties } from "react"
import { Merknad } from "./felter"
import { Ikon } from "./ikoner"

// SESONGEN: når blomstene står i hagen hennes, én rad per slekt med tolv måneder. Slektene hun kan legge til, er
// slektene til sortene under «Det som vokser her».

type Props = { verdi: Sesongrad[]; sett: (verdi: Sesongrad[]) => void; blomstene: Blomsterkort[] }

const MANEDER = Array.from({ length: 12 }, (_, i) => i)
// Fargen en ny rad starter med. Hun kan bytte den.
const STANDARDFARGE = "#a64b7b"

export default function RedigerSesongen({ verdi, sett, blomstene }: Props) {
  const t = useTranslations("admin.siden.sesongen")
  const format = useFormatter()
  const mnd = (i: number, month: "short" | "long") => format.dateTime(new Date(2026, i, 15), { month }).replace(".", "")
  const endre = (i: number, endring: Partial<Sesongrad>) => sett(verdi.map((r, j) => (j === i ? { ...r, ...endring } : r)))
  const slekter = [...new Map(blomstene.map((b) => [b.slekt.handle, b.slekt])).values()].filter(
    (s) => !verdi.some((r) => r.slekt === s.handle)
  )

  return (
    <>
      <Merknad>{t("merknad")}</Merknad>
      {verdi.map((rad, i) => (
        <div className="sesongrad" style={{ "--c": rad.farge } as CSSProperties} key={rad.slekt}>
          <div className="navn">
            <input
              type="color"
              value={rad.farge}
              aria-label={t("farge", { navn: rad.navn })}
              onChange={(e) => endre(i, { farge: e.target.value })}
            />
            {rad.navn}
            <small>{t("maneder", { antall: rad.mnd.filter(Boolean).length })}</small>
            <button
              type="button"
              className="ikonknapp"
              aria-label={t("fjern", { navn: rad.navn })}
              onClick={() => sett(verdi.filter((_, j) => j !== i))}
            >
              <Ikon.soppel />
            </button>
          </div>
          <div className="maneder" role="group" aria-label={t("manederFor", { navn: rad.navn })}>
            {MANEDER.map((m) => (
              <button
                type="button"
                key={m}
                aria-pressed={!!rad.mnd[m]}
                aria-label={mnd(m, "long")}
                onClick={() => endre(i, { mnd: MANEDER.map((n) => (n === m ? !rad.mnd[n] : !!rad.mnd[n])) })}
              >
                {mnd(m, "short").slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
      ))}
      {verdi.length ? null : <p className="hjelp">{t("ingen")}</p>}
      <div className="gruppe">
        <h3>{t("leggTil")}</h3>
        {slekter.length ? (
          <div className="brikker">
            {slekter.map((s) => (
              <button
                type="button"
                className="brikke"
                key={s.handle}
                onClick={() =>
                  sett([...verdi, { slekt: s.handle, navn: s.navn, farge: STANDARDFARGE, mnd: MANEDER.map(() => false) }])
                }
              >
                + {s.navn}
              </button>
            ))}
          </div>
        ) : (
          <p className="hjelp">{t("ingenSlekter")}</p>
        )}
      </div>
    </>
  )
}
