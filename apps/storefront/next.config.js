const path = require("path")
const checkEnvVariables = require("./check-env-variables")
const createNextIntlPlugin = require("next-intl/plugin")

// Språkene: se src/i18n/request.ts.
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts")

checkEnvVariables()

/**
 * Medusa Cloud-related environment variables
 */
const S3_HOSTNAME = process.env.MEDUSA_CLOUD_S3_HOSTNAME
const S3_PATHNAME = process.env.MEDUSA_CLOUD_S3_PATHNAME

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  // Bildet på tjeneren får bare filene butikken trenger for å kjøre (deploy/butikk.Dockerfile).
  // Pakkene ligger i roten av repoet, så sporingen må starte der.
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../.."),
  // Adresser som er flyttet (docs/sidekart.md). En delt adresse skal ikke dø, så de gamle sendes videre med 301.
  // /bonde var både oversikten i Bondens sider og begynnelsen på /bonder: Nå er /bonde listen over alle bøndene, og
  // det innloggede for bonden ligger på /admin. Den gamle oversikten /bonde sendes derfor ikke videre: listen
  // har tatt over adressen, og bonden kommer til admin fra Min side. Bare undersidene, som aldri kan være en
  // bonde (ordene er reservert i backend, src/lib/handle.ts), sendes til admin.
  // Bondens del het «Bakrommet» (/bakrommet) en kort stund 2026-12-21, før Marte valgte «admin». Den sendes videre.
  async redirects() {
    return [
      { source: "/bonder", destination: "/bonde", statusCode: 301 },
      { source: "/bonder/:handle", destination: "/bonde/:handle", statusCode: 301 },
      { source: "/bakrommet", destination: "/admin", statusCode: 301 },
      { source: "/bakrommet/bilde", destination: "/admin/bilde", statusCode: 308 },
      { source: "/bakrommet/:path*", destination: "/admin/:path*", statusCode: 301 },
      { source: "/bonde/profil", destination: "/admin/profil", statusCode: 301 },
      { source: "/bonde/sorter", destination: "/admin/sorter", statusCode: 301 },
      { source: "/bonde/dropp/:path*", destination: "/admin/dropp/:path*", statusCode: 301 },
      // Bildet sendes med POST. 308 beholder metoden og innholdet, så en fane som var åpen før flyttingen, virker.
      { source: "/bonde/bilde", destination: "/admin/bilde", statusCode: 308 },
      // Snarveien til et dropp. Midlertidig (307) til droppet flytter til /bonde/<bonde>/dropp/<dropp>: da blir
      // den 301 dit, og nettleserne har ikke husket den midlertidige.
      { source: "/d/:handle", destination: "/dropp/:handle", permanent: false },
    ]
  },
  // RAMMER (docs/innebygd.md). Bare widgetene under /innebygd kan vises i en ramme på andre nettsteder. Resten av
  // butikken, særlig kassen og kontoen, kan bare rammes inn av seg selv (forhåndsvisningen i /admin/siden), så ingen
  // kan legge den i en usynlig ramme og lure folk til å trykke (clickjacking). Når to regler treffer samme adresse
  // med samme overskrift, gjelder den siste, så /innebygd står sist.
  async headers() {
    return [
      { source: "/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }] },
      { source: "/innebygd/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }] },
    ]
  },
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.amazonaws.com",
      },
      ...(S3_HOSTNAME && S3_PATHNAME
        ? [
            {
              protocol: "https",
              hostname: S3_HOSTNAME,
              pathname: S3_PATHNAME,
            },
          ]
        : []),
    ],
  },
}

module.exports = withNextIntl(nextConfig)
