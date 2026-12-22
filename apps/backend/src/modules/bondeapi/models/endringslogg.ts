import { model } from "@medusajs/framework/utils"
import { KILDER } from "./felles"

// ENDRINGSLOGGEN: hver endring gjort med en nøkkel (og etter hvert MCP), og det bonden gjør med nøklene i
// Bakrommet. for og etter er det som ble endret, slik det var og slik det ble. created_at er når.
const Endringslogg = model
  .define("endringslogg", {
    id: model.id({ prefix: "elog" }).primaryKey(),
    bonde_id: model.text(),
    kilde: model.enum([...KILDER]),
    nokkel_id: model.text().nullable(),
    // «opprett», «endre», «bekreft», «soknad», «lag_nokkel», «trekk_tilbake».
    handling: model.text(),
    // «side», «hendelse», «droppsoknad», «api_nokkel».
    mal_type: model.text(),
    mal_id: model.text().nullable(),
    for: model.json().nullable(),
    etter: model.json().nullable(),
  })
  .indexes([{ on: ["bonde_id", "created_at"], where: "deleted_at IS NULL" }])

export default Endringslogg
