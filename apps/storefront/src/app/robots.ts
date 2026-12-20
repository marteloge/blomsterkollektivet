import { absolutt } from "@lib/bk/nettsted"
import type { MetadataRoute } from "next"

// Kontoen, bondens sider og forhåndsvisningene er personlige. Sidene fra Medusas startmal er stengt i middleware.ts.
export default function robots(): MetadataRoute.Robots {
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
      ],
    },
    sitemap: absolutt("/sitemap.xml"),
  }
}
