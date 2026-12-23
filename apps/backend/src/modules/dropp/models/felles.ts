// Livsløpet til et dropp (docs/slipp.md):
//   planlagt: annonsert med navn og sendetid
//   kommer:   sortene vises, men kan ikke bestilles
//   apent:    kan bestilles, fram til fristen, eller til droppet lukker for pakking (stenger_at) når det har sluttsalg
//   pakkes:   brettene er låst
//   sendt:    ferdig
export const DROPPSTATUSER = ["planlagt", "kommer", "apent", "pakkes", "sendt"] as const

// Fasene i et åpent dropp (src/lib/fase.ts). Ikke en status: fasen følger av fristene og klokka.
//   ordinaer:  ingen frist, eller før bestillingsfristen. Bestillingen kan avbestilles gratis fram til fristen.
//   sluttsalg: etter bestillingsfristen, fram til droppet lukker for pakking. Det som er igjen selges, og
//              bestillingen er bindende med en gang.
export const FASER = ["ordinaer", "sluttsalg"] as const

// Hvem en rabattkode gjelder (models/rabattkode.ts).
export const RABATTKODE_HVEM = ["alle", "kjopere"] as const

// Det som vises for kunder som ikke har en lenke til droppet: forsiden og «selges i».
export const SYNLIGE_DROPP = ["planlagt", "kommer", "apent"] as const

// En vare i et dropp er enten en sort fra plantebiblioteket eller en ferdig pakke med fast innhold.
export const VARETYPER = ["sort", "pakke"] as const

// Veien fram til et dropp (models/droppsoknad.ts):
//   soknad:          bonden har søkt, administrator har ikke svart
//   avvist:          administrator sa nei
//   utkast:          søknaden er godkjent, bonden setter opp droppet
//   til_godkjenning: bonden er ferdig, utkastet er låst til administrator har sett på det
//   lagt_ut:         droppet finnes
//   rettes:          administrator har bedt bonden rette søknaden. Hun retter og sender den på nytt (blir soknad)
//   trukket:         bonden trakk søknaden før den ble behandlet
export const SOKNADSSTATUSER = ["soknad", "avvist", "utkast", "til_godkjenning", "lagt_ut", "rettes", "trukket"] as const
