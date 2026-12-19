import { MedusaService } from "@medusajs/framework/utils"
import Dropp from "./models/dropp"
import Droppsoknad from "./models/droppsoknad"
import Droppvare from "./models/droppvare"
import Pakkeinnhold from "./models/pakkeinnhold"
import Rabattrinn from "./models/rabattrinn"
import Varsel from "./models/varsel"

class DroppService extends MedusaService({ Dropp, Droppsoknad, Droppvare, Pakkeinnhold, Rabattrinn, Varsel }) {}

export default DroppService
