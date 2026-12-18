import { defineLink } from "@medusajs/framework/utils"
import DroppModule from "../modules/dropp"
import PlantebibliotekModule from "../modules/plantebibliotek"

// En sort i biblioteket kan selges i mange dropp. Slik ser man hvem som selger en plante.
export default defineLink(PlantebibliotekModule.linkable.plantesort, {
  linkable: DroppModule.linkable.droppvare,
  isList: true,
})
