"use client"

import { Sideniva } from "@lib/bk/niva"
import { startProvePro } from "@lib/bk/niva-handling"
import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"

// PRO-BOKSEN. Åpnes av alt som er merket «Pro» når bonden ikke har Pro: egne farger og Pro-delene (Sesongen).
// «Prøv Pro gratis ut sesongen» starter prøven i Medusa (startProvePro). Har hun brukt prøven, går veien til
// abonnementet i admin. Prisene er de i docs/prismodell.md.

type Props = {
  // Det hun trykket på («Egne farger», «Sesongen»), null for det generelle, og undefined når boksen er lukket.
  hva: string | null | undefined
  niva: Sideniva
  lukk: () => void
  fikkPro: (niva: Sideniva) => void
}

export default function Proboks({ hva, niva, lukk, fikkPro }: Props) {
  const t = useTranslations("admin.siden.pro")
  const format = useFormatter()
  const boks = useRef<HTMLDialogElement>(null)
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, settVenter] = useState(false)

  useEffect(() => {
    const d = boks.current
    if (hva !== undefined && d && !d.open) {
      d.showModal()
    }
  }, [hva])

  const prov = async () => {
    settVenter(true)
    settFeil(null)
    const svar = await startProvePro()
    settVenter(false)
    if ("feil" in svar) {
      settFeil(svar.feil)
      return
    }
    const { niva: nytt, provetid_til, kan_prove, tilganger } = svar.abonnement
    boks.current?.close()
    fikkPro({ niva: nytt, provetid_til, kan_prove, tilganger })
  }

  const dato = (iso: string) => format.dateTime(new Date(iso), { day: "numeric", month: "long", year: "numeric" })

  return (
    <dialog
      className="sporreboks proboks"
      ref={boks}
      aria-labelledby="siden-protittel"
      aria-describedby="siden-protekst"
      onClose={() => {
        settFeil(null)
        lukk()
      }}
    >
      <form method="dialog">
        <span className="promerke">Pro</span>
        <h2 id="siden-protittel">{t("tittel")}</h2>
        <p id="siden-protekst">{hva ? t("erMed", { hva }) : t("generelt")}</p>
        <ul className="proliste">
          <li>{t("liste.farger")}</li>
          <li>{t("liste.deler")}</li>
          <li>{t("liste.eposter")}</li>
          <li>{t("liste.statistikk")}</li>
          <li>{t("liste.andel")}</li>
        </ul>
        <p className="propris">
          <b>{t("pris")}</b> {niva.kan_prove ? t("prisProve") : null}
        </p>
        {feil ? (
          <p className="profeil" role="alert">
            {feil}
          </p>
        ) : null}
        <div className="knapperad">
          {niva.kan_prove ? (
            <button type="button" className="knapp" onClick={prov} disabled={venter}>
              {venter ? t("starter") : t("prov")}
            </button>
          ) : (
            <Link className="knapp" href="/admin/abonnement">
              {t("tilAbonnement")}
            </Link>
          )}
          <button className="knapp kontur" value="nei" autoFocus>
            {t("ikkeNa")}
          </button>
        </div>
        {niva.provetid_til && niva.niva === "gratis" ? (
          <p className="prolenke">{t("provetidUte", { dato: dato(niva.provetid_til) })}</p>
        ) : null}
        <p className="prolenke">
          <Link className="lenke" href="/admin/abonnement">
            {t("seAlt")}
          </Link>
        </p>
      </form>
    </dialog>
  )
}
