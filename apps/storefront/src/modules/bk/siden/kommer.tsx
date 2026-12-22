"use client"

import { Kommende, KOMMENDE } from "@lib/bk/kommende"
import { settOnske } from "@lib/bk/siden"
import { useTranslations } from "next-intl"
import { CSSProperties, useEffect, useState, useTransition } from "react"
import { Ikon } from "./ikoner"

// MER DU KAN TILBY: det som ikke finnes ennå, tydelig merket «Kommer». Kortene kan ikke redigeres: ingen håndtak,
// ingen bryter, stiplet kant. «Jeg vil ha dette» forteller oss hva bøndene vil ha først: ønsket lagres på bonden i
// Medusa (/store/bonde/onsker), og administrator ser tallene under «Ønsker» i Medusa-admin.

// Tilbudene som får bestilling på siden når det kommer, etter id-en på tilbudet.
export const KOMMER_FOR: Record<string, Kommende | undefined> = {
  selvplukk: "selvplukk",
  kurs: "kurs",
  aapen_hage: "aapen_hage",
  buketter: "buketter",
}

const MOTIV: Record<Kommende, string> = {
  selvplukk: "/blaatrykk/blomster/saks.svg",
  kurs: "/blaatrykk/plugg/blomst-1.svg",
  aapen_hage: "/blaatrykk/blomster/kosmos.svg",
  buketter: "/blaatrykk/snittblomster/georgine-hode.svg",
  butikker: "/blaatrykk/snittblomster/tulipan.svg",
}

type Props = { vist: { id: Kommende; nr: number } | null; start: Kommende[] }

export default function Kommer({ vist, start }: Props) {
  const t = useTranslations("admin.siden.kommer")
  // Ønskene slik Medusa har dem. Knappen viser «Notert» først når svaret er kommet.
  const [onsker, settOnsker] = useState(start)
  const [feil, settFeil] = useState<{ id: Kommende; tekst: string } | null>(null)
  const [venter, settVenter] = useState<Kommende | null>(null)
  const [, startLagring] = useTransition()

  // Lenken fra tilbudene: kortet rulles fram og vises et øyeblikk.
  useEffect(() => {
    if (!vist) {
      return
    }
    const kort = document.getElementById(`siden-kommer-${vist.id}`)
    if (!kort) {
      return
    }
    const rolig = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    kort.scrollIntoView({ block: "center", behavior: rolig ? "auto" : "smooth" })
    kort.focus({ preventScroll: true })
    kort.classList.remove("vist")
    void kort.offsetWidth
    kort.classList.add("vist")
  }, [vist])

  const veksle = (id: Kommende) => {
    settVenter(id)
    settFeil(null)
    startLagring(async () => {
      const svar = await settOnske(id, !onsker.includes(id))
      if ("feil" in svar) {
        settFeil({ id, tekst: svar.feil })
      } else {
        settOnsker(svar.onsker)
      }
      settVenter(null)
    })
  }

  return (
    <section className="merkommer" aria-labelledby="siden-kommertittel">
      <h2 id="siden-kommertittel">{t("tittel")}</h2>
      <p className="kommeringress">{t("ingress")}</p>
      <ul className="kommerliste">
        {KOMMENDE.map((id) => {
          const vil = onsker.includes(id)
          return (
            <li className="kommende" id={`siden-kommer-${id}`} tabIndex={-1} key={id}>
              <span className="kommermotiv" style={{ "--motiv": `url("${MOTIV[id]}")` } as CSSProperties} aria-hidden="true" />
              <div>
                <h3>{t(`${id}.tittel`)}</h3>
                <span className="kommerlapp">{t("lapp")}</span>
                <p>{t(`${id}.tekst`)}</p>
                <button
                  type="button"
                  className="vilha"
                  aria-pressed={vil}
                  aria-describedby={`siden-vil-${id}`}
                  aria-busy={venter === id}
                  disabled={venter !== null}
                  onClick={() => veksle(id)}
                >
                  {vil ? <Ikon.hake /> : null}
                  {vil ? t("vilHa") : t("jegVil")}
                </button>
                <p className="vilantall" id={`siden-vil-${id}`} aria-live="polite">
                  {feil?.id === id ? feil.tekst : vil ? t("notert") : ""}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
