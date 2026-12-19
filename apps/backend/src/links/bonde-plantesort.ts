import { defineLink } from "@medusajs/framework/utils"
import BondeModule from "../modules/bonde"
import PlantebibliotekModule from "../modules/plantebibliotek"

// Hvem som foreslo en sort. Sorten er felles for alle når den er godkjent, men bonden som la den inn, ser forslaget
// sitt og svaret på det, og kan bruke sorten i sine egne utkast mens den venter.
export default defineLink(BondeModule.linkable.bonde, {
  linkable: PlantebibliotekModule.linkable.plantesort,
  isList: true,
})
