"use client"

import { bestill } from "@lib/bk/kasse"
import type { ValgtBetaling } from "@lib/bk/betaling/typer"
import { kr } from "@modules/bk/felles/format"
import { useTranslations } from "next-intl"
import { FormEvent, ReactNode, useRef, useState, useTransition } from "react"

// Siste trinn: betalingsmåten, punktene kunden sier ja til, avkryssingen og knappen.
// Uten en betalingsmåte som kan brukes, er knappen sperret, og det står hvorfor. Knappen sender bare én gang mens
// bestillingen legges inn. Trykker hun likevel to ganger (to faner), gir Medusa tilbake den samme ordren.
export default function Betaling(props: {
  dropp: string
  mate: ValgtBetaling | null
  total: number
  kanBestilles: boolean
  vilkar: ReactNode
}) {
  const t = useTranslations("kasse.betaling")
  const tv = useTranslations("kasse.vilkar")
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  const sendt = useRef(false)
  const kan = !!props.mate && props.kanBestilles

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sendt.current || !kan) {
      return
    }
    sendt.current = true
    const skjema = new FormData(e.currentTarget)
    start(async () => {
      // Går det bra, sendes kunden til kvitteringen, og det kommer ikke noe svar hit.
      const svar = await bestill(props.dropp, skjema)
      sendt.current = false
      settFeil(svar?.feil ?? null)
    })
  }

  return (
    <form onSubmit={send}>
      {props.mate ? (
        <div className={`kasse-valg${props.mate.test ? " test" : ""}`}>
          {props.mate.test && <span className="kasse-merke">{t(`${props.mate.tekst}.merke`)}</span>}
          <span>
            <b>{t(`${props.mate.tekst}.navn`)}</b>
            {t(`${props.mate.tekst}.om`)}
          </span>
        </div>
      ) : (
        <div className="kasse-ingen" role="note">
          <b>{t("ingenTittel")}</b>
          {t("ingenTekst")}
        </div>
      )}
      {props.vilkar}
      <label className="kasse-godta">
        <input type="checkbox" name="vilkar" value="ja" required disabled={!kan} />
        <span>{tv("godta")}</span>
      </label>
      {feil && (
        <p className="kasse-feil" role="alert">
          {feil}
        </p>
      )}
      <div className="kasse-betal">
        <button className="knapp" disabled={!kan || venter} aria-busy={venter}>
          {venter
            ? t("bestiller")
            : !kan
              ? t("knappUten")
              : props.mate?.test
                ? t("knappTest", { sum: kr(props.total) })
                : t("knapp", { sum: kr(props.total) })}
        </button>
        {kan && <p>{t("enGang")}</p>}
      </div>
    </form>
  )
}
