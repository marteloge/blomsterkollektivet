import type { PostHog } from "posthog-js"
import { rensHendelse } from "./maling-rens"

// MÅLING AV BESØK med PostHog i EU (docs/drift.md, «Måling»). Bare i nettleseren. Reglene:
//   - Ingenting sendes og ingenting lagres før kunden har svart på spørsmålet om informasjonskapsler (kapselvalg.tsx).
//   - Ja: PostHog lagrer en informasjonskapsel og kjenner igjen nettleseren neste gang.
//   - Nei: besøket måles ikke, og ingenting sendes (Marte 2026-12-28). Nettleseren husker bare svaret, så vi ikke
//     spør igjen.
//   - Målingen kobles ikke til kontoen, e-postadressen eller bestillingene: vi kaller aldri identify(), og
//     person_profiles «never» gjør at et kall ved en feil ikke ville virket.
//   - Adresser som er nøkkelen til noe privat, sendes aldri (maling-rens.ts).
// Personvernerklæringen (#maling) sier det samme. Endres noe her, må den endres også.
//
// Uten nøkkelen (lokalt, og i et bygg uten NEXT_PUBLIC_POSTHOG_KEY) lastes ingenting, og spørsmålet vises ikke.
export const MALENOKKEL = process.env.NEXT_PUBLIC_POSTHOG_KEY

// Lenken i bunnen sender denne hendelsen på window, og spørsmålet åpner seg igjen.
export const APNE_KAPSELVALG = "bk:kapselvalg"

let lastet: Promise<PostHog | null> | undefined

// PostHog hentes som en egen fil etter at siden er tegnet, så den ikke forsinker første visning.
export const startMaling = (): Promise<PostHog | null> => {
  const nokkel = MALENOKKEL
  if (!nokkel || typeof window === "undefined") {
    return Promise.resolve(null)
  }
  return (lastet ??= import("posthog-js").then(({ default: posthog }) => {
    posthog.init(nokkel, {
      api_host: "https://eu.i.posthog.com",
      ui_host: "https://eu.posthog.com",
      // Sidevisninger sendes også når Next bytter side uten å laste på nytt.
      defaults: "2026-08-30",
      // Av til kunden sier ja: ingenting sendes og ingenting lagres før svaret, og heller ikke etter et nei.
      opt_out_capturing_by_default: true,
      opt_out_persistence_by_default: true,
      // Ingen personprofiler: besøk telles på nummeret i informasjonskapselen, og identify() gjør ingenting.
      person_profiles: "never",
      // Bare sidevisninger og hendelsene vi selv har gitt navn (hendelse under). Alt annet er av her i koden, så
      // det ikke kan slås på ved et uhell i PostHog og gjøre personvernerklæringen usann.
      autocapture: false,
      capture_dead_clicks: false,
      capture_exceptions: false,
      capture_performance: false,
      enable_heatmaps: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_conversations: true,
      disable_product_tours: true,
      advanced_disable_flags: true,
      before_send: (hendelse) => rensHendelse(hendelse, window.location.origin, window.location.pathname),
    })
    return posthog
  }))
}

// En hendelse med navn, for det som ikke er en sidevisning. Før kunden har svart, sendes den ikke.
// Aldri e-postadresser, navn eller fritekst i egenskapene.
export const hendelse = (navn: string, egenskaper?: Record<string, string | number | boolean>) => {
  void startMaling().then((posthog) => posthog?.capture(navn, egenskaper))
}
