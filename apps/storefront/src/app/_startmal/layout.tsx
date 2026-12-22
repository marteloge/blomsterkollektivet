// MEDUSAS STARTMAL, STENGT. Mappen starter med «_», og da lager Next ingen adresser av noe her inne: sidene under
// /<landkode>/..., /ucp/..., /.well-known/ucp, /buy/... og /api/payment-return gir 404. De ble aldri brukt i Blomsterkollektivet og var
// stengt for søkemotorene. Vi sender dem ikke til forsiden, for en videresending av sider som ikke finnes, regnes
// som en skjult 404 av søkemotorene. Koden står igjen fordi kassen skal bygge på deler av den (src/modules/checkout).
import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="light">
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body>
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
