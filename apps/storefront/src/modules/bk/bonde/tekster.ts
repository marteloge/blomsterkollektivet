import { Bruk, Fargegruppe, Levetid, Lys } from "@lib/bk/typer"

// De faste verdiene i forslagene til plantebiblioteket. Rekkefølgen er rekkefølgen valgene vises i. Ordene står i
// meldingene (admin.fargegrupper, .levetid, .bruk, .lys).
export const FARGEGRUPPER: Fargegruppe[] = [
  "hvit",
  "gul",
  "oransje",
  "rosa",
  "rod",
  "lilla",
  "bla",
  "gronn",
  "brun",
  "svart",
]

export const LEVETID: Levetid[] = ["ettarig", "toarig", "flerarig"]

export const BRUK: Bruk[] = ["snittblomst", "torkeblomst", "bed", "krukke", "pollinator", "spiselig"]

export const LYS: Lys[] = ["sol", "halvskygge", "skygge"]
