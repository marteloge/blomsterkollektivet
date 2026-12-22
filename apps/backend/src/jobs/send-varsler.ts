import type { MedusaContainer } from "@medusajs/framework/types"
import { sendVarslerWorkflow } from "../workflows/folging/send"

// Sender e-postene som venter, med reglene i src/workflows/folging/send.ts: én om dagen per bonde, takt «uke» til
// mandag morgen, stille timer 21–08 norsk tid, tre nye forsøk.
export default async function sendVarsler(container: MedusaContainer) {
  await sendVarslerWorkflow(container).run()
}

export const config = { name: "send-varsler", schedule: "*/5 * * * *" }
