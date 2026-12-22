"use client"

import type { Agendapunkt } from "@modules/bk/bondeside/agenda"
import { useTranslations } from "next-intl"
import { useRef } from "react"
import Pameldingsskjema from "./skjema"

// «MELD DEG PÅ» under «Det som skjer». Lenken går til påmeldingssiden, så den virker uten JavaScript og kan åpnes i
// en ny fane. Med JavaScript åpner den skjemaet i en dialog på bondens side. Er alle dagene fulle, står det «Fullt».

type Props = {
  punkt: Pick<Agendapunkt, "id" | "tittel" | "nar"> & { pamelding: NonNullable<Agendapunkt["pamelding"]> }
  klasse: string
}

export default function MeldPaKnapp({ punkt, klasse }: Props) {
  const t = useTranslations("pamelding")
  const boks = useRef<HTMLDialogElement>(null)
  const { pamelding } = punkt
  const tittelId = `pameld-${punkt.id}`

  // Dialogen står alltid, så takken blir stående når hennes påmelding var den som gjorde det fullt (siden lastes
  // på nytt etter påmeldingen).
  return (
    <>
      {pamelding.ganger.every((g) => g.ledige === 0) ? (
        <span className={`${klasse} pfulltmerke`}>{t("skjer.fullt")}</span>
      ) : (
        <a
          className={klasse}
          href={pamelding.href}
          aria-haspopup="dialog"
          onClick={(e) => {
            // Ctrl- og cmd-klikk åpner siden i en ny fane, som en vanlig lenke.
            if (e.metaKey || e.ctrlKey || e.shiftKey) {
              return
            }
            e.preventDefault()
            boks.current?.showModal()
          }}
        >
          {t("skjer.meldPa")}
        </a>
      )}
      <dialog
        className="pameldingsboks"
        ref={boks}
        aria-labelledby={tittelId}
        onClick={(e) => e.target === e.currentTarget && boks.current?.close()}
      >
        <div className="inni">
          <header>
            <div>
              <p className="pover">{t("skjema.tittel")}</p>
              <h2 id={tittelId}>{punkt.tittel}</h2>
              <p className="pnar">{[punkt.nar, pamelding.pris].filter(Boolean).join(" · ")}</p>
            </div>
            <button type="button" className="lukk" aria-label={t("skjema.lukk")} onClick={() => boks.current?.close()}>
              ×
            </button>
          </header>
          <Pameldingsskjema
            id={tittelId}
            handle={pamelding.handle}
            hendelseId={pamelding.hendelseId}
            merke={pamelding.merke}
            pris={pamelding.pris}
            ganger={pamelding.ganger}
          />
        </div>
      </dialog>
    </>
  )
}
