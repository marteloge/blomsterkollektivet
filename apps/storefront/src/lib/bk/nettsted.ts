import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"

// Adressene og delingsdataene til Blomsterkollektivets egne sider.

export const NETTSTED = "Blomsterkollektivet"

// Fulle adresser for kanoniske lenker, delingskort, strukturerte data, nettstedskartet og llms.txt.
// Bygges fra samme grunnadresse som metadataBase i app/(butikk)/layout.tsx.
export const absolutt = (sti: string) => new URL(sti, getBaseURL()).toString()

export const slektsadresse = (slekt: string) => `/blomst/${slekt}`
export const sortadresse = (slekt: string, sort: string) => `/blomst/${slekt}/${sort}`
export const droppadresse = (dropp: string) => `/dropp/${dropp}`

// Next.js slår ikke sammen openGraph fra layouten og siden: sidens openGraph erstatter hele layoutens.
// Derfor står de faste feltene her, og hver side tar dem med.
export const DELING = { siteName: NETTSTED, locale: "nb_NO", type: "website" } as const

type Side = {
  tittel: string
  beskrivelse: string
  sti: string
  bilde?: { url: string; alt: string } | null
}

export const sidedata = ({ tittel, beskrivelse, sti, bilde }: Side): Metadata => ({
  title: tittel,
  description: beskrivelse,
  alternates: { canonical: absolutt(sti) },
  openGraph: {
    ...DELING,
    title: tittel,
    description: beskrivelse,
    url: absolutt(sti),
    images: bilde ? [{ url: absolutt(bilde.url), alt: bilde.alt }] : undefined,
  },
})
