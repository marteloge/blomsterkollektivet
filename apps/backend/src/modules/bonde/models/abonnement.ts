import { model } from "@medusajs/framework/utils"

// NIVÅENE: Gratis, Pro og Premium (docs/prismodell.md). Hva hvert nivå gir, står i FUNKSJONER i src/lib/niva.ts.
export const NIVAER = ["gratis", "pro", "premium"] as const

// ABONNEMENTET til en bonde, én rad per bonde. Raden lages første gang nivået endres (prøven eller administrator).
// Til da er bonden på Gratis. Nivået gjelder til provetid_til eller gyldig_til er passert. Da er hun på Gratis igjen,
// uten at raden endres (aktivtNiva i src/lib/niva.ts).
const Abonnement = model.define("abonnement", {
  id: model.id({ prefix: "abon" }).primaryKey(),
  bonde_id: model.text().unique(),
  niva: model.enum([...NIVAER]).default("gratis"),
  // Slutten på prøvetiden, eller slutten på et betalt år. Tomt betyr at nivået gjelder til det endres.
  provetid_til: model.dateTime().nullable(),
  gyldig_til: model.dateTime().nullable(),
  // Når bonden startet «Prøv Pro gratis ut sesongen». Prøven kan bare tas én gang.
  prove_startet: model.dateTime().nullable(),
  // Det kollektivet tar: prosent av plantesalget i et dropp og av hver betalte plass, og en fast sum i kroner når
  // et dropp godkjennes. Settes etter nivået (andeler i src/lib/niva.ts).
  andel_dropp: model.number().default(4),
  andel_plass: model.number().default(4),
  fast_avgift_dropp: model.number().default(200),
  // «Ingen andel»: administrator har fritatt bonden. Da tar vi 0 % og 0 kr uansett nivå, til krysset tas bort
  // (andeler i src/lib/niva.ts). Tallene over står urørt, så nivået gjelder igjen den dagen fritaket slutter.
  uten_andel: model.boolean().default(false),
})

export default Abonnement
