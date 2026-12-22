import { absolutt } from "@lib/bk/nettsted"
import type { MetadataRoute } from "next"

// Kontoen, bondens admin og forhåndsvisningene er personlige. Bøndene (/bonde og /bonde/<bonde>) er åpne.
// Regelen er et prefiks: «/bonde» ville også stengt bøndenes sider, og «/konto» stenger alt under kontoen.
// Sidene fra Medusas startmal finnes ikke lenger (app/_startmal), så de trenger ingen regel.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/konto",
        "/admin",
        "/logg-inn",
        "/ny-konto",
        "/glemt-passord",
        "/nytt-passord",
        "/forhandsvis/",
        // Samtalene fra e-posten: adressen er nøkkelen.
        "/samtale/",
      ],
    },
    sitemap: absolutt("/sitemap.xml"),
  }
}
