import { MedusaService } from "@medusajs/framework/utils"
import Foresporsel from "./models/foresporsel"
import ForesporselMottaker from "./models/mottaker"

class ForesporselService extends MedusaService({ Foresporsel, ForesporselMottaker }) {}

export default ForesporselService
