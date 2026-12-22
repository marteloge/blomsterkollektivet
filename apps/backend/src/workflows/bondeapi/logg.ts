import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { BONDEAPI_MODULE } from "../../modules/bondeapi"
import type { Kilde } from "../../modules/bondeapi/models/felles"
import type BondeapiService from "../../modules/bondeapi/service"

// ENDRINGSLOGGEN. Steget står sist i arbeidsflyten som endrer, så endringen angres hvis loggen ikke kan skrives.
// Det som ikke ble logget, skal heller ikke ha skjedd.

export type Loggrad = {
  bonde_id: string
  kilde: Kilde
  nokkel_id: string | null
  handling: string
  mal_type: string
  mal_id: string | null
  for?: unknown
  etter?: unknown
}

export const loggEndringStep = createStep(
  "logg-endring",
  async (rad: Loggrad, { container }) => {
    const api: BondeapiService = container.resolve(BONDEAPI_MODULE)
    // JSON-kolonnene er typet som objekter, men lister og tekster lagres like fullt.
    const ny = await api.createEndringsloggs({ ...rad, for: rad.for ?? null, etter: rad.etter ?? null } as never)
    return new StepResponse(ny.id, ny.id)
  },
  async (id, { container }) => {
    if (id) {
      await (container.resolve(BONDEAPI_MODULE) as BondeapiService).deleteEndringsloggs(id)
    }
  }
)
