"use client"

import { useTranslations } from "next-intl"
import {
  createContext,
  CSSProperties,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

// Det som virker over hele bondens side: serien med bildene over hele skjermen, deleboksen, og inntoningen når noe
// kommer til syne. Høydepunktene i toppen og stripen med bilder åpner serien, og Del-knappene åpner deleboksen.

export type Seriebilde = { fil: string; album: string; tekst: string | null; fokus: string | null }

export type Deling = {
  url: string
  visning: string
  qr: string
  qrfil: string
  merke: string
  tekst: string
  kort: { bilde: string | null; fokus?: string; sted: string; lapp: string | null; overskrift: string; vert: string }
}

type Ramme = {
  apneAlbum: (album: string) => void
  apneBilde: (nr: number, album: string | null) => void
  apneDel: () => void
  sett: Set<string>
}

const Sidekontekst = createContext<Ramme | null>(null)

export const useSideramme = () => {
  const ramme = useContext(Sidekontekst)
  if (!ramme) {
    throw new Error("useSideramme brukes utenfor Sideramme")
  }
  return ramme
}

// Et bilde går videre etter fem sekunder, som en historie på Instagram.
const VISTID = 5000
const SETT = "bk-sett"

// Albumene kunden har sett i denne økten, i sessionStorage, så ringen rundt dem i toppen blir dempet.
// Tjeneren vet ikke hva som er sett, så der er ingenting sett.
const settLyttere = new Set<() => void>()
const lyttPaSett = (lytter: () => void) => {
  settLyttere.add(lytter)
  return () => {
    settLyttere.delete(lytter)
  }
}
const lesSett = () => sessionStorage.getItem(SETT) ?? "[]"
const tolkSett = (tekst: string): string[] => {
  try {
    const liste: unknown = JSON.parse(tekst)
    return Array.isArray(liste) ? liste.filter((x): x is string => typeof x === "string") : []
  } catch {
    return []
  }
}
const merkSett = (album: string) => {
  const liste = tolkSett(lesSett())
  if (!liste.includes(album)) {
    sessionStorage.setItem(SETT, JSON.stringify([...liste, album]))
    settLyttere.forEach((lytter) => lytter())
  }
}

// Deling med telefonens egen delemeny finnes bare i noen nettlesere, og aldri på tjeneren.
const ingenEndring = () => () => undefined
const harDeling = () => typeof navigator.share === "function"

// gang skifter for hvert bilde som vises, også når det samme vises på nytt, så streken øverst starter forfra.
type Serie = { rekke: Seriebilde[]; nr: number; album: string | null; gang: number }

export default function Sideramme(props: {
  merke: string
  portrett: { src: string; fokus?: string } | null
  bilder: Seriebilde[]
  deling: Deling
  children: ReactNode
}) {
  const { merke, portrett, bilder, deling } = props
  const t = useTranslations("bonde.bilder")
  const td = useTranslations("bonde.deling")
  const rot = useRef<HTMLDivElement>(null)
  const historie = useRef<HTMLDialogElement>(null)
  const delboks = useRef<HTMLDialogElement>(null)
  const albumer = useMemo(() => [...new Set(bilder.map((b) => b.album))], [bilder])

  const settTekst = useSyncExternalStore(lyttPaSett, lesSett, () => "[]")
  const sett = useMemo(() => new Set(tolkSett(settTekst)), [settTekst])

  // Inntoningen: [data-vis] får .inne første gang det kommer til syne (se blaatrykk.css). Strekene i sesongen tegnes ut.
  useEffect(() => {
    const ser = new IntersectionObserver(
      (treff) =>
        treff.forEach((t) => {
          if (t.isIntersecting) {
            t.target.classList.add("inne")
            ser.unobserve(t.target)
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    )
    rot.current?.querySelectorAll("[data-vis], .kalender, .gardslutt").forEach((e) => ser.observe(e))
    return () => ser.disconnect()
  }, [])

  // SERIEN. Et album, eller alle bildene fra stripen. Når et album er ferdig, går den videre til det neste.
  const [serie, settSerie] = useState<Serie | null>(null)
  const streker = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const startet = useRef(0)
  const resttid = useRef(VISTID)
  const holdtFra = useRef(0)
  const holdt = useRef(false)

  const videre = useCallback(
    () =>
      settSerie((s) => {
        if (!s) {
          return s
        }
        if (s.nr < s.rekke.length - 1) {
          return { ...s, nr: s.nr + 1, gang: s.gang + 1 }
        }
        const neste = s.album ? albumer[albumer.indexOf(s.album) + 1] : undefined
        return neste ? { rekke: bilder.filter((b) => b.album === neste), nr: 0, album: neste, gang: s.gang + 1 } : null
      }),
    [albumer, bilder]
  )
  const tilbake = () => settSerie((s) => s && { ...s, nr: Math.max(0, s.nr - 1), gang: s.gang + 1 })

  // Streken for bildet som vises, fylles mens det står (animasjonen i bondeside.css), og stopper når man holder inne.
  const strek = (tilstand: "running" | "paused") =>
    streker.current?.querySelector<HTMLElement>(".na i")?.style.setProperty("animation-play-state", tilstand)

  const kjor = useCallback(() => {
    clearTimeout(timer.current)
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return
    }
    strek("running")
    startet.current = Date.now()
    timer.current = window.setTimeout(videre, resttid.current)
  }, [videre])

  const stopp = () => {
    clearTimeout(timer.current)
    resttid.current -= Date.now() - startet.current
    strek("paused")
  }

  useEffect(() => {
    const dialog = historie.current
    if (!dialog) {
      return
    }
    if (!serie) {
      if (dialog.open) {
        dialog.close()
      }
      return
    }
    if (!dialog.open) {
      dialog.showModal()
    }
    if (serie.album) {
      merkSett(serie.album)
    }
    resttid.current = VISTID
    kjor()
    return () => clearTimeout(timer.current)
  }, [serie, kjor])

  // Et langt trykk stopper bare. Det skal ikke bla videre når man slipper.
  const blaHvisKort = (gjor: () => void) => () => {
    if (holdt.current) {
      holdt.current = false
      return
    }
    gjor()
  }

  const [kopiert, settKopiert] = useState<"kopier" | "kopiert" | "marker">("kopier")
  const kanDele = useSyncExternalStore(ingenEndring, harDeling, () => false)

  const kopier = async () => {
    try {
      await navigator.clipboard.writeText(deling.url)
      settKopiert("kopiert")
    } catch {
      settKopiert("marker")
    }
    setTimeout(() => settKopiert("kopier"), 2000)
  }

  const ramme = useMemo<Ramme>(
    () => ({
      apneAlbum: (album) => settSerie({ rekke: bilder.filter((b) => b.album === album), nr: 0, album, gang: 0 }),
      apneBilde: (nr, album) =>
        settSerie({ rekke: album ? bilder.filter((b) => b.album === album) : bilder, nr, album, gang: 0 }),
      apneDel: () => delboks.current?.showModal(),
      sett,
    }),
    [bilder, sett]
  )

  const vist = serie?.rekke[serie.nr]

  return (
    <Sidekontekst.Provider value={ramme}>
      <div ref={rot} style={{ display: "contents" }}>
        {props.children}
      </div>

      <dialog
        className="historie"
        ref={historie}
        aria-label={t("serie", { merke })}
        onClose={() => settSerie(null)}
        onClick={(e) => e.target === e.currentTarget && settSerie(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            videre()
          }
          if (e.key === "ArrowLeft") {
            tilbake()
          }
        }}
      >
        <div
          className="hramme"
          onPointerDown={(e) => {
            if (!(e.target as HTMLElement).closest("[data-hlukk]")) {
              holdtFra.current = Date.now()
              stopp()
            }
          }}
          onPointerUp={() => {
            holdt.current = !!holdtFra.current && Date.now() - holdtFra.current > 300
            holdtFra.current = 0
            if (serie) {
              kjor()
            }
          }}
          onPointerCancel={() => {
            holdtFra.current = 0
            if (serie) {
              kjor()
            }
          }}
        >
          <div className="hstreker" ref={streker}>
            {serie?.rekke.map((_, i) => (
              <span key={`${serie.gang}-${i}`} className={i < serie.nr ? "ferdig" : i === serie.nr ? "na" : ""}>
                <i />
              </span>
            ))}
          </div>
          <header className="hhode">
            {portrett && (
              <span className="hportrett">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={portrett.src} alt="" style={{ "--fokus": portrett.fokus } as CSSProperties} />
              </span>
            )}
            <span>
              <b>{merke}</b>
              <span>{serie?.album ?? vist?.album}</span>
            </span>
            <button type="button" className="hlukk" aria-label={t("lukk")} data-hlukk onClick={() => settSerie(null)}>
              ×
            </button>
          </header>
          {vist && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={vist.fil}
              className="hbilde"
              src={vist.fil}
              alt={vist.tekst ?? ""}
              style={{ "--fokus": vist.fokus ?? undefined } as CSSProperties}
            />
          )}
          {vist?.tekst && <p className="htekst">{vist.tekst}</p>}
          <button
            type="button"
            className="hside hforrige"
            aria-label={t("forrigeBilde")}
            onClick={blaHvisKort(tilbake)}
          />
          <button type="button" className="hside hneste" aria-label={t("nesteBilde")} onClick={blaHvisKort(videre)} />
        </div>
      </dialog>

      <dialog
        className="delboks"
        ref={delboks}
        aria-labelledby="deltittel"
        onClick={(e) => e.target === e.currentTarget && delboks.current?.close()}
      >
        <div className="inni">
          <header>
            <h2 id="deltittel">{td("tittel", { merke })}</h2>
            <button type="button" className="lukk" aria-label={td("lukk")} onClick={() => delboks.current?.close()}>
              ×
            </button>
          </header>
          <div className="forhand">
            <div className="ogkort">
              {deling.kort.bilde ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={deling.kort.bilde} alt="" style={{ "--fokus": deling.kort.fokus } as CSSProperties} />
              ) : (
                <span />
              )}
              <div className="ogtekst">
                <span className="oglogo">Blomsterkollektivet</span>
                <span className="ognavn">{merke}</span>
                <span className="ogsted">{deling.kort.sted}</span>
                {deling.kort.lapp && <span className="oglapp">{deling.kort.lapp}</span>}
              </div>
            </div>
            <div className="ogunder">
              <b>{deling.kort.overskrift}</b>
              <span>{deling.kort.vert}</span>
            </div>
          </div>
          <div className="delvalg">
            <div className="lenkefelt">
              <code>{deling.visning}</code>
              <button type="button" className="smaknapp" onClick={kopier} aria-live="polite">
                {td(kopiert)}
              </button>
            </div>
            <div className="knapper">
              {kanDele && (
                <button
                  type="button"
                  className="knapp"
                  onClick={() =>
                    navigator.share({ title: merke, text: deling.tekst, url: deling.url }).catch(() => undefined)
                  }
                >
                  {td("delVia")}
                </button>
              )}
              <a className="knapp kontur" href={deling.qr} download={deling.qrfil}>
                {td("lastNedQr")}
              </a>
            </div>
            <div className="qr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={deling.qr} alt="" />
            </div>
          </div>
          <p className="tips">{td("tips")}</p>
        </div>
      </dialog>
    </Sidekontekst.Provider>
  )
}

// Del-knappene i toppen og i snarveiene åpner deleboksen.
export function Delknapp({ className, children }: { className: string; children: ReactNode }) {
  const { apneDel } = useSideramme()
  return (
    <button type="button" className={className} onClick={apneDel} aria-haspopup="dialog">
      {children}
    </button>
  )
}
