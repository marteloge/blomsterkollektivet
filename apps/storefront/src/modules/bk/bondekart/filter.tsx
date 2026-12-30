"use client"

import { Tilbudstype } from "@lib/bk/bondeside-typer"
import { Kartfilter, Land } from "@lib/bk/kart-typer"
import { useTranslations } from "next-intl"
import { useId } from "react"
import { SIKTE } from "./deler"

// FILTERET: stedet først (postnummer eller posisjonen), så land, åpent dropp og tilbudene. På PC står det over
// listen, på mobil i arket nedenfra. Tilstanden ligger i Bondekart, så det er det samme filteret begge steder.
// Valgene har samme form som i plantebiblioteket (.valgknapp): hake og kobolt kontur når de er valgt.
// Bondekart avgjør hvilke valg som vises: bare de som gir minst én bonde, og alltid de som er valgt.

type Props = {
  filter: Kartfilter
  endre: (endring: Partial<Kartfilter>) => void
  // Landene som vises (uten «Alle»). Tom: hele raden er borte.
  land: Land[]
  // «Har åpent dropp nå» vises bare når minst én bonde har et.
  apent: boolean
  // Tilbudene som vises, og hvor mange bønder man får om man legger til tilbudet. Null for de valgte.
  tilbud: Tilbudstype[]
  tall: Record<Tilbudstype, number | null>
  gps: boolean
  postBrukt: boolean
  ugyldig: boolean
  status: { tekst: string; feil: boolean }
  posisjon: () => void
  fjernNaer: () => void
  // Hvor mange valg som er gjort. Nullstill vises bare da.
  aktive: number
  nullstill: () => void
}

export default function Filter(p: Props) {
  const t = useTranslations("bonde.kart")
  const tt = useTranslations("bonde.tilbud.navn")
  const id = useId()
  const { filter } = p
  return (
    <form className="filter" noValidate onSubmit={(e) => e.preventDefault()}>
      <div className="gruppe naer" role="group" aria-labelledby={`${id}-naer`}>
        <p className="gruppenavn" id={`${id}-naer`}>
          {t("filter.naer")}
        </p>
        <span className="postplass">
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
        </span>
        <span className="eller">{t("filter.eller")}</span>
        <button type="button" className="valgknapp posknapp" aria-pressed={p.gps} onClick={p.posisjon}>
          {!p.gps && SIKTE}
          {t("filter.posisjon")}
        </button>
        <p className={`naerstatus${p.status.feil ? " feil" : ""}`} id={`${id}-status`} aria-live="polite">
          {p.status.tekst}
        </p>
      </div>
      {p.land.length > 0 && (
        <div className="gruppe" role="group" aria-labelledby={`${id}-land`}>
          <p className="gruppenavn" id={`${id}-land`}>
            {t("filter.land")}
          </p>
          {(["", ...p.land] as const).map((land) => (
            <button
              type="button"
              key={land || "alle"}
              className="valgknapp"
              aria-pressed={filter.land === land}
              onClick={() => p.endre({ land })}
            >
              {t(`land.${land || "alle"}`)}
            </button>
          ))}
        </div>
      )}
      {p.apent && (
        <div className="gruppe">
          <button
            type="button"
            className="valgknapp"
            aria-pressed={filter.apent}
            onClick={() => p.endre({ apent: !filter.apent })}
          >
            {t("filter.apent")}
          </button>
        </div>
      )}
      {p.tilbud.length > 0 && (
        <div className="gruppe tilbudgruppe" role="group" aria-labelledby={`${id}-tilbud`}>
          <p className="gruppenavn" id={`${id}-tilbud`}>
            {t("filter.tilbyr")} <small>{t("filter.tilbyrHjelp")}</small>
          </p>
          <div className="brikker">
            {p.tilbud.map((type) => {
              const valgt = filter.tilbud.includes(type)
              const tall = p.tall[type]
              return (
                <button
                  type="button"
                  key={type}
                  className="valgknapp"
                  aria-pressed={valgt}
                  onClick={() =>
                    p.endre({ tilbud: valgt ? filter.tilbud.filter((x) => x !== type) : [...filter.tilbud, type] })
                  }
                >
                  {tt(type)}
                  {tall !== null && <span className="tall">{tall}</span>}
                </button>
              )
            })}
          </div>
        </div>
      )}
      {p.aktive > 0 && (
        <button type="button" className="lenke nullstill" onClick={p.nullstill}>
          {t("filter.nullstill")}
        </button>
      )}
    </form>
  )
}
