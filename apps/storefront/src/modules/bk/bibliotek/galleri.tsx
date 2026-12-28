"use client"

import { Bilde } from "@lib/bk/typer"
import { useTranslations } from "next-intl"
import { KeyboardEvent, PointerEvent, useCallback, useEffect, useRef, useState } from "react"
import Kreditering from "./kreditering"

// GALLERIET på sortssiden (design/runde18/bibliotek-ny-sort.html). Én fast ramme for alle bildene, så ingenting hopper
// når bildet byttes: frilagte bilder står på sortens farge, foto fyller rammen. Bare bildet som vises, har src fra
// serveren. Når det står, får det neste og det forrige src, så de er klare ved trykk. Et nytt bilde vises først når det
// er dekodet, og toner inn over det gamle, som blir stående under til det nye dekker. Uten skript står det første
// bildet i rammen, og småbildene under er lenker til hvert bilde.

// Bare det galleriet viser. Alt i props havner i kildekoden til siden, så resten av bilderaden fra Medusa
// (hvem som ga tillatelsen, id-er) skal ikke hit.
export type Galleribilde = {
  bilde: Pick<Bilde, "url" | "kreditering" | "ki_generert"> & { rolle: string }
  alt: string
  // Hva bildet viser: «Stilkene», «Blomsterhodet» …
  hva: string
  frilagt: boolean
}

// Et vannrett drag på minst så mange piksler blar. Loddrett drag ruller siden (touch-action: pan-y i stilarket).
const SVEIP = 40

// Sortens farge (--t og --t2) arves fra elementet rundt.
export default function Galleri({ navn, bilder }: { navn: string; bilder: Galleribilde[] }) {
  const t = useTranslations("bibliotek.galleri")
  const n = bilder.length
  const [na, settNa] = useState(0)
  const [lastet, settLastet] = useState<ReadonlySet<number>>(() => new Set([0]))
  const bildene = useRef<(HTMLImageElement | null)[]>([])
  // Bildet galleriet er på vei til. Raske trykk regnes fra det, så tre trykk blar tre bilder, og bare det siste vises.
  const mal = useRef(0)
  const sveip = useRef<{ x: number; y: number } | null>(null)
  const sveipetTid = useRef(0)

  const last = useCallback(
    (...ider: number[]) =>
      settLastet((har) => (ider.every((i) => har.has(i)) ? har : new Set([...har, ...ider]))),
    []
  )

  // Naboene lastes når bildet som vises, står, så de ikke tar båndbredde fra det første.
  useEffect(() => {
    if (n < 2) {
      return
    }
    const img = bildene.current[na]
    const naboer = () => last((na + 1) % n, (na - 1 + n) % n)
    if (!img || img.complete) {
      naboer()
      return
    }
    img.addEventListener("load", naboer, { once: true })
    return () => img.removeEventListener("load", naboer)
  }, [na, n, last])

  const vis = useCallback(
    async (til: number) => {
      const ny = (til + n) % n
      mal.current = ny
      if (ny === na) {
        return
      }
      last(ny)
      // React setter src i neste tegning. Så dekodes bildet før det tones inn, så rammen aldri blinker tom.
      await new Promise(requestAnimationFrame)
      await bildene.current[ny]?.decode().catch(() => undefined)
      if (mal.current === ny) {
        settNa(ny)
      }
    },
    [n, na, last]
  )

  if (!n) {
    return (
      <div className="galleri">
        <div className="gramme gtom">
          <span className="utenbilde">
            <small>{t("bildeKommer")}</small>
          </span>
        </div>
      </div>
    )
  }

  const flere = n > 1
  const tast = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) {
      return
    }
    const til = { ArrowLeft: mal.current - 1, ArrowRight: mal.current + 1, Home: 0, End: n - 1 }[e.key]
    if (til === undefined) {
      return
    }
    e.preventDefault()
    vis(til)
  }
  const ned = (e: PointerEvent<HTMLDivElement>) => {
    sveip.current = { x: e.clientX, y: e.clientY }
  }
  const opp = (e: PointerEvent<HTMLDivElement>) => {
    const start = sveip.current
    sveip.current = null
    if (!start) {
      return
    }
    const dx = e.clientX - start.x
    if (Math.abs(dx) < SVEIP || Math.abs(dx) < Math.abs(e.clientY - start.y)) {
      return
    }
    sveipetTid.current = performance.now()
    vis(mal.current + (dx < 0 ? 1 : -1))
  }
  // Et sveip som startet på en pil, har alt bladd. Klikket som følger, teller ikke.
  const bla = (retning: number) => {
    if (performance.now() - sveipetTid.current > 400) {
      vis(mal.current + retning)
    }
  }
  const vist = bilder[na]

  return (
    <section className={`galleri${flere ? " flere" : ""}`} aria-label={t("navn", { navn })}>
      <div
        className="gramme"
        {...(flere && {
          tabIndex: 0,
          role: "group",
          "aria-roledescription": t("rollebeskrivelse"),
          "aria-label": t("ramme"),
          onKeyDown: tast,
          onPointerDown: ned,
          onPointerUp: opp,
          onPointerCancel: () => {
            sveip.current = null
          },
        })}
      >
        {bilder.map(({ bilde, alt, frilagt }, i) => (
          <figure
            key={bilde.url}
            className={`gbilde${frilagt ? " gfri" : ""}${bilde.rolle === "portrett" ? " gport" : ""}${i === na ? " na" : ""}`}
            aria-hidden={i === na ? undefined : true}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={(el) => {
                bildene.current[i] = el
              }}
              src={lastet.has(i) ? bilde.url : undefined}
              alt={alt}
              draggable={false}
              fetchPriority={i === 0 ? "high" : undefined}
            />
          </figure>
        ))}
        {flere && (
          <>
            <button type="button" className="gpil forrige" aria-label={t("forrige")} onClick={() => bla(-1)} />
            <button type="button" className="gpil neste" aria-label={t("neste")} onClick={() => bla(1)} />
            <p className="gteller" aria-live="polite">
              {t("teller", { nr: na + 1, antall: n })}
              <span className="bib-skjult">: {vist.hva}</span>
            </p>
          </>
        )}
      </div>
      {/* Linjen har fast høyde når et av bildene krediteres, så småbildene ikke hopper når den byttes. */}
      {bilder.some(({ bilde }) => bilde.kreditering || bilde.ki_generert) && (
        <div className="gkreditt">
          <Kreditering bilder={[{ bilde: vist.bilde, hva: vist.hva }]} />
        </div>
      )}
      {flere && (
        <ul className="gsma">
          {bilder.map(({ bilde, hva, frilagt }, i) => (
            <li key={bilde.url}>
              <a
                href={bilde.url}
                className={`gsmabilde${frilagt ? " gfri" : ""}`}
                aria-label={t("velg", { nr: i + 1, antall: n, hva })}
                aria-current={i === na ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  vis(i)
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bilde.url} alt="" loading="lazy" decoding="async" draggable={false} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
