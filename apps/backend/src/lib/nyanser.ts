// Nyansene til en sort slik API-et sender dem til butikken: de lagrede, eller fargegruppene når sorten ikke har
// fått nyanser ennå (en fargegruppe er selv en nyanse, se felles.ts). Tom bare når sorten ikke har noen farge.
// Fargegruppene sendes som før ved siden av. Nyansene lagres med medFarger i workflows/plantebibliotek/skjema.ts.
// Listene er tekstlister i databasen og har aldri tomme plasser, så typen fra Query (string | null)[] tas som den er.
export const nyanserFor = (sort: {
  nyanser?: readonly (string | null)[] | null
  fargegrupper?: readonly (string | null)[] | null
}) => (sort.nyanser?.length ? sort.nyanser : sort.fargegrupper ?? []) as string[]
