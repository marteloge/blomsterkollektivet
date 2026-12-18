import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"
import DroppModule from "../modules/dropp"

// En vare i et dropp er ett produkt i Medusa. Produktet har prisen og lageret, og har bonden som eier gjennom droppet.
export default defineLink(DroppModule.linkable.droppvare, ProductModule.linkable.product)
