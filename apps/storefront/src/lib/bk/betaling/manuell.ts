import type { Betalingsmate } from "./typer"

// Medusas innebygde betaling (pp_system_default). Den godkjenner bestillingen uten at noen betaler, så den er bare
// til å prøve butikken: vist når BETALING_MANUELL=1 er satt for butikken, og godtatt av backend bare når den samme
// er satt der. Ingen penger trekkes, og kassen og kvitteringen sier det.
export const manuell: Betalingsmate = {
  id: "pp_system_default",
  tekst: "manuell",
  test: true,
  tilgjengelig: () => process.env.BETALING_MANUELL === "1",
  // Ingenting å gjøre hos kunden. Bestillingen fullføres med en gang.
  etterOkt: () => ({ type: "fullfor" }),
}
