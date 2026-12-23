import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import StripeBetaling from "./service"

// KORTBETALING MED STRIPE: leverandøren pp_bk-stripe_kort. Slås på i medusa-config.ts når STRIPE_API_KEY finnes.
export default ModuleProvider(Modules.PAYMENT, { services: [StripeBetaling] })
