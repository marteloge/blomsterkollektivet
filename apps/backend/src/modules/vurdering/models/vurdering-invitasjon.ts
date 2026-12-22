import { model } from "@medusajs/framework/utils"
import { KILDER, RUNDER, VURDERINGSSPRAK } from "./felles"

// INVITASJONEN til å vurdere ett betalt kjøp: én per kjøp og runde (pakken kom, blomstringen). Den lages når ordren er
// sendt, med tidspunktet e-posten skal gå (sendes_at), og jobben sender den (src/jobs/vurdering-invitasjoner.ts).
// Lenken i e-posten er signert med id-en, kjøpet og runden (src/lib/vurdering.ts), så den gjelder bare denne.
// fornavn og sted er forslaget til navnet på omtalen, fra leveringsadressen. Hun kan endre det før hun sender.
const VurderingInvitasjon = model
  .define("vurdering_invitasjon", {
    id: model.id({ prefix: "vinv" }).primaryKey(),
    kilde_type: model.enum([...KILDER]),
    kilde_id: model.text(),
    bonde_id: model.text(),
    runde: model.enum([...RUNDER]),
    epost: model.text(),
    kunde_id: model.text().nullable(),
    fornavn: model.text().nullable(),
    sted: model.text().nullable(),
    sprak: model.enum([...VURDERINGSSPRAK]).default("nb"),
    // Kjøpet slik det står ved omtalen: navnet på droppet («Våren 2026»), og måneden det ble sendt («2026-05»).
    kildenavn: model.text(),
    kildemaned: model.text().nullable(),
    sendes_at: model.dateTime(),
    // Satt før e-posten sendes, så den aldri går to ganger. Lenken virker fra da.
    sendt_at: model.dateTime().nullable(),
    // Siste dag lenken kan brukes til en ny vurdering. Etter at hun har svart, gjelder fristen for å endre.
    utloper_at: model.dateTime().nullable(),
    svart_at: model.dateTime().nullable(),
    // Bildene hun har lastet opp med denne lenken. Bare disse kan stå i vurderingene hennes.
    bilder: model.array().default([]),
    // «Kom de fint fram?»: [{ sort_id, navn, svar, tekst }]. Bare bonden ser det. Slettes etter to år.
    framkomst: model.json().nullable(),
  })
  .indexes([
    { on: ["kilde_type", "kilde_id", "runde"], unique: true, where: "deleted_at IS NULL" },
    { on: ["sendes_at"], where: "sendt_at IS NULL AND deleted_at IS NULL" },
    { on: ["bonde_id"] },
  ])

export default VurderingInvitasjon
