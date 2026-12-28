"use client"

import type { Dyrker, Dyrkersort } from "@lib/bk/forside"
import { bondeadresse, droppadresse, sortadresse } from "@lib/bk/nettsted"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { fargeord, fargetekst } from "@modules/bk/bibliotek/tekster"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { PointerEvent, Ref } from "react"

// PANELET for sorten som er valgt i «Hvem dyrker favoritten din?» (hvem-dyrker.tsx), fra design/runde14/favoritt2-1.html.
// På stor skjerm står det til høyre for klyngen og står fast mens man ruller forbi en høy klynge. På mobil er det et ark
// fra bunnen (favoritt-mobil-a.html). Telleren, pilene og krysset står øverst, så hodet, navnet, bøndene, droppet og
// lenken til sortsiden. Selve panelet er alltid i DOM-en, så det kan gli inn og ut. Uten valg er det tomt og usynlig.

// Så mange bønder står i panelet. Resten finnes på siden til sorten.
const MAKS_BONDER = 4

const Ansikt = ({ bonde }: { bonde: Dyrker }) =>
  bonde.bilde ? (
    <span className="ansikt">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={bonde.bilde} alt="" loading="lazy" style={utsnitt(bonde)} />
    </span>
  ) : (
    <span className="ansikt tegnet">
      <i className="m-anemone"></i>
    </span>
  )

export default function Sortpanel({
  id,
  sort,
  teller,
  glir,
  apen,
  panel,
  bilde,
  forrige,
  neste,
  kanForrige,
  kanNeste,
  bla,
  lukk,
  dra,
}: {
  id: string
  sort: Dyrkersort | undefined
  teller: string
  // Hvilken vei bildet glir inn når man blar: «fra-hoyre», «fra-venstre» eller ingen vei.
  glir: string
  apen: boolean
  panel: Ref<HTMLElement>
  bilde: Ref<HTMLImageElement>
  forrige: Ref<HTMLButtonElement>
  neste: Ref<HTMLButtonElement>
  kanForrige: boolean
  kanNeste: boolean
  bla: (retning: number) => void
  lukk: () => void
  dra: {
    ned: (e: PointerEvent<HTMLElement>) => void
    flytt: (e: PointerEvent<HTMLElement>) => void
    slipp: (e: PointerEvent<HTMLElement>) => void
  }
}) {
  const t = useTranslations("forside.planter")
  const tb = useTranslations("bibliotek")
  const format = useFormatter()
  const medDropp = sort?.bonder.find((bonde) => bonde.dropp)
  const droppet = medDropp?.dropp
  return (
    <div className="panelskinne">
      {/* Usynlig når den er lukket (visibility i forside.css), så ingenting i den kan nås med tastaturet da. */}
      <section className="sortpanel" id={id} ref={panel} aria-label={t("hvemDyrker")} data-apen={apen || undefined}>
        <span className="grep" aria-hidden="true" onPointerDown={dra.ned} onPointerMove={dra.flytt} onPointerUp={dra.slipp} onPointerCancel={dra.slipp}></span>
        {sort && (
          <>
            <div className="paneltopp">
              <span className="panelteller">{teller}</span>
              <button
                ref={forrige}
                type="button"
                className="panelpil panelpil-forrige"
                aria-label={t("forrige")}
                disabled={!kanForrige}
                onClick={() => bla(-1)}
              ></button>
              <button
                ref={neste}
                type="button"
                className="panelpil panelpil-neste"
                aria-label={t("neste")}
                disabled={!kanNeste}
                onClick={() => bla(1)}
              ></button>
              <button type="button" className="panellukk" aria-label={t("lukk")} onClick={() => lukk()}></button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={sort.handle}
              ref={bilde}
              className={`panelbilde ${glir}`}
              src={sort.portrett!}
              alt={[sort.fullt_navn, fargeord(tb, format, sort)].filter(Boolean).join(", ")}
            />
            <div className="paneltekst" key={`tekst-${sort.handle}`}>
              <h3>{sort.fullt_navn}</h3>
              <p className="sortom">
                {[fargetekst(tb, format, sort), sort.slekt.navn]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {sort.bonder.length ? (
                <>
                  <p className="dyrkes">{t("dyrkesAv")}</p>
                  <ul className="dyrkere">
                    {sort.bonder.slice(0, MAKS_BONDER).map((bonde) => (
                      <li key={bonde.handle}>
                        <Link className="pil" href={bondeadresse(bonde.handle)}>
                          <Ansikt bonde={bonde} />
                          <span>
                            <b>{bonde.merke}</b>
                            {bonde.navn}, {bonde.sted}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="panelhandling">
                    {/* Et åpent dropp er en knapp: der kan man bestille. Et som kommer, er en lenke. */}
                    {droppet && (
                      <Link
                        className={droppet.status === "apent" ? "knapp" : "pil"}
                        href={droppadresse(medDropp?.handle, droppet.handle)}
                      >
                        {t(droppet.status === "apent" ? "iDroppet" : "kommerIDroppet", { navn: droppet.navn })}
                      </Link>
                    )}
                    <Link className="pil" href={sortadresse(sort.slekt.handle, sort.handle)}>
                      {sort.bonder.length > MAKS_BONDER
                        ? t("flere", { antall: sort.bonder.length - MAKS_BONDER })
                        : t("seSorten", { navn: sort.fullt_navn })}
                    </Link>
                  </p>
                </>
              ) : (
                <>
                  <p className="dyrkes">{t("ingenDyrker")}</p>
                  <p className="ingenbonde">{t("folgTekst")}</p>
                  <p className="panelhandling">
                    <Link className="pil" href={sortadresse(sort.slekt.handle, sort.handle)}>
                      {t("folgLenke", { navn: sort.fullt_navn })}
                    </Link>
                  </p>
                </>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
