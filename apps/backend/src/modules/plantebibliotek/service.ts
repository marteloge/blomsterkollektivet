import { MedusaService } from "@medusajs/framework/utils"
import Planteart from "./models/planteart"
import Plantebilde from "./models/plantebilde"
import Planteserie from "./models/planteserie"
import Planteslekt from "./models/planteslekt"
import Plantesort from "./models/plantesort"

// Fabrikken lager metodene med engelsk flertall av modellnavnet: listPlantearts, createPlantesorts,
// createPlanteseries, createPlantebildes, createPlanteslekts og så videre.
class PlantebibliotekService extends MedusaService({ Planteslekt, Planteart, Planteserie, Plantesort, Plantebilde }) {}

export default PlantebibliotekService
