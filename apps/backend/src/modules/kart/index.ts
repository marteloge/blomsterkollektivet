import { Module } from "@medusajs/framework/utils"
import KartService from "./service"

// KARTET: punktene for postnumrene og nålene til bøndene (docs/kart.md).
export const KART_MODULE = "kart"

export default Module(KART_MODULE, { service: KartService })
