import type { MedusaContainer } from "@medusajs/framework/types"
import { sendSamtalevarslerWorkflow } from "../workflows/samtale/varsle"

// Sender e-post om nye meldinger i innboksen, med reglene i src/workflows/samtale/varsle.ts: høyst én per samtale og
// mottaker hvert kvarter, på mottakerens språk. Går hvert minutt, så den første meldingen kommer fram raskt.
export default async function samtalevarsler(container: MedusaContainer) {
  await sendSamtalevarslerWorkflow(container).run()
}

export const config = { name: "samtalevarsler", schedule: "* * * * *" }
