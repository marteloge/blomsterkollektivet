import { BondesideOffentlig, hentBondesideOffentlig } from "@lib/bk/api"
import { Hendelse } from "@lib/bk/bondeside-typer"
import { absolutt, bondeadresse, NETTSTED } from "@lib/bk/nettsted"
import { getBaseURL } from "@lib/util/env"
import { nesteGang } from "@modules/bk/bondeside/agenda"
import { tidspunkt } from "@modules/bk/bondeside/strukturert"
import { iOslo, klokke, middag } from "@modules/bk/bondeside/tid"
import { Pameldingsgang } from "@modules/bk/pamelding/ganger"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"
import { cache } from "react"

// Det kurssiden og selvplukksiden har felles: bonden hentes én gang per visning, og datoene og de strukturerte
// dataene lages likt. Hendelsene fra Medusa er bare de som ikke er passert eller slettet (lesHendelser).

export const hentBonde = cache((handle: string) => hentBondesideOffentlig(handle))

// Kurset med denne adressen, når det har en gang igjen. Et passert eller slettet kurs finnes ikke (404).
export const finnKurs = (bonde: BondesideOffentlig, kurs: string) =>
  bonde.hendelser.find((h) => h.type === "kurs" && h.handle === kurs && nesteGang(h, iOslo().dato)) ?? null

// Selvplukkdagene som har en gang igjen.
export const finnSelvplukk = (bonde: BondesideOffentlig) =>
  bonde.hendelser.filter((h) => h.type === "selvplukk" && nesteGang(h, iOslo().dato))

export const stedFor = (bonde: BondesideOffentlig, h: Hendelse) =>
  h.sted === "annet" && h.sted_tekst
    ? h.sted_tekst
    : [bonde.merke, bonde.side.topp.sted || bonde.sted].filter(Boolean).join(", ")

// Datoene i ord: «Lørdag 13. mars» og «kl. 10.00–14.00».
export async function datotekster() {
  const ts = await getTranslations("bonde.skjer")
  const format = await getFormatter()
  const sprak = await getLocale()
  const dag = (dato: string) => {
    const tekst = format.dateTime(middag(dato), { weekday: "long", day: "numeric", month: "long" })
    return tekst.charAt(0).toLocaleUpperCase(sprak) + tekst.slice(1)
  }
  const tid = (h: Hendelse) =>
    h.fra && h.til
      ? ts("kl", { fra: klokke(h.fra, sprak), til: klokke(h.til, sprak) })
      : h.fra
        ? ts("klFra", { fra: klokke(h.fra, sprak) })
        : null
  return { dag, tid }
}

const VALUTA: Record<string, string> = { NO: "NOK", SE: "SEK", DK: "DKK" }

// Én Event per gang (Google vil ha hver dato for seg), med ledige plasser som availability.
export function lagEventer(bonde: BondesideOffentlig, h: Hendelse, ganger: Pameldingsgang[], url: string) {
  const bondeurl = absolutt(bondeadresse(bonde.handle))
  const pris = h.pris ? (/\d+/.exec(h.pris.replace(/\s/g, ""))?.[0] ?? "0") : null
  const adresse = {
    "@type": "PostalAddress",
    addressLocality: bonde.side.topp.sted || bonde.sted,
    addressCountry: bonde.land || "NO",
  }
  return ganger.map((g) => ({
    "@type": "Event",
    name: h.tittel,
    url,
    description: h.tekst ?? undefined,
    startDate: h.fra ? tidspunkt(g.dato, h.fra) : g.dato,
    endDate: h.til ? tidspunkt(g.dato, h.til) : undefined,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: stedFor(bonde, h), address: adresse },
    organizer: { "@type": "LocalBusiness", "@id": `${bondeurl}#bonde`, name: bonde.merke, url: bondeurl },
    image: h.bilde ? absolutt(h.bilde) : undefined,
    offers: {
      "@type": "Offer",
      url,
      price: pris ?? "0",
      priceCurrency: VALUTA[bonde.land] ?? "NOK",
      availability: g.ledige === 0 ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
    },
  }))
}

// Brødsmulene: kollektivet, bonden og siden.
export const lagSmuler = (bonde: BondesideOffentlig, navn: string, url: string) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: NETTSTED, item: new URL("/", getBaseURL()).toString() },
    { "@type": "ListItem", position: 2, name: bonde.merke, item: absolutt(bondeadresse(bonde.handle)) },
    { "@type": "ListItem", position: 3, name: navn, item: url },
  ],
})
