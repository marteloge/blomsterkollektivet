// Faste verdier i plantebiblioteket. De brukes i modellene, i valideringen av API-et og i søket.

// Alt i biblioteket er kuratert. En bonde kan foreslå en art, en sort eller et bilde, og administrator godkjenner.
// Bare det som er godkjent, vises i butikken og kan legges i et dropp.
export const STATUSER = ["foreslatt", "godkjent", "avvist"] as const

// En sort bonden har foreslått, kan i tillegg stå til retting: administrator har bedt henne rette forslaget, og hun
// sender det på nytt (blir foreslatt). Et forslag hun trekker, slettes, så navnet blir ledig igjen.
export const SORTSTATUSER = [...STATUSER, "rettes"] as const

export const LEVETIDER = ["ettarig", "toarig", "flerarig"] as const

// Hva planten brukes til. Styrer filtrene i butikken.
export const BRUK = ["snittblomst", "torkeblomst", "bed", "krukke", "pollinator", "spiselig"] as const

export const LYS = ["sol", "halvskygge", "skygge"] as const

// Hvor mye kulde planten tåler ute. Fylles inn av administrator, ikke av bonden.
//   hardfor:     tåler frost
//   halvhardfor: tåler litt frost
//   varmekjaer:  tåler ikke frost
export const KULDE = ["hardfor", "halvhardfor", "varmekjaer"] as const

// Grove fargegrupper for filter og søk. Den nøyaktige fargen står som tekst på sorten («lys gul»).
export const FARGEGRUPPER = [
  "hvit", "gul", "oransje", "rosa", "rod", "lilla", "bla", "gronn", "brun", "svart",
] as const

// NYANSENE (Marte 2026-12-30: «flere nyanser av en farge … aprikos, lavendel, lilla, lyserosa, fersken»). En fast
// liste, så de kan filtreres, oversettes og vises som prikker. Hver nyanse hører til én fargegruppe, og hver
// fargegruppe er selv en nyanse med samme nøkkel («rosa»), så en liste med fargegrupper er en gyldig liste med
// nyanser. En sort har så mange nyanser den trenger, i rekkefølge: den første er hovedfargen.
// Innen hver gruppe står de fra lyst til mørkt. Samme tabell står i butikken, med fargen til prikken
// (apps/storefront/src/modules/bk/bibliotek/tekster.ts). Endres den ene, må den andre følge.
export const NYANSER = {
  hvit: "hvit", kremhvit: "hvit", champagne: "hvit",
  lysgul: "gul", gul: "gul", gyllen: "gul",
  fersken: "oransje", aprikos: "oransje", oransje: "oransje", korall: "oransje", terrakotta: "oransje",
  lyserosa: "rosa", rosa: "rosa", laks: "rosa", gammelrosa: "rosa", sterkrosa: "rosa",
  rod: "rod", morkrod: "rod", burgunder: "rod",
  lavendel: "lilla", mauve: "lilla", lilla: "lilla", morklilla: "lilla",
  lysebla: "bla", bla: "bla", morkbla: "bla",
  lime: "gronn", gronn: "gronn",
  bronse: "brun", brun: "brun", sjokolade: "brun",
  svart: "svart",
} as const satisfies Record<string, (typeof FARGEGRUPPER)[number]>

export type Nyanse = keyof typeof NYANSER
export const NYANSENOKLER = Object.keys(NYANSER) as [Nyanse, ...Nyanse[]]

// Fargegruppene til en liste med nyanser, hver én gang, i den rekkefølgen nyansene står. Slik holdes fargegruppene
// på sorten (filteret, hovedfargen, fargen på kortene) alltid i takt med nyansene.
export const fargegrupperAv = (nyanser: readonly Nyanse[]) => [...new Set(nyanser.map((nyanse) => NYANSER[nyanse]))]

// Rollen sier hva bildet viser. «portrett» er det frilagte blomsterhodet som brukes i lister og på brettet,
// og det eneste en sort må ha før den kan legges i et dropp (docs/blomster.md).
export const BILDEROLLER = ["portrett", "stilker", "plante", "bukett", "plugg", "annet"] as const

// Hvor retten til å vise bildet kommer fra. Bare «eget» og «tillatelse» kan vises utenfor skissen.
//   eget:       den som la det inn, har tatt bildet selv
//   tillatelse: rettighetshaveren har gitt tillatelse, se kilde
//   uavklart:   ikke klarert ennå
export const RETTIGHETER = ["eget", "tillatelse", "uavklart"] as const
