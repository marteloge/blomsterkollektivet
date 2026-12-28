import { ContainerRegistrationKeys, defineConfig, loadEnv, Modules } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const utvikling = (process.env.NODE_ENV || "development") === "development"

// I drift ligger hendelser, arbeidsflyt og admin-økter i Redis, så de overlever en omstart (deploy/compose.yml).
// Lokalt holder minnet. Låsene ligger fortsatt i minnet, og det holder så lenge det er én Medusa-prosess.
const redis = (!utvikling && process.env.REDIS_URL) || null

// Adressen til butikken. Lenkene i e-postene peker dit, og Google sender kunden tilbake dit etter innlogging.
const butikk = process.env.STOREFRONT_URL || "http://localhost:8000"

// Innlogging med Google slås på når nøklene finnes (se README.md i roten). E-post med passord og lenke på e-post
// (src/modules/innlogging-lenke) er alltid med.
const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackUrl: `${butikk}/logg-inn/google`,
      }
    : null

// Ekte e-post går gjennom Resend når nøkkelen og avsenderen finnes (se README.md i roten). Uten dem skrives
// e-postene bare i loggen lokalt, og sendes ikke i drift.
const resend =
  process.env.RESEND_API_KEY && process.env.EPOST_FRA
    ? { api_key: process.env.RESEND_API_KEY, from: process.env.EPOST_FRA }
    : null

// Kortbetaling med Stripe slås på når nøkkelen finnes (docs/betaling-i-kassen.md, src/modules/stripe-betaling). Uten den er
// Stripe av, og kassen har bare Medusas manuelle betaling, som backend bare godtar med BETALING_MANUELL=1 lokalt.
const stripe = !!process.env.STRIPE_API_KEY

// Adressen opplastede bilder får. Samme verdi som FILADRESSE i src/lib/butikk.ts (som sjekker at bildene er våre),
// lest her fordi konfigurasjonen lastes før miljøet er satt når src importeres. Lokalt viser Medusa filene selv.
const filadresse = process.env.FILADRESSE || "http://localhost:9000/static/"

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    // Postgres i samme Docker-nett har ikke TLS. Uten dette henger migreringen når NODE_ENV er production.
    ...(process.env.DATABASE_URL?.includes("sslmode=disable")
      ? { databaseDriverOptions: { connection: { ssl: false } } }
      : {}),
    ...(redis ? { redisUrl: redis } : {}),
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
      // Administratorer logger bare inn med passord. Hvem som helst har en Google-konto og en e-postadresse, så Google
      // og lenken på e-post gjelder bare kunder.
      authMethodsPerActor: {
        user: ["emailpass"],
        customer: ["emailpass", "lenke", ...(google ? ["google"] : [])],
      },
    },
  },
  admin: {
    storefrontUrl: butikk,
    // Adressen til Medusa utenfra. Lenkene til admin i e-postene bruker den. Uten den peker de til localhost.
    ...(process.env.MEDUSA_BACKEND_URL ? { backendUrl: process.env.MEDUSA_BACKEND_URL } : {}),
  },
  modules: [
    { resolve: "./src/modules/plantebibliotek" },
    { resolve: "./src/modules/bonde" },
    { resolve: "./src/modules/dropp" },
    ...(redis
      ? [
          { resolve: "@medusajs/medusa/event-bus-redis", options: { redisUrl: redis } },
          { resolve: "@medusajs/medusa/workflow-engine-redis", options: { redis: { redisUrl: redis } } },
        ]
      : []),
    { resolve: "./src/modules/folging" },
    { resolve: "./src/modules/kart" },
    // Påmelding til kurs og hendelser hos bonden (bolk 4).
    { resolve: "./src/modules/pamelding" },
    // Forespørslene fra kundene til bøndene (bolk 4).
    { resolve: "./src/modules/foresporsel" },
    // API-et for bøndene på Premium: nøklene og loggen over endringene (bolk 6, docs/api-og-mcp.md).
    { resolve: "./src/modules/bondeapi" },
    // Koble til KI: OAuth 2.1 for MCP-tjenesten (bolk 6, docs/api-og-mcp.md, src/lib/oauth.ts).
    { resolve: "./src/modules/oauth" },
    // Vurderinger: omtaler og tilbakemeldinger fra kunder som har betalt (bolk 5, docs/vurderinger.md).
    { resolve: "./src/modules/vurdering" },
    // Innboksen: samtalene mellom bøndene og kundene (src/modules/samtale).
    { resolve: "./src/modules/samtale" },
    // Leverandøren heter pp_bk-stripe_kort (STRIPE_BETALING i src/lib/stripe.ts). Regionen får den gjennom
    // src/migration-scripts/stripe-pa-regionen.ts. Medusas manuelle betaling (pp_system_default) er alltid med.
    ...(stripe
      ? [
          {
            resolve: "@medusajs/medusa/payment",
            options: { providers: [{ resolve: "./src/modules/stripe-betaling", id: "kort" }] },
          },
        ]
      : []),
    {
      resolve: "@medusajs/medusa/file",
      options: {
        providers: [{ resolve: "@medusajs/medusa/file-local", id: "local", options: { backend_url: filadresse } }],
      },
    },
    // Varsler. Bjella i admin (feed) lagres alltid. Bare én tjeneste kan ha e-post, så uten Resend skrives e-posten
    // i loggen til serveren lokalt.
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/notification-local",
            id: "local",
            options: { channels: utvikling && !resend ? ["feed", "email"] : ["feed"] },
          },
          ...(resend
            ? [{ resolve: "./src/modules/epost-resend", id: "resend", options: { channels: ["email"], ...resend } }]
            : []),
        ],
      },
    },
    // Innlogging. Lenken på e-post og Google lagrer nøklene sine i mellomlageret (Modules.CACHING), og getState
    // sletter dem når de leses. Google er med når nøklene finnes.
    {
      resolve: "@medusajs/medusa/auth",
      dependencies: [ContainerRegistrationKeys.LOGGER, Modules.CACHING, Modules.LOCKING],
      options: {
        providers: [
          { resolve: "@medusajs/medusa/auth-emailpass", id: "emailpass" },
          { resolve: "./src/modules/innlogging-lenke", id: "lenke" },
          ...(google ? [{ resolve: "@medusajs/medusa/auth-google", id: "google", options: google }] : []),
        ],
      },
    },
  ],
})
