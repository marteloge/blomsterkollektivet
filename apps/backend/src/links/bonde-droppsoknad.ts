import { defineLink } from "@medusajs/framework/utils"
import BondeModule from "../modules/bonde"
import DroppModule from "../modules/dropp"

// En bonde har mange søknader om dropp. En søknad hører til én bonde.
export default defineLink(BondeModule.linkable.bonde, { linkable: DroppModule.linkable.droppsoknad, isList: true })
