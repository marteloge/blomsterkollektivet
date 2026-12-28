"use client"

import { bestill } from "@lib/bk/kasse"
import { kort } from "@lib/bk/betaling/kort"
import type { ValgtBetaling } from "@lib/bk/betaling/typer"
import type { Kasse } from "@lib/bk/kasse-typer"
import { kr } from "@modules/bk/felles/format"
import { useTranslations } from "next-intl"
import { FormEvent, ReactNode, useRef, useState, useTransition } from "react"
import Kortbetaling from "./kortbetaling"

// Betalingstrinnet: kortfeltet når bonden tar imot kort (kortbetaling.tsx), ellers Medusas testbetaling for lokal
// prøving. Kan bonden ikke ta imot betaling ennå, står det her, og brettet blir liggende.
// Under: punktene kunden sier ja til, avkryssingen og knappen. Knappen sender bare én gang mens bestillingen legges
// inn. Trykker hun likevel to ganger (to faner), gir Medusa tilbake den samme ordren.
export default function Betaling(props: {
  dropp: string
  kassesti: string
  // Droppet, der kunden endrer brettet.
  droppsti: string
  kasse: Kasse
  mate: ValgtBetaling | null
  sprak: string
  // Teksten under knappen: når gratis avbestilling slutter, eller at sluttsalget er bindende.
  under: string | null
  vilkar: ReactNode
  retur: string | null
}) {
  const t = useTranslations("kasse.betaling")
  const { kasse } = props
  const merke = kasse.selger?.merke ?? ""

  if (!kasse.kan_ta_betalt) {
    return (
      <div className="kasse-melding info" role="note">
        <b>{t("feil.ikkeKlarTittel", { merke })}</b>
        <p>{t("feil.ikkeKlar")}</p>
      </div>
    )
  }
  if (props.mate?.id === kort.id && kasse.kort && kasse.kunde.adresse) {
    const a = kasse.kunde.adresse
    return (
      <Kortbetaling
        dropp={props.dropp}
        kassesti={props.kassesti}
        droppsti={props.droppsti}
        kort={kasse.kort}
        total={kasse.sum.total}
        merke={merke}
        sendes={kasse.dropp.sendes}
        henting={!!(kasse.henting || kasse.tillegg?.henting)}
        sprak={props.sprak}
        kunde={
          // Ved henting er adressen på brettet hentestedets. Den sendes ikke til Stripe som kundens kortadresse.
          kasse.henting || kasse.tillegg?.henting
            ? { navn: `${a.fornavn} ${a.etternavn}`.trim(), adresse: null, postnummer: null, poststed: null }
            : { navn: `${a.fornavn} ${a.etternavn}`.trim(), adresse: a.adresse, postnummer: a.postnummer, poststed: a.poststed }
        }
        kanBestilles={kasse.dropp.kan_bestilles}
        under={props.under}
        vilkar={props.vilkar}
        retur={props.retur}
      />
    )
  }
  return <Testbetaling {...props} />
}

// Medusas testbetaling (pp_system_default), bare lokalt med BETALING_MANUELL=1. Ingen penger trekkes.
function Testbetaling(props: Parameters<typeof Betaling>[0]) {
  const t = useTranslations("kasse.betaling")
  const tv = useTranslations("kasse.vilkar")
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  const sendt = useRef(false)
  const kan = !!props.mate && props.kasse.dropp.kan_bestilles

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
        props.mate.test && (
          <div className="kasse-testband" role="note">
            <b>{t("testTittel")}</b>
            <span>{t(`${props.mate.tekst}.om`)}</span>
          </div>
        )
      ) : (
        <div className="kasse-melding info" role="note">
          <b>{t("ingenTittel")}</b>
          <p>{t("ingenTekst")}</p>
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
            : !props.kasse.dropp.kan_bestilles
              ? t("stengtKnapp")
              : !kan
                ? t("knappUten")
                : t("knapp", { sum: kr(props.kasse.sum.total) })}
        </button>
        {kan && props.under && <p>{props.under}</p>}
      </div>
    </form>
  )
}
