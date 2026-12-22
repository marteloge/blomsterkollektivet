"use client"

import { Niva } from "@lib/bk/niva"
import { useFormatter, useTranslations } from "next-intl"
import { useId, useState } from "react"

// REGNEEKSEMPELET på /priser: leseren drar i salget og antall dropp og ser hva hvert nivå koster i året.
// Bare dropp er regnet med (kurs med påmelding koster ingenting). Satsene kommer fra siden (ANDELER i lib/bk/niva.ts og
// årsprisen i tekstene), så de står ett sted.
export type Regnenivaa = { niva: Niva; navn: string; aarspris: number; andel: number; avgift: number }

// Det bonden betaler i året: årsprisen, den faste avgiften per dropp og andelen av salget.
const kostnad = (n: Regnenivaa, salg: number, antall: number) =>
  n.aarspris + n.avgift * antall + (salg * n.andel) / 100

export default function Regneeksempel({ nivaer }: { nivaer: Regnenivaa[] }) {
  const t = useTranslations("priser.regn")
  const format = useFormatter()
  const id = useId()
  const [salg, settSalg] = useState(40000)
  const [antall, settAntall] = useState(2)
  const kr = (belop: number) => format.number(Math.round(belop))
  const summer = nivaer.map((n) => kostnad(n, salg, antall))
  const minst = Math.min(...summer)

  return (
    <div className="regn">
      <div className="regn-valg">
        <label htmlFor={`${id}-salg`}>
          <span>{t("salg")}</span>
          <output htmlFor={`${id}-salg`}>{t("kr", { belop: kr(salg) })}</output>
        </label>
        <input
          id={`${id}-salg`}
          type="range"
          min={5000}
          max={200000}
          step={5000}
          value={salg}
          onChange={(e) => settSalg(Number(e.target.value))}
        />
        <label htmlFor={`${id}-antall`}>
          <span>{t("antall")}</span>
          <output htmlFor={`${id}-antall`}>{antall}</output>
        </label>
        <input
          id={`${id}-antall`}
          type="range"
          min={1}
          max={6}
          step={1}
          value={antall}
          onChange={(e) => settAntall(Number(e.target.value))}
        />
      </div>
      <div className="regn-svar" aria-live="polite">
        <p>{t("svar", { belop: kr(salg), antall })}</p>
        <ul>
          {nivaer.map((n, i) => {
            const deler = [
              ...(n.aarspris ? [t("aar", { belop: kr(n.aarspris) })] : []),
              ...(n.avgift ? [t("avgift", { avgift: kr(n.avgift), antall })] : []),
              t("andel", { andel: n.andel, belop: kr(salg) }),
            ]
            const billigst = summer[i] === minst
            return (
              <li key={n.niva} data-niva={n.niva} data-billigst={billigst || undefined}>
                <b>{n.navn}</b>
                <span className="regn-sum">{t("kr", { belop: kr(summer[i]) })}</span>
                <span className="regn-utregning">{deler.join(" + ")}</span>
                {billigst && <span className="regn-merke">{t("billigst")}</span>}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
