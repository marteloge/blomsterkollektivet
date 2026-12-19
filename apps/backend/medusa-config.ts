import { ContainerRegistrationKeys, defineConfig, loadEnv, Modules } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const utvikling = (process.env.NODE_ENV || "development") === "development"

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

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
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
  },
  modules: [
    { resolve: "./src/modules/plantebibliotek" },
    { resolve: "./src/modules/bonde" },
    { resolve: "./src/modules/dropp" },
    // E-post: lokalt skrives den bare i loggen til serveren. Det er ikke valgt noen tjeneste som sender e-post på ordentlig.
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/notification-local",
            id: "local",
            options: { channels: utvikling ? ["feed", "email"] : ["feed"] },
          },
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
