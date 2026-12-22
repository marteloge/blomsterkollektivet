import { MedusaContainer } from "@medusajs/framework"
import { lastPostnumreWorkflow } from "../workflows/kart/last-postnumre"

// Postnumrene til kartet over bøndene lastes første gang når databasen settes opp, så kartet ikke er tomt til
// jobben går neste måned (src/jobs/last-postnumre.ts). Feiler et land, står det i loggen, og jobben prøver igjen.
export default async function lastPostnumre({ container }: { container: MedusaContainer }) {
  await lastPostnumreWorkflow(container).run()
}
