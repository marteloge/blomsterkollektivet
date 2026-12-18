import { Module } from "@medusajs/framework/utils"
import BondeService from "./service"

// BONDEN: blomsterbøndene som selger gjennom kollektivet.
export const BONDE_MODULE = "bonde"

export default Module(BONDE_MODULE, { service: BondeService })
