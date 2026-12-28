import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import InnloggingLenke from "./service"

// INNLOGGING MED LENKE PÅ E-POST: leverandøren lenke i auth-modulen. Alltid med i medusa-config.ts.
export default ModuleProvider(Modules.AUTH, { services: [InnloggingLenke] })
