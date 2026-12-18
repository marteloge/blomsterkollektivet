import { defineLink } from "@medusajs/framework/utils"
import StockLocationModule from "@medusajs/medusa/stock-location"
import BondeModule from "../modules/bonde"

// Hver bonde sender fra sitt eget lagersted. Lageret til varene i droppene hennes står der.
export default defineLink(BondeModule.linkable.bonde, StockLocationModule.linkable.stockLocation)
