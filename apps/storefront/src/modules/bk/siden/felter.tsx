"use client"

import { Bilde } from "@lib/bk/bondeside-typer"
import { useTranslations } from "next-intl"
import { ChangeEvent, createContext, KeyboardEvent, PointerEvent, ReactNode, useContext, useId, useState } from "react"
import { BILDETYPER } from "@modules/bk/bonde/last-opp-bilde"

// BYGGEKLOSSENE i redigeringen: felt med teller, bryter, merknad, bildevalg og velgeren for midten av et bilde.
// Klassene er de samme som i skissen (bakrommet-siden.css), under .siden i styles/siden.css.

// Det alle redigeringene trenger: bildene bonden har å velge mellom, opplastingen og spørreboksen.
export type Verktoy = {
  mine: string[]
  lastOpp: (fil: File) => Promise<string | null>
  spor: (tittel: string, tekst: string, ja: string) => Promise<boolean>
  beskjed: (tekst: string, angre?: () => void) => void
}
export const VerktoyKontekst = createContext<Verktoy | null>(null)
export const useVerktoy = () => {
  const verktoy = useContext(VerktoyKontekst)
  if (!verktoy) {
    throw new Error("useVerktoy brukes utenfor redigeringen")
  }
  return verktoy
}

// Fokus lagres som «50% 40%» på hendelsene og gårdsbildene, og som [50, 40] i delene av siden.
export const fraFokus = (fokus: string | null | undefined): [number, number] => {
  const [x, y] = (fokus ?? "50% 50%").split(" ").map((del) => parseFloat(del))
  return [Number.isFinite(x) ? x : 50, Number.isFinite(y) ? y : 50]
}
export const tilFokus = ([x, y]: [number, number]) => `${Math.round(x)}% ${Math.round(y)}%`
const klem = (tall: number) => Math.round(Math.max(0, Math.min(100, tall)))

type Feltvalg = {
  etikett: string
  verdi: string
  sett?: (verdi: string) => void
  maks?: number
  hjelp?: ReactNode
  rader?: number
  plass?: string
  type?: string
  auto?: string
  feil?: string
  id?: string
}

export function Felt({ etikett, verdi, sett, maks, hjelp, rader, plass, type = "text", auto, feil, id }: Feltvalg) {
  const t = useTranslations("admin.siden.felt")
  const egen = useId()
  const feltId = id ?? egen
  const felles = {
    id: feltId,
    className: "inn",
    value: verdi,
    readOnly: !sett,
    maxLength: maks,
    placeholder: plass,
    autoComplete: auto,
    "aria-describedby": `${feltId}-h`,
    "aria-invalid": feil ? true : undefined,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => sett?.(e.target.value),
  }
  return (
    <div className="felt">
      <label htmlFor={feltId}>{etikett}</label>
      {rader ? <textarea {...felles} rows={rader} /> : <input {...felles} type={type} />}
      <div className="feltrad" id={`${feltId}-h`}>
        <span className="hjelp">{feil ?? hjelp}</span>
        {maks ? (
          <span className={`tegn${verdi.length >= maks ? " over" : ""}`}>{t("tegn", { antall: verdi.length, maks })}</span>
        ) : null}
      </div>
    </div>
  )
}

export function Bryter({ pa, etikett, onClick }: { pa: boolean; etikett: string; onClick: () => void }) {
  const t = useTranslations("admin.siden.bryter")
  return (
    <button type="button" className="bryter" role="switch" aria-checked={pa} aria-label={etikett} onClick={onClick}>
      <span className="spor" />
      <span className="tekst" aria-hidden="true">
        {pa ? t("pa") : t("av")}
      </span>
    </button>
  )
}

export function Merknad({ children, ikon }: { children: ReactNode; ikon?: ReactNode }) {
  return (
    <p className={`merknad${ikon ? " varsel" : ""}`}>
      {ikon}
      {children}
    </p>
  )
}

// Bildene hun har lastet opp, som små ruter å velge mellom, og en rute for å laste opp et nytt.
export function Bildevalg({
  valgt,
  velg,
  etikett,
  skjult,
  id,
}: {
  valgt: string | null
  velg: (fil: string) => void
  etikett: string
  skjult?: boolean
  id?: string
}) {
  const t = useTranslations("admin.siden.bilde")
  const { mine, lastOpp } = useVerktoy()
  const navn = useId()
  const [laster, settLaster] = useState(false)
  const valg = valgt && !mine.includes(valgt) ? [valgt, ...mine] : mine
  const last = async (e: ChangeEvent<HTMLInputElement>) => {
    const fil = e.target.files?.[0]
    e.target.value = ""
    if (!fil) {
      return
    }
    settLaster(true)
    const url = await lastOpp(fil)
    settLaster(false)
    if (url) {
      velg(url)
    }
  }
  return (
    <div className="bildevalg" id={id} role="radiogroup" aria-label={etikett} hidden={skjult}>
      {valg.map((fil, i) => (
        <label key={fil}>
          <input
            type="radio"
            name={navn}
            value={fil}
            checked={fil === valgt}
            onChange={() => velg(fil)}
            aria-label={t("nummer", { nummer: i + 1 })}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={fil} alt="" />
        </label>
      ))}
      <label className="last" aria-busy={laster}>
        <input type="file" accept={BILDETYPER.join(",")} className="filinn" onChange={last} disabled={laster} />
        {laster ? t("laster") : t("lastOpp")}
      </label>
    </div>
  )
}

// Midten av et bilde: trykk eller dra i bildet, eller bruk piltastene. Punktet er i prosent, som object-position.
export function Fokusvelger({
  fil,
  fokus,
  sett,
  etikett,
  beskrevet,
  style,
}: {
  fil: string
  fokus: [number, number]
  sett: (fokus: [number, number]) => void
  etikett?: string
  beskrevet?: string
  style?: React.CSSProperties
}) {
  const punkt = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.querySelector("img")!.getBoundingClientRect()
    sett([klem(((e.clientX - r.left) / r.width) * 100), klem(((e.clientY - r.top) / r.height) * 100)])
  }
  const PILER: Record<string, [number, number]> = {
    ArrowLeft: [-2, 0],
    ArrowRight: [2, 0],
    ArrowUp: [0, -2],
    ArrowDown: [0, 2],
  }
  const tast = (e: KeyboardEvent<HTMLDivElement>) => {
    const pil = PILER[e.key]
    if (pil) {
      e.preventDefault()
      sett([klem(fokus[0] + pil[0]), klem(fokus[1] + pil[1])])
    }
  }
  return (
    <div
      className="fokusvelger"
      tabIndex={0}
      role="group"
      aria-label={etikett}
      aria-describedby={beskrevet}
      style={style}
      onPointerDown={(e) => {
        if (e.button !== 0) {
          return
        }
        e.currentTarget.setPointerCapture(e.pointerId)
        punkt(e)
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          punkt(e)
        }
      }}
      onKeyDown={tast}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={fil} alt="" draggable={false} />
      <span className="kryssmerke" style={{ left: `${fokus[0]}%`, top: `${fokus[1]}%` }} />
    </div>
  )
}

export type Form = "bue" | "lapp" | "firkant" | "bred" | "rund"

// Et bilde i en del av siden: hele bildet med midten, utsnittet slik det står på siden, og knappen for å bytte.
export function Bildefelt({
  etikett,
  bilde,
  sett,
  form,
  hjelp,
  kanFjerne,
}: {
  etikett: string
  bilde: Bilde | null
  sett: (bilde: Bilde | null) => void
  form: Form
  hjelp?: string
  kanFjerne?: boolean
}) {
  const t = useTranslations("admin.siden.bilde")
  const id = useId()
  const [apen, settApen] = useState(!bilde)
  return (
    <div className="felt">
      <span className="etikett" id={`${id}-e`}>
        {etikett}
      </span>
      <div className="bildefelt">
        {bilde ? (
          <>
            <Fokusvelger
              fil={bilde.fil}
              fokus={bilde.fokus}
              sett={(fokus) => sett({ ...bilde, fokus })}
              etikett={etikett}
              beskrevet={`${id}-m`}
            />
            <div className="utsnitt">
              <span className={form}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bilde.fil} alt="" style={{ objectPosition: `${bilde.fokus[0]}% ${bilde.fokus[1]}%` }} />
              </span>
              <span id={`${id}-m`} aria-live="polite">
                {t("midten", { x: bilde.fokus[0], y: bilde.fokus[1] })}
              </span>
            </div>
          </>
        ) : (
          <p className="hjelp">{t("ingen")}</p>
        )}
        <div className="bildeknapper">
          <button
            type="button"
            className="smaknapp"
            aria-expanded={apen}
            aria-controls={`${id}-v`}
            onClick={() => settApen(!apen)}
          >
            {bilde ? t("bytt") : t("velg")}
          </button>
          {bilde && kanFjerne ? (
            <button type="button" className="lenkeknapp dus" onClick={() => sett(null)}>
              {t("fjern")}
            </button>
          ) : null}
          <span className="hjelp">{hjelp ?? t("hjelp")}</span>
        </div>
        <Bildevalg
          id={`${id}-v`}
          skjult={!apen}
          valgt={bilde?.fil ?? null}
          velg={(fil) => {
            sett({ fil, fokus: bilde?.fil === fil ? bilde.fokus : [50, 50] })
            settApen(false)
          }}
          etikett={t("velgEtt")}
        />
      </div>
    </div>
  )
}

export function Valg<T extends string>({
  navn,
  verdi,
  sett,
  valg,
}: {
  navn: string
  verdi: T
  sett: (verdi: T) => void
  valg: { verdi: T; tekst: ReactNode; av?: boolean; beskrevet?: string }[]
}) {
  return (
    <div className="valgrad">
      {valg.map((v) => (
        <label className="kryss" key={v.verdi}>
          <input
            type="radio"
            name={navn}
            value={v.verdi}
            checked={verdi === v.verdi}
            disabled={v.av}
            aria-describedby={v.beskrevet}
            onChange={() => sett(v.verdi)}
          />
          {v.tekst}
        </label>
      ))}
    </div>
  )
}
