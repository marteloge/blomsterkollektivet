"use client"

import { useTranslations } from "next-intl"
import { CSSProperties, useRef, useState } from "react"
import { Pil, PilTilbake } from "./ikoner"
import { Seriebilde, useSideramme } from "./sideramme"

// BILDESERIEN. Bondens egne bilder fra gården, som ruller sidelengs. Et trykk på et bilde åpner det i serien over
// hele skjermen. Hvert tredje bilde står liggende, og annethvert litt lavere, som lagt ut på et bord.
// Med mer enn ett album kan stripen vise ett album om gangen. Serien går da gjennom det albumet.
export default function Bilder({ merke, bilder }: { merke: string; bilder: Seriebilde[] }) {
  const t = useTranslations("bonde.bilder")
  const { apneBilde } = useSideramme()
  const stripe = useRef<HTMLUListElement>(null)
  const albumer = [...new Set(bilder.map((b) => b.album))]
  const [album, settAlbum] = useState<string | null>(null)
  const viste = album ? bilder.filter((b) => b.album === album) : bilder
  const velg = (valgt: string | null) => {
    settAlbum(valgt)
    stripe.current?.scrollTo({ left: 0 })
  }
  const bla = (retning: number) =>
    stripe.current?.scrollBy({ left: retning * stripe.current.clientWidth * 0.8, behavior: "smooth" })

  return (
    <section className="bildeserie" id="bilder" aria-labelledby="bildertittel">
      <div className="bredde serietopp">
        <div>
          <h2 id="bildertittel" data-vis>
            {t("tittel")}
          </h2>
          <p className="under" data-vis style={{ "--i": 1 } as CSSProperties}>
            {t("under", { merke })}
          </p>
        </div>
        <div className="serievalg" data-vis style={{ "--i": 2 } as CSSProperties}>
          {albumer.length > 1 && (
            <div className="filtre" role="group" aria-label={t("album")}>
              <button type="button" aria-pressed={album === null} onClick={() => velg(null)}>
                {t("alle")}
              </button>
              {albumer.map((a) => (
                <button key={a} type="button" aria-pressed={album === a} onClick={() => velg(a)}>
                  {a}
                </button>
              ))}
            </div>
          )}
          <div className="piler">
            <button type="button" className="pil" aria-label={t("forrige")} onClick={() => bla(-1)}>
              <PilTilbake />
            </button>
            <button type="button" className="pil" aria-label={t("flere")} onClick={() => bla(1)}>
              <Pil />
            </button>
          </div>
        </div>
      </div>
      <ul className="stripe" ref={stripe}>
        {viste.map((b, i) => (
          <li key={`${b.fil}-${i}`} style={{ "--i": i } as CSSProperties}>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={b.tekst ? `${b.album}: ${b.tekst}` : b.album}
              onClick={() => apneBilde(i, album)}
            >
              <span className={`ramme${i % 3 === 1 ? " bred" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.fil} alt="" loading="lazy" style={{ "--fokus": b.fokus ?? undefined } as CSSProperties} />
              </span>
              <span className="bildetekst">
                <em>{b.album}</em>
                {b.tekst}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
