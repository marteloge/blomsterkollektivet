import { MedusaService } from "@medusajs/framework/utils"
import Dropp from "./models/dropp"
import Droppandel from "./models/droppandel"
import Droppsoknad from "./models/droppsoknad"
import Droppvare from "./models/droppvare"
import Medbonde from "./models/medbonde"
import Pakkeinnhold from "./models/pakkeinnhold"
import PlanlagtBrett from "./models/planlagt-brett"
import Rabattrinn from "./models/rabattrinn"
import Varsel from "./models/varsel"

class DroppService extends MedusaService({
  Dropp,
  Droppsoknad,
  Droppvare,
  Pakkeinnhold,
  PlanlagtBrett,
  Rabattrinn,
  Varsel,
  Medbonde,
  Droppandel,
}) {}

export default DroppService
