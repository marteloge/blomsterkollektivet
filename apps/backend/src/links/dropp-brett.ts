import { defineLink } from "@medusajs/framework/utils"
import CartModule from "@medusajs/medusa/cart"
import DroppModule from "../modules/dropp"

// Brettet er kundens handlekurv i ett dropp. En handlekurv hører til ett dropp, for alt på den sendes samlet av én bonde.
export default defineLink(DroppModule.linkable.dropp, { linkable: CartModule.linkable.cart, isList: true })
