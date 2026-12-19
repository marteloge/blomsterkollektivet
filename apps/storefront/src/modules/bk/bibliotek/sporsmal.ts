import { Bibliotekart, SelgesI, Slekt, SortISlekt } from "@lib/bk/typer"
import { dato, flere, stor } from "@modules/bk/felles/format"
import { Hoyde, hoydeFor } from "./fakta"
import { artsnavnHelt, artsnavnMidt, cmISetning, LEVETIDER, LYS, MANEDER, navnPa, somListe } from "./tekster"

// Spørsmål og svar på slektssiden og sortssiden, for leserne og for svarmotorene (FAQPage).
// Hvert svar sier en opplysning fra plantebiblioteket med andre ord. Mangler opplysningen, stilles ikke spørsmålet.
// Ingen råd eller påstander om plantene som ikke står i dataene, heller ikke selvsagte.

export type Sporsmal = { sporsmal: string; svar: string }

// Navnet slik det skrives midt i og først i en setning. Sortsnavn er egennavn og skrives likt begge steder.
type Navn = { midt: string; forst: string }

const artensNavn = (art: Bibliotekart): Navn => {
  const midt = artsnavnMidt(art)
  return { midt, forst: stor(midt) }
}

// «fra juli til september», «i juli» når månedene er like.
const blomstring = (fra: number | null, til: number | null) => {
  const forste = fra === null ? null : MANEDER[fra - 1]
  const siste = til === null ? null : MANEDER[til - 1]
  if (forste && siste) {
    return forste === siste ? `i ${forste}` : `fra ${forste} til ${siste}`
  }
  if (forste) {
    return `fra ${forste}`
  }
  return siste ? `til ${siste}` : null
}

const omArten = (art: Bibliotekart, navn: Navn, hoyde: Hoyde): (Sporsmal | null)[] => {
  const hoydeTekst = cmISetning(hoyde.hoyde_cm_min, hoyde.hoyde_cm_max)
  const blomstrer = blomstring(art.blomstring_fra, art.blomstring_til)
  return [
    hoydeTekst
      ? { sporsmal: `Hvor høy blir ${navn.midt}?`, svar: `${navn.forst} blir ${hoydeTekst} høy.` }
      : null,
    {
      sporsmal: `Er ${navn.midt} ettårig eller flerårig?`,
      svar: `${navn.forst} er ${navnPa(LEVETIDER, art.levetid).toLowerCase()}.`,
    },
    blomstrer ? { sporsmal: `Når blomstrer ${navn.midt}?`, svar: `${navn.forst} blomstrer ${blomstrer}.` } : null,
    art.lys.length
      ? {
          sporsmal: `Passer ${navn.midt} i sol eller skygge?`,
          svar: `${navn.forst} passer i ${somListe(art.lys.map((lys) => navnPa(LYS, lys).toLowerCase()))}.`,
        }
      : null,
    art.planteavstand_cm !== null
      ? {
          sporsmal: `Hvor tett skal ${navn.midt} plantes?`,
          svar: `Planteavstanden for ${navn.midt} er ${art.planteavstand_cm} cm.`,
        }
      : null,
    art.herdighet ? { sporsmal: `Hvor hardfør er ${navn.midt}?`, svar: `${navn.forst} har herdighet ${art.herdighet}.` } : null,
  ]
}

const droppnavn = (dropp: SelgesI) => `${dropp.navn}${dropp.bonde ? ` fra ${dropp.bonde.merke}` : ""}`

// Status for ett dropp som en egen setning, slik den står i listen over dropp på siden.
const droppstatus = (dropp: SelgesI) => {
  if (dropp.status === "apent") {
    return dropp.frist_at ? `Droppet er åpent nå, og fristen for å bestille er ${dato(dropp.frist_at)}.` : "Droppet er åpent nå."
  }
  if (dropp.status === "kommer" || dropp.status === "planlagt") {
    return dropp.apner_at ? `Droppet åpner ${dato(dropp.apner_at)}.` : "Droppet er ikke åpnet ennå."
  }
  return null
}

const hvorKjope = (navn: Navn, selgesI: SelgesI[]): Sporsmal => {
  const sporsmal = `Hvor kan jeg kjøpe ${navn.midt}?`
  if (!selgesI.length) {
    return { sporsmal, svar: `Ingen dropp selger ${navn.midt} akkurat nå.` }
  }
  if (selgesI.length === 1) {
    const status = droppstatus(selgesI[0])
    return { sporsmal, svar: `${navn.forst} finnes i droppet ${droppnavn(selgesI[0])}.${status ? ` ${status}` : ""}` }
  }
  return { sporsmal, svar: `${navn.forst} finnes i droppene ${somListe(selgesI.map(droppnavn))}.` }
}

const utenTomme = (liste: (Sporsmal | null)[]) => liste.filter((par): par is Sporsmal => par !== null)

// «Plantebiblioteket har 13 sorter av Scabiosa. Alle er av arten sørgeskabiosa (Scabiosa atropurpurea).» Også i sidens beskrivelse.
export const sorterISlekten = (slekt: Slekt) => {
  const antall = slekt.arter.reduce((sum, art) => sum + art.sorter.length, 0)
  const sorter = `Plantebiblioteket har ${flere(antall, "sort", "sorter")} av ${slekt.navn}`
  if (slekt.arter.length === 1) {
    return `${sorter}. ${antall === 1 ? "Den" : "Alle"} er av arten ${artsnavnHelt(slekt.arter[0])}.`
  }
  return `${sorter}, fordelt på artene ${somListe(slekt.arter.map(artsnavnHelt))}.`
}

export const slektssporsmal = (slekt: Slekt): Sporsmal[] => {
  const navn = { midt: slekt.navn, forst: slekt.navn }
  const familier = new Set(slekt.arter.map((art) => art.familie))
  const familie = familier.size === 1 ? slekt.arter[0].familie : null
  return utenTomme([
    { sporsmal: `Hvor mange sorter av ${navn.midt} finnes i plantebiblioteket?`, svar: sorterISlekten(slekt) },
    familie ? { sporsmal: `Hvilken familie hører ${navn.midt} til?`, svar: `${navn.forst} hører til familien ${familie}.` } : null,
    ...slekt.arter.flatMap((art) => omArten(art, artensNavn(art), art)),
    hvorKjope(navn, slekt.selges_i),
  ])
}

// «Banana Scoop er en sort av sørgeskabiosa (Scabiosa atropurpurea) i serien Scoop fra Danziger.» Også i sidens beskrivelse.
export const hvaErSorten = (sort: SortISlekt) => {
  const serie = sort.serie
    ? ` i serien ${sort.serie.navn}${sort.serie.foredler ? ` fra ${sort.serie.foredler}` : ""}`
    : ""
  return `${sort.fullt_navn} er en sort av ${artsnavnHelt(sort.art)}${serie}.`
}

export const sortssporsmal = (sort: SortISlekt): Sporsmal[] => {
  const navn = { midt: sort.fullt_navn, forst: sort.fullt_navn }
  const blomst = cmISetning(sort.blomst_cm_min, sort.blomst_cm_max)
  return utenTomme([
    { sporsmal: `Hva er ${navn.midt}?`, svar: hvaErSorten(sort) },
    sort.farge ? { sporsmal: `Hvilken farge har ${navn.midt}?`, svar: `${navn.forst} er ${sort.farge}.` } : null,
    blomst ? { sporsmal: `Hvor stor er blomsten på ${navn.midt}?`, svar: `Blomsten på ${navn.midt} er ${blomst}.` } : null,
    ...omArten(sort.art, navn, hoydeFor(sort, sort.art)),
    hvorKjope(navn, sort.selges_i),
  ])
}
