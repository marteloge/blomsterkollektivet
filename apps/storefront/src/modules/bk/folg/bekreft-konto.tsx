"use client"

import type { Kontobekreftelse } from "@lib/bk/folging"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { ReactNode, useState, useTransition } from "react"
import { useBeskjed } from "./beskjed"
import { sendKoblingIgjen } from "./handlinger"

// /konto/varsler FØR ADRESSEN ER BEVIST. Medusa sjekker ikke adressen når en konto lages, så kontoen ser ikke varslene
// til adressen før hun har trykket på lenken «Koble varslene til kontoen din» (eller logget inn med Google). Siden
// sier at e-posten er sendt, med «Send på nytt» (høyst tre i timen). Ingen data fra abonnenten vises.
export default function BekreftKonto({ start, nav }: { start: Kontobekreftelse; nav: ReactNode }) {
  const t = useTranslations("folg.innstillinger")
  const format = useFormatter()
  const [bekreftelse, settBekreftelse] = useState(start)
  const [venter, startOverforing] = useTransition()
  const { si, beskjed } = useBeskjed()

  const send = () =>
    startOverforing(async () => {
      const svar = await sendKoblingIgjen()
      if ("feil" in svar) {
        si(svar.feil)
        return
      }
      settBekreftelse(svar.bekreftelse)
      si(t("bekreftSendt"))
    })

  return (
    <div className="vs">
      <div className="vs-konto">
        {nav}
        <div className="innhold">
          <div className="sidetopp">
            <div>
              <ol className="smuler" aria-label={t("smuler")}>
                <li>
                  <Link href="/konto">{t("minSide")}</Link>
                </li>
                <li aria-current="page">{t("tittel")}</li>
              </ol>
              <h1>{t("tittel")}</h1>
              <p className="sidelinje">{t("bekreftTittel")}</p>
            </div>
          </div>
          <section className="kort bekreftkort" aria-live="polite">
            <p>{t.rich("bekreftLinje", { epost: bekreftelse.epost, b: (x) => <b>{x}</b> })}</p>
            {bekreftelse.sendt_at && (
              <p className="sidelinje">
                {t("bekreftSendtKl", {
                  tid: format.dateTime(new Date(bekreftelse.sendt_at), { dateStyle: "medium", timeStyle: "short" }),
                })}
              </p>
            )}
            <button type="button" className="knapp kontur" disabled={venter} onClick={send}>
              {t("bekreftPaNytt")}
            </button>
          </section>
        </div>
      </div>
      {beskjed}
    </div>
  )
}
