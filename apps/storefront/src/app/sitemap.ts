import { hentBonder, hentDroppliste, hentSlekter } from "@lib/bk/api"
import { absolutt, bondeadresse, droppadresse, slektsadresse, sortadresse } from "@lib/bk/nettsted"
import { erProvebonde, erProvedropp } from "@lib/bk/prove"
import { kursadresse, selvplukkadresse } from "@modules/bk/hendelse/adresser"
import { finnKurs, finnSelvplukk, hentBonde } from "@modules/bk/hendelse/felles"
import type { MetadataRoute } from "next"

// Blomsterkollektivets offentlige sider: forsiden, plantebiblioteket med hver slekt og hver sort, droppene, alle
// godkjente bønder med kursene og selvplukket sitt, og sidene om vilkår og personvern. Sidene fra Medusas startmal er
// ikke i bruk og står ikke her. Kurs og selvplukk står bare her når de har en gang igjen, slik sidene selv svarer 404
// ellers. Prøvebønder og prøvedropp (lib/bk/prove.ts) står ikke her: de er ikke salg, og skal ikke i søkemotorene.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slekter, alleDropp, alleBonder] = await Promise.all([hentSlekter(), hentDroppliste(), hentBonder()])
  const dropp = alleDropp.filter((ett) => !erProvedropp(ett))
  const bonder = alleBonder.filter((bonde) => !erProvebonde(bonde.handle))
  // Én henting per bonde. Taket: med flere hundre bønder bør backend gi alle kursene i ett kall.
  const sider = await Promise.all(bonder.map((bonde) => hentBonde(bonde.handle).catch(() => null)))
  // Biblioteket er endret når noe i en av slektene er endret.
  const sist = slekter.map((slekt) => slekt.updated_at).sort().at(-1)
  return [
    { url: absolutt("/") },
    { url: absolutt("/om-oss") },
    { url: absolutt("/for-bonder") },
    { url: absolutt("/priser") },
    { url: absolutt("/blomst"), lastModified: sist ? new Date(sist) : undefined },
    ...slekter.flatMap((slekt) => [
      { url: absolutt(slektsadresse(slekt.handle)), lastModified: new Date(slekt.updated_at) },
      ...slekt.sorter.map((sort) => ({
        url: absolutt(sortadresse(slekt.handle, sort.handle)),
        lastModified: new Date(sort.updated_at),
      })),
    ]),
    { url: absolutt("/dropp") },
    ...dropp.flatMap((ett) => (ett.bonde ? [{ url: absolutt(droppadresse(ett.bonde.handle, ett.handle)) }] : [])),
    { url: absolutt("/bonde") },
    // Forespørselen: søkemotorene ser trinn 1 (docs/sidekart.md).
    { url: absolutt("/foresporsel") },
    ...sider.flatMap((side) => {
      if (!side) return []
      const handle = side.handle
      const kurs = side.hendelser.filter((h) => h.type === "kurs" && finnKurs(side, h.handle))
      return [
        { url: absolutt(bondeadresse(handle)) },
        ...kurs.map((h) => ({ url: absolutt(kursadresse(handle, h.handle)) })),
        ...(finnSelvplukk(side).length ? [{ url: absolutt(selvplukkadresse(handle)) }] : []),
      ]
    }),
    { url: absolutt("/vilkar") },
    { url: absolutt("/personvern") },
    { url: absolutt("/vilkar-for-bonder") },
  ]
}
