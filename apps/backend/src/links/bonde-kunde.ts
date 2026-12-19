import { defineLink } from "@medusajs/framework/utils"
import CustomerModule from "@medusajs/medusa/customer"
import BondeModule from "../modules/bonde"

// Bonden er en rolle på en kundekonto, ikke en egen innlogging. Den som hører til en bonde, logger inn som kunde
// og får i tillegg bondens sider. Flere kontoer kan høre til samme bonde. En konto hører til høyst én bonde,
// og det passer arbeidsflytene på (src/workflows/bonde/medlemmer.ts).
export default defineLink(BondeModule.linkable.bonde, { linkable: CustomerModule.linkable.customer, isList: true })
