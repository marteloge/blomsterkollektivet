import { Tilbud } from "@lib/bk/bondeside-typer"
import { useFormatter, useTranslations } from "next-intl"
import { CSSProperties } from "react"
import { Agendapunkt, Agendatype } from "./agenda"
import { Pil } from "./ikoner"
import { Sidedata } from "./sidedata"
import { middag } from "./tid"

// TILBUD. Det bonden tilbyr, som en meny: et rundt bilde, navnet, én linje, og hva som gjelder nå.
// Statusen regnes ut av droppene og hendelsene, så den aldri blir stående gammel. Tilbudene er åtte faste typer (id-en).
// De som har dropp eller hendelser, peker dit. Buketter, bryllup og gårdsbutikk peker til «Ta kontakt».
// Uten eget navn står standardnavnet på kundens språk.

type Status = { tekst: string; apen?: boolean } | null
type Mal = { til: string; del: string; velg?: string; type?: Agendatype }

const MAL: Record<string, Mal> = {
  plugger: { til: "#dropp", del: "dropp" },
  kurs: { til: "#skjer", del: "skjer", velg: "kurs", type: "kurs" },
  selvplukk: { til: "#skjer", del: "skjer", velg: "besok", type: "selvplukk" },
  marked: { til: "#skjer", del: "skjer", velg: "besok", type: "marked" },
  aapen_hage: { til: "#skjer", del: "skjer", velg: "besok", type: "aapen_hage" },
}
const KONTAKT: Mal = { til: "#kontakt", del: "kontakt" }

export default function Tilbudene({
  data,
  agenda,
  viste,
}: {
  data: Sidedata
  agenda: Agendapunkt[]
  viste: Set<string>
}) {
  const t = useTranslations("bonde.tilbud")
  const format = useFormatter()
  const { bonde, side } = data
  const tilbud = side.tilbud.filter((x) => x.pa)
  const dato = (d: string) => format.dateTime(middag(d), { day: "numeric", month: "long" })

  const status = (x: Tilbud): Status => {
    if (x.id === "plugger") {
      const apent = bonde.dropp.find((d) => d.status === "apent")
      if (apent) {
        return { tekst: t("apentDropp", { navn: apent.navn }), apen: true }
      }
      const kommer = bonde.dropp.find((d) => d.apner_at)
      return kommer?.apner_at
        ? { tekst: t("apner", { dato: format.dateTime(new Date(kommer.apner_at), { day: "numeric", month: "long" }) }) }
        : null
    }
    const type = MAL[x.id]?.type
    const neste = type && agenda.find((p) => p.type === type)
    return neste ? { tekst: t("neste", { dato: dato(neste.dato) }) } : null
  }

  return (
    <section className="bredde tilbud" id="tilbud" aria-labelledby="tilbudtittel">
      <h2 id="tilbudtittel" data-vis>
        {t("tittel", { merke: bonde.merke })}
      </h2>
      <p className="under" data-vis style={{ "--i": 1 } as CSSProperties}>
        {t("under", { antall: tilbud.length, navn: bonde.navn })}
      </p>
      <ul className="tilbudliste">
        {tilbud.map((x, i) => {
          const mal = MAL[x.id] ?? KONTAKT
          const lenket = viste.has(mal.del)
          const s = status(x)
          const innhold = (
            <>
              <span className="rundt">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {x.bilde && <img src={x.bilde} alt="" loading="lazy" />}
              </span>
              <h3>{x.navn || t(`navn.${x.id}`)}</h3>
              {x.tekst && <p>{x.tekst}</p>}
              {s && <span className={`chip${s.apen ? " apen" : ""}`}>{s.tekst}</span>}
              {lenket && (
                <span className="pilen">
                  <Pil />
                </span>
              )}
            </>
          )
          return (
            <li key={x.id} data-vis style={{ "--i": i % 2 } as CSSProperties}>
              {lenket ? (
                <a href={mal.til} data-velg={mal.velg}>
                  {innhold}
                </a>
              ) : (
                <div className="tilbudrad">{innhold}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
