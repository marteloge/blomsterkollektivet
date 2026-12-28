import { Bibliotekart, SelgesI, Slekt, SortISlekt } from "@lib/bk/typer"
import { merkene } from "@modules/bk/felles/bondemerke"
import { stor } from "@modules/bk/felles/format"
import { Hoyde, hoydeFor } from "./fakta"
import {
  artsnavnHelt,
  artsnavnMidt,
  cmISetning,
  fargeord,
  Formaterer,
  maned,
  navnPa,
  Oversetter,
  somListe,
} from "./tekster"

// Spørsmål og svar på slektssiden og sortssiden, for leserne og for svarmotorene (FAQPage).
// Hvert svar sier en opplysning fra plantebiblioteket med andre ord. Mangler opplysningen, stilles ikke spørsmålet.
// Ingen råd eller påstander om plantene som ikke står i dataene, heller ikke selvsagte.

export type Sporsmal = { sporsmal: string; svar: string }

// Navnet slik det skrives midt i og først i en setning. Sortsnavn er egennavn og skrives likt begge steder.
type Navn = { navn: string; navnForst: string }

const artensNavn = (art: Bibliotekart): Navn => {
  const navn = artsnavnMidt(art)
  return { navn, navnForst: stor(navn) }
}

const dato = (format: Formaterer, tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })

// «fra juli til september», «i juli» når månedene er like.
const blomstring = (t: Oversetter, format: Formaterer, fra: number | null, til: number | null) => {
  const forste = fra === null ? null : maned(format, fra)
  const siste = til === null ? null : maned(format, til)
  if (forste && siste) {
    return forste === siste ? t("faq.blomstring.i", { maned: forste }) : t("faq.blomstring.fraTil", { fra: forste, til: siste })
  }
  if (forste) {
    return t("faq.blomstring.fra", { fra: forste })
  }
  return siste ? t("faq.blomstring.til", { til: siste }) : null
}

const omArten = (
  t: Oversetter,
  format: Formaterer,
  art: Bibliotekart,
  navn: Navn,
  hoyde: Hoyde
): (Sporsmal | null)[] => {
  const hoydeTekst = cmISetning(t, hoyde.hoyde_cm_min, hoyde.hoyde_cm_max)
  const blomstrer = blomstring(t, format, art.blomstring_fra, art.blomstring_til)
  return [
    hoydeTekst ? { sporsmal: t("faq.hoyde.sporsmal", navn), svar: t("faq.hoyde.svar", { ...navn, hoyde: hoydeTekst }) } : null,
    {
      sporsmal: t("faq.levetid.sporsmal", navn),
      svar: t("faq.levetid.svar", { ...navn, levetid: navnPa(t, "levetid", art.levetid).toLowerCase() }),
    },
    blomstrer ? { sporsmal: t("faq.blomstrer.sporsmal", navn), svar: t("faq.blomstrer.svar", { ...navn, nar: blomstrer }) } : null,
    art.lys.length
      ? {
          sporsmal: t("faq.lys.sporsmal", navn),
          svar: t("faq.lys.svar", {
            ...navn,
            lys: somListe(format, art.lys.map((lys) => navnPa(t, "lys", lys).toLowerCase())),
          }),
        }
      : null,
    art.planteavstand_cm !== null
      ? {
          sporsmal: t("faq.planteavstand.sporsmal", navn),
          svar: t("faq.planteavstand.svar", { ...navn, cm: art.planteavstand_cm }),
        }
      : null,
    art.herdighet
      ? { sporsmal: t("faq.herdighet.sporsmal", navn), svar: t("faq.herdighet.svar", { ...navn, herdighet: art.herdighet }) }
      : null,
  ]
}

const droppnavn = (t: Oversetter, format: Formaterer, dropp: SelgesI) =>
  dropp.bonde
    ? t("faq.droppFra", { dropp: dropp.navn, bonde: merkene(format, [dropp.bonde, ...dropp.medbonder]) })
    : dropp.navn

// Status for ett dropp som en egen setning, slik den står i listen over dropp på siden.
const droppstatus = (t: Oversetter, format: Formaterer, dropp: SelgesI) => {
  if (dropp.status === "apent") {
    if (dropp.fase === "sluttsalg" && dropp.stenger_at) {
      return t("faq.status.sluttsalg", { dato: dato(format, dropp.stenger_at) })
    }
    return dropp.frist_at
      ? t("faq.status.apentFrist", { dato: dato(format, dropp.frist_at) })
      : t("faq.status.apent")
  }
  if (dropp.status === "kommer" || dropp.status === "planlagt") {
    return dropp.apner_at ? t("faq.status.apner", { dato: dato(format, dropp.apner_at) }) : t("faq.status.ikkeApnet")
  }
  return null
}

const hvorKjope = (t: Oversetter, format: Formaterer, navn: Navn, selgesI: SelgesI[]): Sporsmal => {
  const sporsmal = t("faq.kjope.sporsmal", navn)
  if (!selgesI.length) {
    return { sporsmal, svar: t("faq.kjope.ingen", navn) }
  }
  if (selgesI.length === 1) {
    const status = droppstatus(t, format, selgesI[0])
    const svar = t("faq.kjope.ett", { ...navn, dropp: droppnavn(t, format, selgesI[0]) })
    return { sporsmal, svar: status ? `${svar} ${status}` : svar }
  }
  return {
    sporsmal,
    svar: t("faq.kjope.flere", { ...navn, dropp: somListe(format, selgesI.map((dropp) => droppnavn(t, format, dropp))) }),
  }
}

const utenTomme = (liste: (Sporsmal | null)[]) => liste.filter((par): par is Sporsmal => par !== null)

// «Plantebiblioteket har 13 sorter av Scabiosa. Alle er av arten sørgeskabiosa (Scabiosa atropurpurea).» Også i sidens beskrivelse.
export const sorterISlekten = (t: Oversetter, format: Formaterer, slekt: Slekt) => {
  const antall = slekt.arter.reduce((sum, art) => sum + art.sorter.length, 0)
  if (slekt.arter.length === 1) {
    return t("faq.sorterISlekten.enArt", { antall, slekt: slekt.navn, art: artsnavnHelt(slekt.arter[0]) })
  }
  return t("faq.sorterISlekten.flereArter", {
    antall,
    slekt: slekt.navn,
    arter: somListe(format, slekt.arter.map(artsnavnHelt)),
  })
}

export const slektssporsmal = (t: Oversetter, format: Formaterer, slekt: Slekt): Sporsmal[] => {
  const navn = { navn: slekt.navn, navnForst: slekt.navn }
  const familier = new Set(slekt.arter.map((art) => art.familie))
  const familie = familier.size === 1 ? slekt.arter[0].familie : null
  return utenTomme([
    { sporsmal: t("faq.antall.sporsmal", navn), svar: sorterISlekten(t, format, slekt) },
    familie ? { sporsmal: t("faq.familie.sporsmal", navn), svar: t("faq.familie.svar", { ...navn, familie }) } : null,
    ...slekt.arter.flatMap((art) => omArten(t, format, art, artensNavn(art), art)),
    hvorKjope(t, format, navn, slekt.selges_i),
  ])
}

// «Banana Scoop er en sort av sørgeskabiosa (Scabiosa atropurpurea) i serien Scoop fra Danziger.» Også i sidens beskrivelse.
export const hvaErSorten = (t: Oversetter, sort: SortISlekt) => {
  const verdier = { sort: sort.fullt_navn, art: artsnavnHelt(sort.art) }
  if (!sort.serie) {
    return t("faq.hvaEr.svar", verdier)
  }
  return sort.serie.foredler
    ? t("faq.hvaEr.svarSerieForedler", { ...verdier, serie: sort.serie.navn, foredler: sort.serie.foredler })
    : t("faq.hvaEr.svarSerie", { ...verdier, serie: sort.serie.navn })
}

export const sortssporsmal = (t: Oversetter, format: Formaterer, sort: SortISlekt): Sporsmal[] => {
  const navn = { navn: sort.fullt_navn, navnForst: sort.fullt_navn }
  const blomst = cmISetning(t, sort.blomst_cm_min, sort.blomst_cm_max)
  const farge = fargeord(t, format, sort)
  return utenTomme([
    { sporsmal: t("faq.hvaEr.sporsmal", navn), svar: hvaErSorten(t, sort) },
    farge ? { sporsmal: t("faq.farge.sporsmal", navn), svar: t("faq.farge.svar", { ...navn, farge }) } : null,
    blomst ? { sporsmal: t("faq.blomst.sporsmal", navn), svar: t("faq.blomst.svar", { ...navn, blomst }) } : null,
    ...omArten(t, format, sort.art, navn, hoydeFor(sort, sort.art)),
    hvorKjope(t, format, navn, sort.selges_i),
  ])
}
