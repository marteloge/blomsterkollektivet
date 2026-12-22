import { hentBondesideOffentlig } from "@lib/bk/api"
import { FARGER, hentBilde, lagDelingsbilde, STORRELSE } from "@lib/bk/delingsbilde"
import { NETTSTED } from "@lib/bk/nettsted"
import { fokus } from "@modules/bk/bondeside/lenker"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

// DELINGSBILDET for bondens side: bildet hennes, navnet, tittelen og stedet, og «Åpent dropp: Scoop» når hun har et
// åpent dropp. I fargene hun har valgt for siden. Teksten er på språket lenken åpnes på.

export const size = STORRELSE
export const contentType = "image/png"
export const alt = NETTSTED

const FARGE = /^#[0-9a-f]{6}$/i

export default async function Delingsbilde({ params }: { params: Promise<{ handle: string }> }) {
  const bonde = await hentBondesideOffentlig((await params).handle)
  if (!bonde) {
    notFound()
  }
  const { topp, utseende } = bonde.side
  const [t, bilde] = await Promise.all([getTranslations("bonde.deling"), hentBilde(topp.bilde?.fil ?? bonde.bilde)])
  // Fargene er sjekket av Medusa, men en farge som ikke kan tegnes, gir butikkens i stedet.
  const farger = Object.fromEntries(
    Object.entries(FARGER).map(([navn, standard]) => {
      const valgt = utseende.farger[navn as keyof typeof FARGER]
      return [navn, FARGE.test(valgt) ? valgt : standard]
    })
  ) as typeof FARGER
  const apent = bonde.dropp.find((d) => d.status === "apent")

  return lagDelingsbilde({
    farger,
    bilde,
    fokus: topp.bilde ? fokus(topp.bilde.fokus) : bonde.bilde_fokus,
    forbokstav: topp.initialer || bonde.merke.slice(0, 1),
    overskrift: bonde.merke,
    linje: [topp.tittel, topp.sted || bonde.sted].filter(Boolean).join(" · "),
    lapp: apent ? t("apentDropp", { navn: apent.navn }) : null,
  })
}
