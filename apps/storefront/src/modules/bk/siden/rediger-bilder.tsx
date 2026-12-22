"use client"

import type { Gardsbildeinnsending, MinSide } from "@lib/bk/api"
import { Gardsbilde } from "@lib/bk/bondeside-typer"
import { leggTilGardsbilde, ordneGardsbilder, slettGardsbilde, Sidesvar } from "@lib/bk/siden"
import { BILDETYPER } from "@modules/bk/bonde/last-opp-bilde"
import { useTranslations } from "next-intl"
import { ChangeEvent, KeyboardEvent, PointerEvent, useRef, useState } from "react"
import { dra } from "./dra"
import { Fokusvelger, fraFokus, Merknad, tilFokus, useVerktoy } from "./felter"
import { Ikon } from "./ikoner"

// FRA GÅRDEN: bildene hennes, sortert i album. Opplasting, sletting og rekkefølgen lagres med en gang. Albumet, teksten
// og midten av hvert bilde lagres med «Lagre».

export type Bildeutkast = Record<string, Partial<Gardsbildeinnsending>>

type Props = {
  bilder: Gardsbilde[]
  utkast: Bildeutkast
  settUtkast: (utkast: Bildeutkast) => void
  bruk: (svar: Sidesvar) => MinSide | null
  mobil: boolean
}

export default function RedigerBilder({ bilder, utkast, settUtkast, bruk, mobil }: Props) {
  const t = useTranslations("admin.siden.bilder")
  const { lastOpp, spor, beskjed } = useVerktoy()
  const [filter, settFilter] = useState<string | null>(null)
  const [laster, settLaster] = useState(0)
  const [nye, settNye] = useState<string[]>([])
  const rutenett = useRef<HTMLUListElement>(null)
  const vist = bilder.map((b) => ({ ...b, ...utkast[b.id] }))
  const album = [...new Set(vist.map((b) => b.album).filter(Boolean))]
  const synlige = vist.filter((b) => filter === null || b.album === filter)

  const endre = (id: string, endring: Partial<Gardsbildeinnsending>) => {
    const original = bilder.find((b) => b.id === id)!
    const samlet = { ...utkast[id], ...endring }
    // Det som er likt det lagrede, er ikke en endring.
    const rest = Object.fromEntries(
      Object.entries(samlet).filter(([k, v]) => original[k as keyof Gardsbildeinnsending] !== v)
    )
    const neste = { ...utkast }
    if (Object.keys(rest).length) {
      neste[id] = rest
    } else {
      delete neste[id]
    }
    settUtkast(neste)
  }

  const lastOppAlle = async (e: ChangeEvent<HTMLInputElement>) => {
    const filer = [...(e.target.files ?? [])]
    e.target.value = ""
    if (!filer.length) {
      return
    }
    settLaster(filer.length)
    const lagt: string[] = []
    for (const fil of filer) {
      const url = await lastOpp(fil)
      if (url) {
        const side = bruk(
          await leggTilGardsbilde({ fil: url, album: filter ?? album[0] ?? t("standardalbum"), tekst: null, fokus: "50% 50%" })
        )
        const ny = side?.gardsbilder.find((b) => b.fil === url)
        if (ny) {
          lagt.push(ny.id)
        }
      }
      settLaster((n) => n - 1)
    }
    settNye(lagt)
    if (lagt.length) {
      beskjed(t("lagtTil", { antall: lagt.length }))
    }
  }

  const slett = async (b: Gardsbilde) => {
    if (!(await spor(t("slettTittel"), t("slettTekst"), t("slett")))) {
      return
    }
    if (bruk(await slettGardsbilde(b.id))) {
      const neste = { ...utkast }
      delete neste[b.id]
      settUtkast(neste)
      beskjed(t("slettet"))
    }
  }

  // Rekkefølgen lagres med en gang, og kan angres.
  const ordne = async (ider: string[], forrige: string[], angre: boolean) => {
    if (bruk(await ordneGardsbilder(ider))) {
      beskjed(angre ? t("flyttet") : t("angret"), angre ? () => ordne(forrige, ider, false) : undefined)
    }
  }
  // Plassen i et album regnes om til plassen i hele lista.
  const flytt = (id: string, tilSynlig: number, fokus: boolean) => {
    const ider = bilder.map((b) => b.id)
    const synligeIder = synlige.map((b) => b.id)
    const andre = synligeIder.filter((x) => x !== id)
    const uten = ider.filter((x) => x !== id)
    const plass = tilSynlig < andre.length ? uten.indexOf(andre[tilSynlig]) : uten.indexOf(andre[andre.length - 1]) + 1
    const ny = [...uten.slice(0, plass), id, ...uten.slice(plass)]
    if (ny.join() === ider.join()) {
      return
    }
    ordne(ny, ider, true).then(() => {
      if (fokus) {
        rutenett.current?.querySelector<HTMLElement>(`[data-id="${id}"] .handtak`)?.focus()
      }
    })
  }

  const startDra = (ev: PointerEvent<HTMLButtonElement>) => {
    const kort = [...(rutenett.current?.querySelectorAll<HTMLElement>(".bildekort") ?? [])]
    dra({
      ev: ev.nativeEvent,
      handtak: ev.currentTarget,
      kort: ev.currentTarget.closest<HTMLElement>(".bildekort")!,
      alle: kort,
      sidelengs: true,
      rullbar: mobil ? null : rutenett.current?.closest<HTMLElement>(".venstre") ?? null,
      slipp: (fra, til) => flytt(synlige[fra].id, til, true),
    })
  }
  const tast = (id: string, i: number) => (ev: KeyboardEvent) => {
    const steg = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[ev.key]
    if (!steg) {
      return
    }
    ev.preventDefault()
    const til = i + steg
    if (til >= 0 && til < synlige.length) {
      flytt(id, til, true)
    }
  }

  return (
    <>
      <div className="brikker" role="group" aria-label={t("visAlbum")}>
        {[null, ...album].map((a) => (
          <button
            type="button"
            className="brikke"
            key={a ?? ""}
            aria-pressed={filter === a}
            onClick={() => settFilter(a)}
          >
            {a ?? t("alle")}
            <span className="tall">{vist.filter((b) => a === null || b.album === a).length}</span>
          </button>
        ))}
      </div>
      <div className="feltrad opplasting">
        <span>
          <input
            type="file"
            id="siden-lastopp"
            className="filinn"
            accept={BILDETYPER.join(",")}
            multiple
            onChange={lastOppAlle}
            disabled={laster > 0}
          />
          <label htmlFor="siden-lastopp" className="knapp kontur liten">
            {laster > 0 ? t("laster", { antall: laster }) : t("lastOpp")}
          </label>
        </span>
        <span className="hjelp">{t("hjelp")}</span>
      </div>
      <datalist id="siden-album">
        {album.map((a) => (
          <option key={a} value={a} />
        ))}
      </datalist>
      {synlige.length ? (
        <ul className="bilderutenett" ref={rutenett}>
          {synlige.map((b, i) => {
            const nr = vist.indexOf(b) + 1
            const fokus = fraFokus(b.fokus)
            return (
              <li className={`bildekort${nye.includes(b.id) ? " ny" : ""}`} key={b.id} data-id={b.id}>
                <div className="verktoy">
                  <button
                    type="button"
                    className="handtak"
                    aria-label={t("flytt", { nummer: nr })}
                    onPointerDown={startDra}
                    onKeyDown={tast(b.id, i)}
                  >
                    <Ikon.handtak />
                  </button>
                  <button type="button" aria-label={t("slettNummer", { nummer: nr })} onClick={() => slett(b)}>
                    <Ikon.soppel />
                  </button>
                </div>
                <Fokusvelger
                  fil={b.fil}
                  fokus={fokus}
                  sett={(f) => endre(b.id, { fokus: tilFokus(f) })}
                  etikett={t("midten", { nummer: nr, x: fokus[0], y: fokus[1] })}
                  style={{ "--fokus": `${fokus[0]}% ${fokus[1]}%` } as React.CSSProperties}
                />
                <label className="visuelt-skjult" htmlFor={`siden-al-${b.id}`}>
                  {t("album", { nummer: nr })}
                </label>
                <input
                  className="inn liten"
                  id={`siden-al-${b.id}`}
                  list="siden-album"
                  maxLength={40}
                  value={b.album}
                  placeholder={t("albumPlass")}
                  onChange={(e) => endre(b.id, { album: e.target.value })}
                />
                <label className="visuelt-skjult" htmlFor={`siden-bt-${b.id}`}>
                  {t("tekst", { nummer: nr })}
                </label>
                <textarea
                  className="inn liten"
                  id={`siden-bt-${b.id}`}
                  rows={3}
                  maxLength={120}
                  value={b.tekst ?? ""}
                  placeholder={t("tekstPlass")}
                  onChange={(e) => endre(b.id, { tekst: e.target.value || null })}
                />
              </li>
            )
          })}
        </ul>
      ) : null}
      {bilder.length ? null : <Merknad>{t("ingen")}</Merknad>}
    </>
  )
}
