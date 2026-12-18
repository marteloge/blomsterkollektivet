import { Module } from "@medusajs/framework/utils"
import DroppService from "./service"

// DROPPENE: partiene bøndene selger, med varene, pakkene og rabatten som gjelder i hvert dropp.
export const DROPP_MODULE = "dropp"

export default Module(DROPP_MODULE, { service: DroppService })
