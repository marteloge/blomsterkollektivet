import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// BILDENE I E-POSTENE (design/runde14/d). E-post viser bare bilder med full adresse, og bare PNG og JPG: WebP vises
// ikke i Outlook på Windows, og SVG virker ikke i e-post. Bildene som er våre (navnet, erteblomsten og de lyse
// utgavene til mørk modus), ligger i butikkens apps/storefront/public/epost/.

// BRYTEREN for blomsterhodene: flaten øverst i e-postene som selger bestemte blomster, og hodet ved hver ordrelinje.
// Av som standard, for retten til å vise sortsbildene (fra foredleren Danziger) er ikke avklart. EPOST_BLOMSTERBILDER=1
// slår begge på. Med bryteren av spørres det ikke etter hodene, og e-postene har ingen plass til dem. Bondens logo og
// portrett er hennes egne, og vises uansett.
export const blomsterbilder = () => process.env.EPOST_BLOMSTERBILDER === "1"

// Butikkens adresse, som storefrontUrl i medusa-config.ts og butikkadresse(container) i src/lib/folging.ts. Lest her
// fordi klossene og KOLLEKTIVET-temaet lages uten containeren.
const butikk = () => process.env.STOREFRONT_URL || "http://localhost:8000"

// Et av våre egne bilder: «navn.png» blir https://blomsterkollektivet.no/epost/navn.png.
export const epostbilde = (fil: string) => `${butikk()}/epost/${fil}`

// En adresse e-posten kan vise: full, og bare PNG eller JPG (logoen og hodene). Null ellers, så står teksten alene.
// Portrettet går gjennom sin egen rute (src/lib/epost/portrett.ts).
export function fullAdresse(url: string | null | undefined) {
  if (!url || !/\.(png|jpe?g)$/i.test(url.split(/[?#]/)[0])) {
    return null
  }
  return url.startsWith("/") ? `${butikk()}${url}` : url
}

// BLOMSTERHODET (plantebildet med rollen «portrett»). Hodene i biblioteket ligger som WebP i butikkens public/bibliotek.
// E-posten bruker en PNG-kopi på 144 px med gjennomsiktig bunn i public/epost/bibliotek, med samme sti.
// TAKET: et nytt hode i public/bibliotek må få PNG-kopien sin, ellers mangler bildet i e-posten når bryteren er på.
// Kopien lages med sharp i apps/backend:
//   sharp(fil).resize(144, 144, { fit: "contain", background: "#0000" }).png({ palette: true, quality: 90 })
// Et hode lastet opp til fillageret som PNG eller JPG brukes som det er, og et i WebP vises ikke. Neste steg er å
// lage PNG-kopien når bildet lastes opp (src/lib/bilder.ts).
export function hodeadresse(url: string) {
  const bibliotek = url.match(/^\/bibliotek\/(.+)\.webp$/)
  return bibliotek ? epostbilde(`bibliotek/${bibliotek[1]}.png`) : fullAdresse(url)
}

// En sort med hodet sitt, til blomsterflaten og ordrelinjene.
export type Blomst = { vare_id: string; navn: string; bilde: string }

type Bilderad = { url: string; rolle: string; status: string; rekkefolge: number } | null
type Varerad = {
  id: string
  type?: string
  rekkefolge?: number
  plantesort?: { navn: string; bilder: Bilderad[] } | null
} | null

const SORTFELT = [
  "plantesort.navn",
  "plantesort.bilder.url",
  "plantesort.bilder.rolle",
  "plantesort.bilder.status",
  "plantesort.bilder.rekkefolge",
]

function somBlomst(v: Varerad): Blomst[] {
  const url = (v?.plantesort?.bilder ?? [])
    .filter((b): b is NonNullable<Bilderad> => b?.status === "godkjent" && b.rolle === "portrett")
    .sort((a, b) => a.rekkefolge - b.rekkefolge)[0]?.url
  const bilde = url ? hodeadresse(url) : null
  return v?.plantesort && bilde ? [{ vare_id: v.id, navn: v.plantesort.navn, bilde }] : []
}

// Sortene med hode, enten de gitte varene (i den rekkefølgen) eller alle sortene i et dropp (i droppets rekkefølge).
// Pakker og sorter uten hode er ikke med. Tom liste uten spørring når bryteren er av.
export async function lesBlomster(
  container: MedusaContainer,
  finn: { varer: (string | null | undefined)[] } | { dropp: string }
): Promise<Blomst[]> {
  if (!blomsterbilder()) {
    return []
  }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  if ("dropp" in finn) {
    const { data } = await query.graph({
      entity: "dropp",
      fields: ["varer.id", "varer.type", "varer.rekkefolge", ...SORTFELT.map((f) => `varer.${f}`)],
      filters: { id: finn.dropp },
    })
    return ((data[0]?.varer ?? []) as Varerad[])
      .filter((v) => v?.type === "sort")
      .sort((a, b) => (a?.rekkefolge ?? 0) - (b?.rekkefolge ?? 0))
      .flatMap(somBlomst)
  }
  const ider = [...new Set(finn.varer.filter((id): id is string => !!id))]
  if (!ider.length) {
    return []
  }
  const { data } = await query.graph({ entity: "droppvare", fields: ["id", ...SORTFELT], filters: { id: ider } })
  const funnet = new Map((data as Varerad[]).flatMap(somBlomst).map((b) => [b.vare_id, b]))
  return ider.flatMap((id) => funnet.get(id) ?? [])
}
