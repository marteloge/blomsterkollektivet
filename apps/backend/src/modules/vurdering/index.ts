import { Module } from "@medusajs/framework/utils"
import VurderingService from "./service"

// VURDERINGER: omtaler på siden til bonden og tilbakemeldinger bare hun ser, fra kunder som har betalt
// (docs/vurderinger.md, docs/teknisk-plan.md fase 5). Gratis for alle bønder.
export const VURDERING_MODULE = "vurdering"

export default Module(VURDERING_MODULE, { service: VurderingService })
