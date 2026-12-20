import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import ResendService from "./service"

// E-POST GJENNOM RESEND: sender e-postene på ordentlig. Slås på i medusa-config.ts når nøkkelen finnes.
export default ModuleProvider(Modules.NOTIFICATION, { services: [ResendService] })
