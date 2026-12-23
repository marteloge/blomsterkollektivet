import type { FASER } from "../modules/dropp/models/felles"

// FRISTENE I ET DROPP, og den ene regelen for når det kan bestilles. Alt som spør om droppet tar imot bestillinger,
// eller hvilken fase det er i, spør her.
//
//   frist_at:   bestillingsfristen. Fram til den kan kunden avbestille gratis.
//   stenger_at: «Lukker for pakking», siste tidspunkt det går an å bestille. Tomt: droppet stenger på fristen.
//
//   ordinaer:  åpent, og ingen frist eller før fristen.
//   sluttsalg: åpent, etter fristen og fram til stenger_at. Det som er igjen selges, og bestillingen er bindende.
//   null:      droppet tar ikke imot bestillinger (ikke åpent, eller stengt).

export type Fase = (typeof FASER)[number]

export type Frister = { status: string; frist_at: Date | string | null; stenger_at: Date | string | null }

const tid = (dato: Date | string | null) => (dato ? new Date(dato).getTime() : null)

// Siste tidspunkt det går an å bestille: stenger_at, ellers fristen. Null når droppet ikke har noen frist.
export const stengerAt = (dropp: Omit<Frister, "status">): Date | null => {
  const dato = dropp.stenger_at ?? dropp.frist_at
  return dato ? new Date(dato) : null
}

export const kanBestilles = (dropp: Frister, na = Date.now()) => {
  const slutt = tid(stengerAt(dropp))
  return dropp.status === "apent" && (slutt === null || na <= slutt)
}

export const fase = (dropp: Frister, na = Date.now()): Fase | null => {
  if (!kanBestilles(dropp, na)) {
    return null
  }
  const frist = tid(dropp.frist_at)
  return frist !== null && na > frist ? "sluttsalg" : "ordinaer"
}

// Droppet har et sluttsalg etter fristen: stenger_at er satt og senere enn fristen.
export const harSluttsalg = (dropp: Omit<Frister, "status">) => {
  const frist = tid(dropp.frist_at)
  const slutt = tid(dropp.stenger_at)
  return frist !== null && slutt !== null && slutt > frist
}
