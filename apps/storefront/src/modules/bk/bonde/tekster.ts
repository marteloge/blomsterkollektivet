import { Bruk, Fargegruppe, Forslagsstatus, Levetid, Lys, Soknadsstatus } from "@lib/bk/typer"

export const SOKNADSSTATUS: Record<Soknadsstatus, string> = {
  soknad: "Venter på svar",
  avvist: "Ikke godkjent",
  utkast: "Utkast",
  til_godkjenning: "Sendt til godkjenning",
  lagt_ut: "Lagt ut",
}

// Ordene for de faste verdiene i forslagene til plantebiblioteket. Rekkefølgen er rekkefølgen valgene vises i.
export const FARGEGRUPPER: Record<Fargegruppe, string> = {
  hvit: "Hvit",
  gul: "Gul",
  oransje: "Oransje",
  rosa: "Rosa",
  rod: "Rød",
  lilla: "Lilla",
  bla: "Blå",
  gronn: "Grønn",
  brun: "Brun",
  svart: "Svart",
}

export const LEVETID: Record<Levetid, string> = {
  ettarig: "Ettårig",
  toarig: "Toårig",
  flerarig: "Flerårig",
}

export const BRUK: Record<Bruk, string> = {
  snittblomst: "Snittblomst",
  torkeblomst: "Tørkeblomst",
  bed: "Bed",
  krukke: "Krukke",
  pollinator: "For pollinatorer",
  spiselig: "Spiselig",
}

export const LYS: Record<Lys, string> = {
  sol: "Sol",
  halvskygge: "Halvskygge",
  skygge: "Skygge",
}

export const FORSLAGSSTATUS: Record<Forslagsstatus, string> = {
  foreslatt: "Venter på godkjenning",
  godkjent: "Godkjent",
  avvist: "Ikke godkjent",
}

export const MANEDER = [
  "Januar",
  "Februar",
  "Mars",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Desember",
]
