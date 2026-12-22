import { hentDroppliste, hentSlekter } from "@lib/bk/api"
import { absolutt, bondeadresse, droppadresse, slektsadresse, sortadresse } from "@lib/bk/nettsted"
import type { MetadataRoute } from "next"

// Blomsterkollektivets offentlige sider: forsiden, plantebiblioteket med hver slekt og hver sort,
// droppene som vises på forsiden, listen over bøndene og sidene til bøndene bak droppene. Sidene fra Medusas startmal er ikke i bruk og står ikke her.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slekter, dropp] = await Promise.all([hentSlekter(), hentDroppliste()])
  // Biblioteket er endret når noe i en av slektene er endret.
  const sist = slekter.map((slekt) => slekt.updated_at).sort().at(-1)
  return [
    { url: absolutt("/") },
    { url: absolutt("/om-oss") },
    { url: absolutt("/for-bonder") },
    { url: absolutt("/blomst"), lastModified: sist ? new Date(sist) : undefined },
    ...slekter.flatMap((slekt) => [
      { url: absolutt(slektsadresse(slekt.handle)), lastModified: new Date(slekt.updated_at) },
      ...slekt.sorter.map((sort) => ({
        url: absolutt(sortadresse(slekt.handle, sort.handle)),
        lastModified: new Date(sort.updated_at),
      })),
    ]),
    { url: absolutt("/dropp") },
    ...dropp.map((ett) => ({ url: absolutt(droppadresse(ett.handle)) })),
    { url: absolutt("/bonde") },
    // Forespørselen: søkemotorene ser trinn 1 (docs/sidekart.md).
    { url: absolutt("/foresporsel") },
    // Bare godkjente bønder har dropp i butikken. En bonde uten dropp har en side, men lite å vise fram ennå.
    ...[...new Set(dropp.flatMap((ett) => (ett.bonde ? [ett.bonde.handle] : [])))].map((bonde) => ({
      url: absolutt(bondeadresse(bonde)),
    })),
  ]
}
