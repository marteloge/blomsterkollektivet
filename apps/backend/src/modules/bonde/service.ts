import { MedusaService } from "@medusajs/framework/utils"
import Bonde from "./models/bonde"

class BondeService extends MedusaService({ Bonde }) {}

export default BondeService
