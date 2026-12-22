import { defineLink } from "@medusajs/framework/utils"
import OrderModule from "@medusajs/medusa/order"
import DroppModule from "../modules/dropp"

// En ordre er et brett som er kjøpt. Den hører til droppet brettet var i, og dermed til bonden som eier droppet
// (bonde-dropp). Tilgangen til en ordre sjekkes alltid den veien. Lenken lages når handlekurven blir en ordre
// (src/workflows/hooks/ordre-fra-brett.ts).
export default defineLink(DroppModule.linkable.dropp, { linkable: OrderModule.linkable.order, isList: true })
