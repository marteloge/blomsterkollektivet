import { Besokssted, Hendelse, Tilbud } from "@lib/bk/bondeside-typer"
// Vurderinger (bolk 5)
import type { Omtaler } from "@lib/bk/vurdering"
import { absolutt, NETTSTED } from "@lib/bk/nettsted"
import { getBaseURL } from "@lib/util/env"
import { hendelseside } from "@modules/bk/hendelse/adresser"
import { nesteGang } from "./agenda"
import { trygg } from "./lenker"
import { Sidedata } from "./sidedata"
import { Par } from "./sporsmal"

// STRUKTURERTE DATA for søkemotorer og KI-tjenester: siden som ProfilePage, bonden som LocalBusiness med åpningstider
// og tilbud, en Event per hendelse og spørsmålene som FAQPage. Laget av de samme dataene som tegner siden, og bare av
// delene som vises. Ingen BreadcrumbList: brødsmulene står ikke på siden.

const UKEDAG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

const OFFSET = new Intl.DateTimeFormat("en", { timeZone: "Europe/Oslo", timeZoneName: "longOffset" })

// «2027-03-13T11:00:00+01:00»: klokkeslettet i norsk tid, med forskjellen fra UTC den dagen (sommertid eller ikke).
export const tidspunkt = (dato: string, klokke: string) => {
  const sone = OFFSET.formatToParts(new Date(`${dato}T${klokke}:00Z`)).find((d) => d.type === "timeZoneName")?.value
  const forskjell = sone?.replace("GMT", "") || "+00:00"
  return `${dato}T${klokke}:00${forskjell}`
}

// En sesong som gjentas hvert år, står med den som pågår eller kommer: i år, eller neste år når årets er over.
// Går den over nyttår, slutter den året etter at den begynner.
const gyldig = (s: Besokssted, idag: string) => {
  if (!s.sesong_fra || !s.sesong_til) {
    return {}
  }
  if (!s.hvert_aar) {
    return { validFrom: s.sesong_fra, validThrough: s.sesong_til }
  }
  const fra = s.sesong_fra.slice(5)
  const til = s.sesong_til.slice(5)
  const iAar = Number(idag.slice(0, 4))
  // Pågår en sesong over nyttår fortsatt, begynte den i fjor.
  const aar = til < fra && idag.slice(5) <= til ? iAar - 1 : `${iAar}-${til}` < idag && til >= fra ? iAar + 1 : iAar
  return { validFrom: `${aar}-${fra}`, validThrough: `${til < fra ? aar + 1 : aar}-${til}` }
}

const VALUTA: Record<string, string> = { NO: "NOK", SE: "SEK", DK: "DKK" }

export const lagStrukturert = (p: {
  data: Sidedata
  sti: string
  tittel: string
  tilbud: Tilbud[]
  steder: Besokssted[]
  hendelser: Hendelse[]
  sporsmal: Par[]
  omtaler: Omtaler | null
}) => {
  const { data, sti, tittel, tilbud, steder, hendelser, sporsmal, omtaler } = p
  const { bonde, sted, ingress, portrett, na } = data
  const url = absolutt(sti)
  const id = `${url}#bonde`
  // Bøndene er i Norge, Sverige eller Danmark. Prisen på et kurs er tekst bonden skriver, i landets valuta.
  const adresse = { "@type": "PostalAddress", addressLocality: sted, addressCountry: bonde.land || "NO" }
  const valuta = VALUTA[bonde.land] ?? "NOK"
  const profiler = [
    bonde.instagram && `https://www.instagram.com/${bonde.instagram}/`,
    trygg(bonde.facebook),
    trygg(bonde.nettside),
  ].filter((lenke): lenke is string => !!lenke)

  return {
    "@graph": [
      { "@type": "ProfilePage", "@id": url, url, name: tittel, mainEntity: { "@id": id } },
      {
        "@type": "LocalBusiness",
        "@id": id,
        name: bonde.merke,
        legalName: bonde.firmanavn ?? undefined,
        url,
        description: ingress || undefined,
        image: portrett ? absolutt(portrett.src) : undefined,
        founder: { "@type": "Person", name: bonde.navn },
        email: bonde.epost ?? undefined,
        identifier: bonde.orgnr
          ? { "@type": "PropertyValue", propertyID: "Organisasjonsnummer", value: bonde.orgnr }
          : undefined,
        parentOrganization: { "@type": "Organization", name: NETTSTED, url: new URL("/", getBaseURL()).toString() },
        address: adresse,
        sameAs: profiler.length ? profiler : undefined,
        openingHoursSpecification: steder.length
          ? steder.map((s) => ({
              "@type": "OpeningHoursSpecification",
              name: s.navn,
              dayOfWeek: s.dager.map((d) => UKEDAG[d]),
              opens: s.fra,
              closes: s.til,
              ...gyldig(s, na.dato),
            }))
          : undefined,
        makesOffer: tilbud.length
          ? tilbud.map((x) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: x.navn, description: x.tekst || undefined },
            }))
          : undefined,
        // OMTALENE (bolk 5): bare ekte omtaler fra kunder som har betalt, de samme som står på siden, og ingen valgt ut.
        // Snittet og antallet gjelder alle omtalene på siden, og forfatteren er bare fornavnet. Google viser vanligvis
        // ikke stjerner for omtaler en bedrift viser om seg selv («self-serving»). Her samler Blomsterkollektivet inn
        // omtalene, og bonden kan ikke velge eller skjule dem. Merkingen er riktig uansett, og bryter ingen regler
        // om stjernene ikke vises.
        aggregateRating:
          omtaler && omtaler.antall && omtaler.snitt
            ? {
                "@type": "AggregateRating",
                ratingValue: omtaler.snitt,
                reviewCount: omtaler.antall,
                bestRating: 5,
                worstRating: 1,
              }
            : undefined,
        review: omtaler?.omtaler.length
          ? omtaler.omtaler.slice(0, 10).map((o) => ({
              "@type": "Review",
              reviewBody: o.tekst || undefined,
              datePublished: o.dato.slice(0, 10),
              author: { "@type": "Person", name: o.navn.split(",")[0] },
              reviewRating: { "@type": "Rating", ratingValue: o.stjerner, bestRating: 5, worstRating: 1 },
            }))
          : undefined,
      },
      ...hendelser.flatMap((h) => {
        const dato = nesteGang(h, na.dato)
        if (!dato) {
          return []
        }
        const pris = h.pris ? /\d+/.exec(h.pris.replace(/\s/g, ""))?.[0] ?? "0" : null
        // Kurset og selvplukken har egne sider. Der står hele hendelsen.
        const egen = hendelseside(bonde.handle, h)
        return [
          {
            "@type": "Event",
            name: h.tittel,
            url: egen ? absolutt(egen) : undefined,
            description: h.tekst ?? undefined,
            startDate: h.fra ? tidspunkt(dato, h.fra) : dato,
            endDate: h.til ? tidspunkt(dato, h.til) : undefined,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            location: {
              "@type": "Place",
              name: h.sted === "annet" && h.sted_tekst ? h.sted_tekst : `${bonde.merke}, ${sted}`,
              address: adresse,
            },
            organizer: { "@id": id },
            image: h.bilde ? absolutt(h.bilde) : undefined,
            offers: pris
              ? {
                  "@type": "Offer",
                  price: pris,
                  priceCurrency: valuta,
                  url: trygg(h.lenke) ?? (egen ? absolutt(egen) : `${url}#skjer`),
                }
              : undefined,
          },
        ]
      }),
      ...(sporsmal.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: sporsmal.map((s) => ({
                "@type": "Question",
                name: s.sp,
                acceptedAnswer: { "@type": "Answer", text: s.svar },
              })),
            },
          ]
        : []),
    ],
  }
}
