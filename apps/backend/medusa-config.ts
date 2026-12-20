import { ContainerRegistrationKeys, defineConfig, loadEnv, Modules } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const utvikling = (process.env.NODE_ENV || "development") === "development"

// I drift ligger hendelser, arbeidsflyt og admin-økter i Redis, så de overlever en omstart (deploy/compose.yml).
// Lokalt holder minnet. Låsene ligger fortsatt i minnet, og det holder så lenge det er én Medusa-prosess.
const redis = (!utvikling && process.env.REDIS_URL) || null

// Adressen til butikken. Lenkene i e-postene peker dit, og Google sender kunden tilbake dit etter innlogging.
const butikk = process.env.STOREFRONT_URL || "http://localhost:8000"

// Innlogging med Google slås på når nøklene finnes (se README.md i roten). Uten dem er det bare e-post og passord.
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
      // Administratorer logger bare inn med passord. Hvem som helst har en Google-konto, så Google gjelder bare kunder.
      authMethodsPerActor: {
        user: ["emailpass"],
        customer: google ? ["emailpass", "google"] : ["emailpass"],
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
    // Opplastede bilder lagres med hele adressen i databasen, så fillageret må vite adressen utenfra.
    // Lokalt er FILADRESSE ikke satt, og Medusa bruker sin egen adresse.
    ...(process.env.FILADRESSE
      ? [
          {
            resolve: "@medusajs/medusa/file",
            options: {
              providers: [
                {
                  resolve: "@medusajs/medusa/file-local",
                  id: "local",
                  options: { backend_url: process.env.FILADRESSE.replace(/\/$/, "") },
                },
              ],
            },
          },
        ]
      : []),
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
    ...(google
      ? [
          {
            resolve: "@medusajs/medusa/auth",
            dependencies: [ContainerRegistrationKeys.LOGGER, Modules.CACHING, Modules.LOCKING],
            options: {
              providers: [
                { resolve: "@medusajs/medusa/auth-emailpass", id: "emailpass" },
                { resolve: "@medusajs/medusa/auth-google", id: "google", options: google },
              ],
            },
          },
        ]
      : []),
  ],
})
