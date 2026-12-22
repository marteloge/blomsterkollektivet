"use client"

import { TILBUDSTYPER, Tilbudstype } from "@lib/bk/bondeside-typer"
import { Kartfilter, LAND } from "@lib/bk/kart-typer"
import { useTranslations } from "next-intl"
import { useId } from "react"
import { SIKTE } from "./deler"

// FILTERET: land, nær meg og åpent dropp på første linje, tilbudene på den andre. På PC står det over listen, på
// mobil i arket nedenfra. Tilstanden ligger i Bondekart, så det er det samme filteret begge steder.

type Props = {
  filter: Kartfilter
  endre: (endring: Partial<Kartfilter>) => void
  // Hvor mange bønder man får om man legger til tilbudet. Null for de valgte.
  tall: Record<Tilbudstype, number | null>
  gps: boolean
  postBrukt: boolean
  ugyldig: boolean
  status: { tekst: string; feil: boolean }
  posisjon: () => void
  fjernNaer: () => void
  nullstill: () => void
}

export default function Filter(p: Props) {
  const t = useTranslations("bonde.kart")
  const tt = useTranslations("bonde.tilbud.navn")
  const id = useId()
  const { filter } = p
  return (
    <form className="filter" noValidate onSubmit={(e) => e.preventDefault()}>
      <div className="gruppe" role="group" aria-labelledby={`${id}-land`}>
        <p className="gruppenavn" id={`${id}-land`}>
          {t("filter.land")}
        </p>
        <div className="segment">
          {(["", ...LAND] as const).map((land) => (
            <label key={land || "alle"}>
              <input
                type="radio"
                name={`${id}-land`}
                value={land}
                checked={filter.land === land}
                onChange={() => p.endre({ land })}
              />
              <span>{t(`land.${land || "alle"}`)}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="gruppe naer" role="group" aria-labelledby={`${id}-naer`}>
        <p className="gruppenavn" id={`${id}-naer`}>
          {t("filter.naer")}
        </p>
        <button type="button" className="posknapp" aria-pressed={p.gps} onClick={p.posisjon}>
          {SIKTE}
          {t("filter.posisjon")}
        </button>
        <span className="eller">{t("filter.eller")}</span>
        <label className="visuelt-skjult" htmlFor={`${id}-post`}>
          {t("filter.postnummer")}
        </label>
        <input
          id={`${id}-post`}
          className={`postfelt${p.postBrukt ? " brukt" : ""}`}
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder={t("filter.postnummer")}
          aria-describedby={`${id}-status`}
          aria-invalid={p.ugyldig}
          maxLength={12}
          value={filter.post}
          onChange={(e) => p.endre({ post: e.target.value })}
        />
        {(p.gps || filter.post.trim()) && (
          <button type="button" className="fjernnaer" aria-label={t("filter.fjernNaer")} onClick={p.fjernNaer}>
            ×
          </button>
        )}
        <p className={`naerstatus${p.status.feil ? " feil" : ""}`} id={`${id}-status`} aria-live="polite">
          {p.status.tekst}
        </p>
      </div>
      <div className="gruppe">
        <label className="bryter">
          <input type="checkbox" checked={filter.apent} onChange={(e) => p.endre({ apent: e.target.checked })} />
          <span className="spor" aria-hidden="true" />
          <span>{t("filter.apent")}</span>
        </label>
      </div>
      <div className="gruppe tilbudgruppe" role="group" aria-labelledby={`${id}-tilbud`}>
        <div className="gruppetopp">
          <p className="gruppenavn" id={`${id}-tilbud`}>
            {t("filter.tilbyr")} <small>{t("filter.tilbyrHjelp")}</small>
          </p>
          <button type="button" className="lenke" onClick={p.nullstill}>
            {t("filter.nullstill")}
          </button>
        </div>
        <div className="brikker">
          {TILBUDSTYPER.map((type) => {
            const valgt = filter.tilbud.includes(type)
            const tall = p.tall[type]
            return (
              <label className="brikke" key={type}>
                <input
                  type="checkbox"
                  checked={valgt}
                  disabled={tall === 0}
                  onChange={() =>
                    p.endre({ tilbud: valgt ? filter.tilbud.filter((x) => x !== type) : [...filter.tilbud, type] })
                  }
                />
                <span>
                  {tt(type)}
                  {tall !== null && <small>{tall}</small>}
                </span>
              </label>
            )
          })}
        </div>
      </div>
    </form>
  )
}
