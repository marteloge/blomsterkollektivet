import { model } from "@medusajs/framework/utils"

// WEBHOOKHENDELSE: en melding fra Resend som er tatt imot (src/api/hooks/resend). id-en er svix-id, så en melding
// Resend sender på nytt, gjør ingenting andre gang.
const Webhookhendelse = model.define("webhookhendelse", {
  id: model.text().primaryKey(),
  type: model.text(),
})

export default Webhookhendelse
