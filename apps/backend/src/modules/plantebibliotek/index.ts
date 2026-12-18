import { Module } from "@medusajs/framework/utils"
import PlantebibliotekService from "./service"

// PLANTEBIBLIOTEKET: felles oppslagsverk over arter, serier, sorter og bilder. Det eies av ingen bonde.
// En bonde som vil selge en sort, lager et produkt i sitt dropp som peker på sorten her.
export const PLANTEBIBLIOTEK_MODULE = "plantebibliotek"

export default Module(PLANTEBIBLIOTEK_MODULE, { service: PlantebibliotekService })
