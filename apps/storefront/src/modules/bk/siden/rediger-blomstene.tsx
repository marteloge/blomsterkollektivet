"use client"

import type { Blomsterkort } from "@lib/bk/api"
import { sokISorter } from "@lib/bk/bonde"
import { Sorttreff } from "@lib/bk/typer"
import { bildeMedRolle } from "@modules/bk/bibliotek/tekster"
import { useTranslations } from "next-intl"
import { useEffect, useState, useTransition } from "react"
import { Merknad } from "./felter"
import { Ikon } from "./ikoner"
import { flyttI } from "./dra"

// DET SOM VOKSER HER: sortene hun dyrker, fra plantebiblioteket. De valgte står øverst i den rekkefølgen de står på
// siden, og kan flyttes eller tas bort. Nye finnes med søket i biblioteket.

type Props = {
  verdi: string[]
  sett: (verdi: string[]) => void
  kort: Map<string, Blomsterkort>
  leggTil: (kort: Blomsterkort[]) => void
}

const somKort = (sort: Sorttreff): Blomsterkort => ({
  id: sort.id,
  handle: sort.handle,
  navn: sort.fullt_navn,
  slekt: sort.art.slekt,
  art: { navn: sort.art.navn, navn_latinsk: sort.art.navn_latinsk },
  portrett: bildeMedRolle(sort.bilder, "portrett")?.url ?? null,
  // Søket vet ikke hvilke dropp hun har. Medusa setter det når sorten er lagret på siden.
  i_dropp: false,
})

export default function RedigerBlomstene({ verdi, sett, kort, leggTil }: Props) {
  const t = useTranslations("admin.siden.blomstene")
  const [sok, settSok] = useState("")
  const [sisteTreff, settTreff] = useState<{ sorter: Blomsterkort[]; antall: number } | null>(null)
  const [feil, settFeil] = useState(false)
  const [, startSok] = useTransition()

  // Søket går 300 ms etter siste tastetrykk.
  useEffect(() => {
    const ord = sok.trim()
    if (!ord) {
      return
    }
    const tid = setTimeout(
      () =>
        startSok(async () => {
          const svar = await sokISorter(ord)
          settFeil(!svar)
          if (svar) {
            const sorter = svar.sorter.map(somKort)
            leggTil(sorter)
            settTreff({ sorter, antall: svar.antall })
          }
        }),
      300
    )
    return () => clearTimeout(tid)
  }, [sok, leggTil])

  const veksle = (id: string) => sett(verdi.includes(id) ? verdi.filter((x) => x !== id) : [...verdi, id])

  const rad = (b: Blomsterkort, valgt: boolean, i?: number) => {
    const id = `siden-${i === undefined ? "treff" : "valgt"}-${b.id}`
    return (
    <div className="sortrad" key={b.id}>
      <input
        type="checkbox"
        id={id}
        checked={valgt}
        onChange={() => veksle(b.id)}
        aria-label={b.navn}
      />
      <label htmlFor={id} className="sortbilde">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {b.portrett ? <img src={b.portrett} alt="" /> : null}
      </label>
      <label htmlFor={id}>
        <b>{b.navn}</b>
        <i lang={b.art.navn_latinsk ? "la" : undefined}>{b.art.navn}</i>
      </label>
      {i === undefined ? (
        <span />
      ) : (
        <span className="valgt">
          {b.i_dropp ? <span className="idropp">{t("iDropp")}</span> : null}
        <span className="knapperad">
          <button
            type="button"
            className="ikonknapp"
            aria-label={t("opp", { navn: b.navn })}
            disabled={i === 0}
            onClick={() => sett(flyttI(verdi, i, i - 1))}
          >
            <Ikon.opp />
          </button>
          <button
            type="button"
            className="ikonknapp"
            aria-label={t("ned", { navn: b.navn })}
            disabled={i === verdi.length - 1}
            onClick={() => sett(flyttI(verdi, i, i + 1))}
          >
            <Ikon.ned />
          </button>
        </span>
        </span>
      )}
    </div>
    )
  }

  const valgte = verdi.map((id) => kort.get(id)).filter((b): b is Blomsterkort => !!b)
  // Et tomt søk viser ingen treff, også mens svaret på det forrige er på vei.
  const treff = sok.trim() ? sisteTreff : null
  return (
    <>
      <Merknad>{t("merknad")}</Merknad>
      <div className="gruppe">
        <h3>{t("valgte", { antall: verdi.length })}</h3>
        {valgte.length ? <div className="sorter">{valgte.map((b, i) => rad(b, true, i))}</div> : <p className="hjelp">{t("ingen")}</p>}
      </div>
      <div className="gruppe">
        <h3>{t("leggTil")}</h3>
        <div className="sok">
          <Ikon.sok />
          <label className="visuelt-skjult" htmlFor="siden-sokfelt">
            {t("sokEtikett")}
          </label>
          <input
            className="inn"
            id="siden-sokfelt"
            type="search"
            placeholder={t("sokPlass")}
            value={sok}
            onChange={(e) => settSok(e.target.value)}
            autoComplete="off"
          />
        </div>
        <p className="hjelp" aria-live="polite">
          {feil ? t("sokFeil") : treff ? t("treff", { antall: treff.antall }) : ""}
        </p>
        {treff?.sorter.length ? (
          <div className="sorter">{treff.sorter.map((b) => rad(b, verdi.includes(b.id)))}</div>
        ) : treff ? (
          <p className="hjelp">{t("ingenTreff")}</p>
        ) : null}
      </div>
    </>
  )
}
