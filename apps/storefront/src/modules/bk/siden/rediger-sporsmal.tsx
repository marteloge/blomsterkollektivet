"use client"

import { Sporsmal } from "@lib/bk/bondeside-typer"
import { useTranslations } from "next-intl"
import { Felt, useVerktoy } from "./felter"
import { Ikon } from "./ikoner"
import { flyttI } from "./dra"

// SPØRSMÅL OG SVAR: noen svar lages av siden (fra droppene, besøkstidene og profilen). Hun kan legge til sine egne,
// flytte dem og slette dem.

type Props = { verdi: Sporsmal; sett: (verdi: Sporsmal) => void; merke: string }

const AUTO = ["sender", "dropp", "besok", "selger"] as const

export default function RedigerSporsmal({ verdi, sett, merke }: Props) {
  const t = useTranslations("admin.siden.sporsmal")
  const { spor } = useVerktoy()
  const egne = verdi.egne
  const endre = (i: number, endring: Partial<Sporsmal["egne"][number]>) =>
    sett({ egne: egne.map((q, j) => (j === i ? { ...q, ...endring } : q)) })

  const flytt = (i: number, til: number) => {
    sett({ egne: flyttI(egne, i, til) })
    // Knappen følger spørsmålet, eller den andre knappen når den ble stengt.
    requestAnimationFrame(() => {
      const retning = til < i ? "opp" : "ned"
      const knapp = document.querySelector<HTMLButtonElement>(`[data-sp="${retning}-${til}"]`)
      ;(knapp && !knapp.disabled ? knapp : document.querySelector<HTMLButtonElement>(`[data-sp="${retning === "opp" ? "ned" : "opp"}-${til}"]`))?.focus()
    })
  }

  return (
    <>
      <div className="gruppe">
        <h3>{t("auto")}</h3>
        <p className="hjelp">{t("autoHjelp")}</p>
        {AUTO.map((a) => (
          <div className="sporsmalrad auto" key={a}>
            <b>{t(`autosporsmal.${a}.sp`, { merke })}</b>
            <span className="kilde">{t(`autosporsmal.${a}.kilde`)}</span>
          </div>
        ))}
      </div>
      <div className="gruppe">
        <h3>{t("egne")}</h3>
        {egne.map((q, i) => (
          <div className="kort sted" key={q.id}>
            <Felt etikett={t("sp")} verdi={q.sp} sett={(sp) => endre(i, { sp })} maks={100} id={`siden-sp-${q.id}`} />
            <Felt etikett={t("svar")} verdi={q.svar} sett={(svar) => endre(i, { svar })} rader={3} maks={400} />
            <div className="sporsmalrad bar">
              <div className="knapperad">
                <button
                  type="button"
                  className="ikonknapp"
                  data-sp={`opp-${i}`}
                  aria-label={t("opp")}
                  disabled={i === 0}
                  onClick={() => flytt(i, i - 1)}
                >
                  <Ikon.opp />
                </button>
                <button
                  type="button"
                  className="ikonknapp"
                  data-sp={`ned-${i}`}
                  aria-label={t("ned")}
                  disabled={i === egne.length - 1}
                  onClick={() => flytt(i, i + 1)}
                >
                  <Ikon.ned />
                </button>
                <button
                  type="button"
                  className="ikonknapp"
                  aria-label={t("slett")}
                  onClick={async () => {
                    if (await spor(t("slettTittel"), t("slettTekst"), t("slettJa"))) {
                      sett({ egne: egne.filter((_, j) => j !== i) })
                    }
                  }}
                >
                  <Ikon.soppel />
                </button>
              </div>
            </div>
          </div>
        ))}
        <p>
          <button
            type="button"
            className="knapp kontur liten"
            onClick={() => {
              const id = `q${Date.now().toString(36)}`
              sett({ egne: [...egne, { id, sp: "", svar: "" }] })
              requestAnimationFrame(() => document.getElementById(`siden-sp-${id}`)?.focus())
            }}
          >
            {t("leggTil")}
          </button>
        </p>
      </div>
    </>
  )
}
