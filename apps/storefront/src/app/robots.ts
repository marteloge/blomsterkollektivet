import { absolutt } from "@lib/bk/nettsted"
import { listRegions } from "@lib/data/regions"
import { listCountryCodes } from "@lib/util/site"
import type { MetadataRoute } from "next"

// Kontoen, bondens sider og forhåndsvisningene er personlige. Sidene fra Medusas startmal ligger under en landkode
// (/dk/...) og er ikke i bruk, og heller ikke /buy/. Landkodene er de samme som startmalen ruter etter.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const landkoder = listCountryCodes(await listRegions())
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/konto",
        "/bonde",
        "/logg-inn",
        "/ny-konto",
        "/glemt-passord",
        "/nytt-passord",
        "/forhandsvis/",
        "/buy/",
        ...landkoder.flatMap((kode) => [`/${kode}/`, `/${kode}$`]),
      ],
    },
    sitemap: absolutt("/sitemap.xml"),
  }
}
