// Livsløpet til et dropp (docs/slipp.md):
//   planlagt: annonsert med navn og sendetid
//   kommer:   sortene vises, men kan ikke bestilles
//   apent:    kan bestilles, fram til fristen
//   pakkes:   brettene er låst
//   sendt:    ferdig
export const DROPPSTATUSER = ["planlagt", "kommer", "apent", "pakkes", "sendt"] as const

// Det som vises for kunder som ikke har en lenke til droppet: forsiden og «selges i».
export const SYNLIGE_DROPP = ["planlagt", "kommer", "apent"] as const

// En vare i et dropp er enten en sort fra plantebiblioteket eller en ferdig pakke med fast innhold.
export const VARETYPER = ["sort", "pakke"] as const
