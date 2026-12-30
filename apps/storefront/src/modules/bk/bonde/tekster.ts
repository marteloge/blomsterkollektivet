import { Bruk, Levetid, Lys } from "@lib/bk/typer"

// De faste verdiene i forslagene til plantebiblioteket. Rekkefølgen er rekkefølgen valgene vises i. Ordene står i
// meldingene (admin.levetid, .bruk, .lys). Fargene er nyansene i NYANSER i bibliotek/tekster.

export const LEVETID: Levetid[] = ["ettarig", "toarig", "flerarig"]

export const BRUK: Bruk[] = ["snittblomst", "torkeblomst", "bed", "krukke", "pollinator", "spiselig"]

export const LYS: Lys[] = ["sol", "halvskygge", "skygge"]
