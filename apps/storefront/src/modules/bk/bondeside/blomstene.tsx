"use client"

import { Blomsterkort } from "@lib/bk/api"
import { sortadresse } from "@lib/bk/nettsted"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { CSSProperties, useState } from "react"

// BLOMSTENE. Bondens del av plantebiblioteket: hodene på et bord, hver med en lapp som på et herbarieark.
// Hvert hode går til sorten i biblioteket (/blomst/<slekt>/<sort>). Filteret: alle, de som er i et åpent dropp nå,
// de tre slektene hun har flest sorter av, og resten samlet som «Andre».

const SLEKTER_I_FILTERET = 3

export default function Blomstene({ navn, blomster }: { navn: string; blomster: Blomsterkort[] }) {
  const t = useTranslations("bonde.blomstene")
  const [filter, settFilter] = useState("alle")

  const antall = new Map<string, { navn: string; antall: number }>()
  blomster.forEach((b) =>
    antall.set(b.slekt.handle, { navn: b.slekt.navn, antall: (antall.get(b.slekt.handle)?.antall ?? 0) + 1 })
  )
  const store = [...antall.entries()].sort((a, b) => b[1].antall - a[1].antall).slice(0, SLEKTER_I_FILTERET)
  const iFilteret = new Set(store.map(([handle]) => handle))
  const valg = [
    { id: "alle", tekst: t("alle") },
    ...(blomster.some((b) => b.i_dropp) ? [{ id: "dropp", tekst: t("iDropp") }] : []),
    ...(antall.size > 1 ? store.map(([handle, s]) => ({ id: handle, tekst: s.navn })) : []),
    ...(antall.size > SLEKTER_I_FILTERET ? [{ id: "andre", tekst: t("andre") }] : []),
  ]

  const passer = (b: Blomsterkort) =>
    filter === "alle" ||
    (filter === "dropp" ? b.i_dropp : filter === "andre" ? !iFilteret.has(b.slekt.handle) : b.slekt.handle === filter)

  return (
    <section className="bredde blomstene" id="blomstene" aria-labelledby="blomstertittel">
      <div className="radhode">
        <div>
          <h2 id="blomstertittel" data-vis>
            {t("tittel")}
          </h2>
          <p className="under" data-vis style={{ "--i": 1 } as CSSProperties}>
            {t("under", { navn })}
          </p>
        </div>
        {valg.length > 2 && (
          <div className="filtre" role="group" aria-label={t("vis")} data-vis style={{ "--i": 2 } as CSSProperties}>
            {valg.map((v) => (
              <button key={v.id} type="button" aria-pressed={filter === v.id} onClick={() => settFilter(v.id)}>
                {v.tekst}
              </button>
            ))}
          </div>
        )}
      </div>
      <ul className="bord">
        {blomster.map((b, i) => (
          <li key={b.id} className="eksemplar" hidden={!passer(b)} data-vis style={{ "--i": i % 6 } as CSSProperties}>
            <Link href={sortadresse(b.slekt.handle, b.handle)} style={{ display: "contents" }}>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {b.portrett && <img src={b.portrett} alt="" loading="lazy" />}
              </figure>
              <span className="lapp">
                <b>{b.navn}</b>
                {/* Lappen har artsnavnet i kursiv uansett. Er det det latinske, sier lang det til skjermleseren. */}
                <i lang={b.art.navn_latinsk ? "la" : undefined}>{b.art.navn}</i>
                {b.i_dropp && <span className="idropp">{t("iDroppNa")}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="tilbiblioteket">
        {t.rich("biblioteket", {
          lenke: (tekst) => (
            <Link className="lenke" href="/blomst">
              {tekst}
            </Link>
          ),
        })}
      </p>
    </section>
  )
}
