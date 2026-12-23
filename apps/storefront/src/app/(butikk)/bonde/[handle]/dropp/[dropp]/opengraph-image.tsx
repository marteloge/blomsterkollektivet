import { hentDropp } from "@lib/bk/api"
import { FARGER, hentBilde, lagDelingsbilde, STORRELSE } from "@lib/bk/delingsbilde"
import { NETTSTED } from "@lib/bk/nettsted"
import { merkene } from "@modules/bk/felles/bondemerke"
import { getFormatter, getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

// DELINGSBILDET for droppet: toppbildet til droppet, ellers bildet til bonden. Navnet på droppet, bonden og stedet,
// og fristen eller når det åpner. I butikkens farger, som droppsiden. Teksten er på språket lenken åpnes på.

export const size = STORRELSE
export const contentType = "image/png"
export const alt = NETTSTED

export default async function Delingsbilde({ params }: { params: Promise<{ handle: string; dropp: string }> }) {
  const dropp = await hentDropp((await params).dropp)
  if (!dropp) {
    notFound()
  }
  const [t, format, toppbilde] = await Promise.all([
    getTranslations("forside.droppliste"),
    getFormatter(),
    hentBilde(dropp.toppbilde?.url),
  ])
  // Toppbildet kan være WebP, som ikke kan tegnes. Da brukes bondens bilde.
  const bonde = dropp.bonde
  const bilde = toppbilde ?? (await hentBilde(bonde?.bilde))
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })
  const lapp =
    dropp.status === "apent"
      ? dropp.frist_at
        ? `${t("bestillInnen")} ${dato(dropp.frist_at)}`
        : t("apentNa")
      : dropp.status === "kommer" || dropp.status === "planlagt"
        ? dropp.apner_at
          ? `${t("apner")} ${dato(dropp.apner_at)}`
          : t("kommer")
        : null

  return lagDelingsbilde({
    farger: FARGER,
    bilde,
    fokus: toppbilde ? dropp.toppbilde?.fokus : bonde?.bilde_fokus,
    forbokstav: dropp.navn.slice(0, 1),
    overskrift: dropp.navn,
    // Har droppet medbønder, står alle merkene, og ikke stedet til den ene.
    linje: !bonde
      ? ""
      : dropp.medbonder.length
        ? merkene(format, [bonde, ...dropp.medbonder])
        : [bonde.merke, bonde.sted].filter(Boolean).join(" · "),
    lapp,
  })
}
