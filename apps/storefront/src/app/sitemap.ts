import { hentDroppliste, hentSlekter } from "@lib/bk/api"
import { absolutt, droppadresse, slektsadresse, sortadresse } from "@lib/bk/nettsted"
import type { MetadataRoute } from "next"

// Blomsterkollektivets offentlige sider: forsiden, plantebiblioteket med hver slekt og hver sort,
// og droppene som vises på forsiden. Sidene fra Medusas startmal er ikke i bruk og står ikke her.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slekter, dropp] = await Promise.all([hentSlekter(), hentDroppliste()])
  // Biblioteket er endret når noe i en av slektene er endret.
  const sist = slekter.map((slekt) => slekt.updated_at).sort().at(-1)
  return [
    { url: absolutt("/") },
    { url: absolutt("/blomst"), lastModified: sist ? new Date(sist) : undefined },
    ...slekter.flatMap((slekt) => [
      { url: absolutt(slektsadresse(slekt.handle)), lastModified: new Date(slekt.updated_at) },
      ...slekt.sorter.map((sort) => ({
        url: absolutt(sortadresse(slekt.handle, sort.handle)),
        lastModified: new Date(sort.updated_at),
      })),
    ]),
    ...dropp.map((ett) => ({ url: absolutt(droppadresse(ett.handle)) })),
  ]
}
