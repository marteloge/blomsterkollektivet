// NÅR DET SENDES, som en hel setning. Bonden skriver sendetiden med egne ord (dropp.sendes): som regel bare tiden,
// «April 2027», og da står den i setningen «Sendes april 2027». Men noen skriver hele setningen selv, som «Sendes ikke,
// dette er en prøve». Satt etter en fast «Sendes» ble det «Sendes sendes ikke …», og malen (Svev, #dropp) fant det.
// Begynner teksten med et av ordene under, er den bondens egen setning og står alene.
//
// Regelen står bare her. Droppsiden, kortene, kassen, kvitteringen og plantebiblioteket (bibliotek/tekster.ts) bruker
// den, så samme tekst fra bonden gir samme setning overalt.
//
// Kjent tak: ordlisten er en gjetning på hvordan bønder skriver, på de fire språkene butikken har. En annen hel
// setning («Pakkes i mars») slipper gjennom og blir satt etter etiketten. Varig løsning er at sendetiden er en
// dato eller en uke i Medusa, og fritekst et eget felt for unntak.
const EGEN_SETNING =
  /^(sendes|sendt|skickas|skickad|ships|shipped|shipping|sent|leveres|levert|levereras|delivered|hentes|hämtas|kan|klar|ikke|inte|not)\b/i

export type Sendetid = { egen: string } | { nar: string }

// Tiden står midt i en setning, med liten forbokstav: «Sendes april 2027». På engelsk har månedene stor forbokstav,
// så der står teksten som bonden skrev den: «Ships April 2027». Bondens egen setning får stor forbokstav. Begge
// mister punktum til slutt, så de kan stå i en tekst som setter punktum selv.
export function sendetid(sendes: string, sprak: string): Sendetid {
  const tekst = sendes.trim().replace(/[.!\s]+$/, "")
  if (EGEN_SETNING.test(tekst)) {
    return { egen: tekst.charAt(0).toUpperCase() + tekst.slice(1) }
  }
  return { nar: sprak === "en" ? tekst : tekst.charAt(0).toLowerCase() + tekst.slice(1) }
}

// Hele setningen uten punktum: bondens egen, eller malen med tiden («Sendes {nar}» i dropp.kort.sendes).
export const sendesetning = (sendes: string, sprak: string, mal: (nar: string) => string) => {
  const tid = sendetid(sendes, sprak)
  return "egen" in tid ? tid.egen : mal(tid.nar)
}
