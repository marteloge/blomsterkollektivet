import type { Betalingsmate } from "./typer"

// Kort med Stripe (pp_bk-stripe_kort, apps/backend/src/modules/stripe-betaling). Kunden betaler bonden direkte, og
// kortfeltet er Stripes eget (modules/bk/kasse/kortbetaling.tsx). Betalingen lages på serveren først når kunden
// trykker (POST /store/brett/:id/betaling), med konto, beløp og andel bestemt av backend. Testmodus kommer fra
// backend (kasse.kort.test, nøkler som begynner med sk_test_/pk_test_). Brukes når regionen har leverandøren, altså
// når Stripe er slått på i backend.
export const kort: Betalingsmate = {
  id: "pp_bk-stripe_kort",
  tekst: "kort",
  test: false,
  tilgjengelig: () => true,
}
