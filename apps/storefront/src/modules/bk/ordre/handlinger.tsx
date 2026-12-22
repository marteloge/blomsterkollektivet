"use client"

import { sendAllePakkede } from "@lib/bk/ordre"
import { useTranslations } from "next-intl"
import { useState, useTransition } from "react"

// Skriv ut: nettleserens utskrift. Stilarket skjuler menyen og knappene på papiret (styles/ordre.css).
export function SkrivUt() {
  const t = useTranslations("ordre.bonde")
  return (
    <button type="button" className="knapp konto-kontur bonde-liten" onClick={() => window.print()}>
      {t("skrivUt")}
    </button>
  )
}

// «Send alle pakkede»: spør først, og sier hvor mange kunder som får e-post.
export function SendAlle({ dropp, antall }: { dropp: string; antall: number }) {
  const t = useTranslations("ordre.bonde")
  const [sporsmal, settSporsmal] = useState(false)
  const [svar, settSvar] = useState<{ feil: string } | { ok: string } | null>(null)
  const [venter, start] = useTransition()

  if (sporsmal) {
    return (
      <div className="ordre-sporsmal" role="alertdialog" aria-labelledby="ordre-send-alle">
        <p id="ordre-send-alle">{t("sendAlleSporsmal", { antall })}</p>
        <div>
          <button
            type="button"
            className="knapp bonde-liten"
            disabled={venter}
            onClick={() =>
              start(async () => {
                settSvar(await sendAllePakkede(dropp))
                settSporsmal(false)
              })
            }
          >
            {t("ja")}
          </button>
          <button type="button" className="knapp konto-kontur bonde-liten" disabled={venter} onClick={() => settSporsmal(false)}>
            {t("avbryt")}
          </button>
        </div>
      </div>
    )
  }
  return (
    <>
      <button type="button" className="knapp bonde-liten" disabled={!antall} onClick={() => settSporsmal(true)}>
        {t("sendAlle", { antall })}
      </button>
      {svar && (
        <p className={"feil" in svar ? "konto-feil" : "konto-ok"} role="status">
          {"feil" in svar ? svar.feil : svar.ok}
        </p>
      )}
    </>
  )
}
