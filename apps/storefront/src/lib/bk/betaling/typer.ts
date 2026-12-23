import type { HttpTypes } from "@medusajs/types"

// BETALINGSMÅTEN i kassen, uavhengig av leverandør (docs/kasse.md). Regionen i Medusa sier hvilke leverandører som
// finnes. Kassen bruker den første som har en betalingsmåte her og kan brukes i dette miljøet. En ny leverandør
// (Vipps, Stripe, Dintero) er en ny fil i denne mappen, lagt til i BETALINGSMATER i index.ts.
export type Betalingsmate = {
  // Leverandøren i Medusa, som «pp_system_default».
  id: string
  // Navnet og forklaringen i kassen: kasse.betaling.<tekst> i meldingene.
  tekst: string
  // En testbetaling: kassen og kvitteringen sier at ingen penger trekkes.
  test: boolean
  // Om den kan brukes her. Leses på serveren, så det kunden ser og det som skjer, er det samme.
  tilgjengelig: () => boolean
  // Når betalingsøkten er laget i Medusa: fullfør bestillingen med en gang, eller send kunden til leverandøren.
  // Kortet har ikke dette: økten lages av backend når kunden trykker, og kortfeltet tar resten (kort.ts).
  etterOkt?: (okt: HttpTypes.StorePaymentSession) => { type: "fullfor" } | { type: "videre"; url: string }
}

// Det kassen får vite om betalingsmåten. Funksjonene blir på serveren.
export type ValgtBetaling = Pick<Betalingsmate, "id" | "tekst" | "test">
