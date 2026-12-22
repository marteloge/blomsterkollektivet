import { Sprak } from "@i18n/sprak"
import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { getLocale } from "next-intl/server"

// Adressene og delingsdataene til Blomsterkollektivets egne sider.

export const NETTSTED = "Blomsterkollektivet"

// Fulle adresser for kanoniske lenker, delingskort, strukturerte data, nettstedskartet og llms.txt.
// Bygges fra samme grunnadresse som metadataBase i app/(butikk)/layout.tsx.
export const absolutt = (sti: string) => new URL(sti, getBaseURL()).toString()

export const slektsadresse = (slekt: string) => `/blomst/${slekt}`
export const sortadresse = (slekt: string, sort: string) => `/blomst/${slekt}/${sort}`
export const droppadresse = (dropp: string) => `/dropp/${dropp}`
export const bondeadresse = (bonde: string) => `/bonde/${bonde}`

// Next.js slår ikke sammen openGraph fra layouten og siden: sidens openGraph erstatter hele layoutens.
// Derfor står de faste feltene her, og hver side tar dem med.
// Språket på delingskortet følger språket siden vises på.
const DELINGSSPRAK: Record<Sprak, string> = { nb: "nb_NO", sv: "sv_SE", da: "da_DK", en: "en_GB" }

export const deling = async () =>
  ({ siteName: NETTSTED, locale: DELINGSSPRAK[(await getLocale()) as Sprak], type: "website" }) as const

type Side = {
  tittel: string
  beskrivelse: string
  sti: string
  bilde?: { url: string; alt: string } | null
}

export const sidedata = async ({ tittel, beskrivelse, sti, bilde }: Side): Promise<Metadata> => ({
  title: tittel,
  description: beskrivelse,
  alternates: { canonical: absolutt(sti) },
  openGraph: {
    ...(await deling()),
    title: tittel,
    description: beskrivelse,
    url: absolutt(sti),
    // Uten bilde står nøkkelen ikke med i det hele tatt: en tom «images» tar bort delingsbildet fra
    // opengraph-image.tsx (bondens side og droppet).
    ...(bilde ? { images: [{ url: absolutt(bilde.url), alt: bilde.alt }] } : {}),
  },
})
