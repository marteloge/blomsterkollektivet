import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { NextIntlClientProvider } from "next-intl"
import { getLocale } from "next-intl/server"
import { Gloock, Manrope } from "next/font/google"
import "styles/innebygd.css"

// WIDGETENE: delene bonden bygger inn på sin egen nettside (/innebygd/<bonde>/...), se docs/innebygd.md.
// Egen rot uten topp og bunn fra butikken. Bare disse sidene kan vises i en ramme på andre nettsteder
// (frame-ancestors i next.config.js). De skal ikke i søk, og har ingen sporing.
const gloock = Gloock({ weight: "400", subsets: ["latin"], variable: "--font-gloock", display: "swap" })
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  robots: { index: false, follow: false },
}

export default async function Innebygdlayout(props: { children: React.ReactNode }) {
  const sprak = await getLocale()
  return (
    <html lang={sprak} className={`${gloock.variable} ${manrope.variable}`}>
      <body>
        <NextIntlClientProvider>{props.children}</NextIntlClientProvider>
      </body>
    </html>
  )
}
