import { Besokssted } from "@lib/bk/bondeside-typer"
import { getFormatter, getTranslations } from "next-intl/server"
import { CSSProperties } from "react"
import { Agendapunkt } from "./agenda"
import { apningstekst } from "./apningstekst"
import { Sidedata } from "./sidedata"
import { middag } from "./tid"

// SPØRSMÅL OG SVAR. Bondens egne spørsmål først, så svarene som lages av det hun har fylt ut: droppene, åpningstidene og
// kursene. De samme står som FAQPage i de strukturerte dataene.

export type Par = { sp: string; svar: string }

export async function lagSporsmal(data: Sidedata, agenda: Agendapunkt[], steder: Besokssted[]): Promise<Par[]> {
  const t = await getTranslations("bonde.sporsmal")
  const tb = await getTranslations("bonde.besok")
  const format = await getFormatter()
  const { bonde, side, sprak } = data
  const { dager, tid, sesong } = apningstekst(tb, format, sprak)
  const dato = (tidspunkt: string) => format.dateTime(new Date(tidspunkt), { day: "numeric", month: "long" })

  const egne = side.sporsmal.egne.filter((p) => p.sp && p.svar).map(({ sp, svar }) => ({ sp, svar }))
  const dropp = bonde.dropp.length ? [{ sp: t("dropp.sp", { merke: bonde.merke }), svar: t("dropp.svar") }] : []
  const apne = bonde.dropp
    .filter((d) => d.status === "apent")
    .map((d) => ({
      sp: t("sendes.sp", { navn: d.navn }),
      svar:
        d.fase === "sluttsalg" && d.stenger_at
          ? t("sendes.svarSluttsalg", { sendes: d.sendes, stenger: dato(d.stenger_at) })
          : d.frist_at
            ? t("sendes.svarFrist", { sendes: d.sendes, frist: dato(d.frist_at) })
            : t("sendes.svar", { sendes: d.sendes }),
    }))
  const besok = steder.length
    ? [
        {
          sp: t("besok.sp"),
          svar: [
            ...steder.map((s) => t("besok.sted", { sted: s.navn, dager: dager(s), tid: tid(s), sesong: sesong(s) })),
            side.besok.avtale,
          ]
            .filter(Boolean)
            .join(" "),
        },
      ]
    : []
  const kurs = agenda.filter((p) => p.type === "kurs").slice(0, 3)
  const kurssvar = kurs.length
    ? [
        {
          sp: t("kurs.sp", { merke: bonde.merke }),
          svar: t("kurs.svar", {
            kurs: format.list(
              kurs.map((k) => `${k.tittel} (${format.dateTime(middag(k.dato), { day: "numeric", month: "long" })})`),
              { type: "conjunction" }
            ),
          }),
        },
      ]
    : []
  return [
    ...egne,
    ...dropp,
    ...apne,
    ...besok,
    ...kurssvar,
    { sp: t("selger.sp"), svar: t("selger.svar", { merke: bonde.merke, navn: bonde.navn }) },
    { sp: t("plugg.sp"), svar: t("plugg.svar") },
  ]
}

export async function Sporsmal({ merke, par }: { merke: string; par: Par[] }) {
  const t = await getTranslations("bonde.sporsmal")
  return (
    <section className="bredde sporsmal" id="sporsmal" aria-labelledby="sporsmaltittel">
      <div>
        <h2 id="sporsmaltittel" data-vis>
          {t("tittel")}
        </h2>
        <p className="under" data-vis style={{ "--i": 1 } as CSSProperties}>
          {t("under", { merke })}
        </p>
      </div>
      <div data-vis style={{ "--i": 1 } as CSSProperties}>
        {par.map((p, i) => (
          <details key={i} open={i === 0}>
            <summary>{p.sp}</summary>
            <p>{p.svar}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
