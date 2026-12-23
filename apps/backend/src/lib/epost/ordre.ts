import type { MedusaContainer } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { lesBestilling, type Ordre } from "../kassevisning"
import { tekst } from "../tekster"
import { butikkLenke, escape, locale, merkene, sendEpost } from "../varsel"

// E-POSTENE OM EN BESTILLING: kvitteringen til kunden på språket hun bestilte på (ordre.metadata.sprak), og beskjed
// til bonden på hennes språk (bonde.sprak). Bygget med tabeller og systemskrift som e-postene om det man følger
// (src/lib/varsel.ts), for de fleste e-postprogram leser ikke stilark. Alt som er skrevet av kunder og bønder, escapes.
// En e-post som ikke kommer fram, stopper ingenting: ordren er lagt inn, og kvitteringen står i butikken.

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
const SERIF = "Georgia,'Times New Roman',serif"
const BLEKK = "#2b2220"
const DEMPET = "#7a6a63"
const MERKE = "#5e1a2b"
const LINJE = "#eadfd6"

// Kroner skrives «526,50 kr» på alle språk, som i butikken.
const kr = (sprak: string, belop: number) =>
  `${new Intl.NumberFormat(locale(sprak), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(belop)} kr`

// Adressen som én blokk, med linjeskift.
const adresseblokk = (linjer: string[]) =>
  `<p style="margin:0 0 12px;font:16px/1.55 ${SANS};color:${BLEKK}">${linjer.map(escape).join("<br>")}</p>`

const dato = (sprak: string, tid: Date | string) =>
  new Intl.DateTimeFormat(locale(sprak), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Oslo" }).format(
    new Date(tid)
  )

const avsnitt = (t: string, farge = BLEKK, storrelse = 16) =>
  `<p style="margin:0 0 12px;font:${storrelse}px/1.55 ${SANS};color:${farge}">${escape(t)}</p>`

// En rad med navn til venstre og beløp eller verdi til høyre.
const rad = (venstre: string, hoyre: string, { fet = false, under = "" } = {}) =>
  `<tr><td style="padding:8px 12px 8px 0;border-top:1px solid ${LINJE};font:${fet ? 700 : 400} 15px/1.4 ${SANS};color:${BLEKK}">` +
  `${escape(venstre)}${under ? `<br><span style="font-size:13px;color:${DEMPET}">${escape(under)}</span>` : ""}</td>` +
  `<td align="right" style="padding:8px 0;border-top:1px solid ${LINJE};font:${fet ? 700 : 600} 15px/1.4 ${SANS};` +
  `color:${BLEKK};white-space:nowrap">${escape(hoyre)}</td></tr>`

const tabell = (rader: string[]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 18px;border-collapse:collapse">${rader.join("")}</table>`

const overskrift = (t: string) => `<h2 style="margin:22px 0 6px;font:20px/1.3 ${SERIF};color:${MERKE}">${escape(t)}</h2>`

const knapp = (href: string, t: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0"><tr>` +
  `<td style="background:${MERKE};border-radius:999px"><a href="${escape(href)}" ` +
  `style="display:inline-block;padding:12px 24px;font:600 15px ${SANS};color:#ffffff;text-decoration:none">` +
  `${escape(t)}</a></td></tr></table>`

// «Skriv til <bonde>»: lenken går til kvitteringen, der kunden starter samtalen om bestillingen (innboksen).
const skrivTil = (sprak: string, merke: string, kvittering: string) =>
  `<p style="margin:0 0 12px;font:15px/1.55 ${SANS};color:${BLEKK}">${escape(tekst(sprak, "epost.ordre.sporsmal", { merke }))} ` +
  `<a href="${escape(kvittering)}" style="color:${MERKE}">${escape(tekst(sprak, "epost.samtale.skrivTil", { merke }))}</a></p>`

const antallTekst = (sprak: string, l: Ordre["linjer"][number]) =>
  l.type === "pakke"
    ? tekst(sprak, "epost.ordre.pakker", { antall: l.antall, plugger: l.plugger })
    : tekst(sprak, "epost.ordre.plugger", { antall: l.antall })

// Linjene og summen, slik Medusa regnet dem.
function varer(sprak: string, o: Ordre) {
  return tabell([
    ...o.linjer.map((l) => rad(l.navn, kr(sprak, l.sum), { under: antallTekst(sprak, l) })),
    rad(tekst(sprak, "epost.ordre.varer", { antall: o.plugger }), kr(sprak, o.sum.varer)),
    ...(o.sum.rabatt > 0 ? [rad(tekst(sprak, "epost.ordre.rabatt"), `−${kr(sprak, o.sum.rabatt)}`)] : []),
    rad(tekst(sprak, "epost.ordre.frakt"), kr(sprak, o.sum.frakt)),
    rad(tekst(sprak, "epost.ordre.total"), kr(sprak, o.sum.total), { fet: true }),
    rad(tekst(sprak, "epost.ordre.mva"), kr(sprak, o.sum.mva)),
  ])
}

const adresselinjer = (o: Ordre) =>
  o.adresse
    ? [
        `${o.adresse.fornavn} ${o.adresse.etternavn}`.trim(),
        o.adresse.adresse,
        `${o.adresse.postnummer} ${o.adresse.poststed}`.trim(),
        ...(o.adresse.telefon ? [o.adresse.telefon] : []),
      ]
    : []

function selger(sprak: string, o: Ordre) {
  const s = o.selger
  if (!s) {
    return ""
  }
  const adresse = [s.adresse, [s.postnummer, s.poststed].filter(Boolean).join(" ")].filter(Boolean).join(", ")
  const felt: [string, string | null][] = [
    [tekst(sprak, "epost.ordre.selger.navn"), s.merke],
    [tekst(sprak, "epost.ordre.selger.foretak"), s.firmanavn],
    [tekst(sprak, "epost.ordre.selger.orgnr"), s.orgnr],
    [tekst(sprak, "epost.ordre.selger.adresse"), adresse || null],
    [tekst(sprak, "epost.ordre.selger.epost"), s.epost],
  ]
  return (
    overskrift(tekst(sprak, "epost.ordre.selger.tittel")) +
    tabell(felt.flatMap(([navn, verdi]) => (verdi ? [rad(navn, verdi)] : []))) +
    avsnitt(tekst(sprak, "epost.ordre.selger.plattform", { merke: s.merke }), DEMPET, 14)
  )
}

function ramme(sprak: string, emne: string, innhold: string) {
  return [
    `<!doctype html><html lang="${escape(sprak)}"><head><meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(emne)}</title></head>`,
    `<body style="margin:0;padding:0;background:#f6f1ea">`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1ea">`,
    `<tr><td align="center" style="padding:24px 12px">`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:8px">`,
    `<tr><td style="padding:22px 28px 6px;font:600 14px ${SANS};color:${MERKE}">Blomsterkollektivet</td></tr>`,
    `<tr><td style="padding:8px 28px 24px">${innhold}</td></tr>`,
    `</table></td></tr></table></body></html>`,
  ].join("")
}

// Lenken som gjør brettet kunden har i droppet, til et tillegg til bestillingen, eller lager et nytt brett til det
// (apps/storefront/src/app/(butikk)/bestilling/[id]/legg-til/route.ts). Uten ny frakt, se src/lib/tillegg.ts.
const leggTilLenke = (container: MedusaContainer, o: Ordre) =>
  butikkLenke(container, `/bestilling/${o.id}/legg-til?nokkel=${encodeURIComponent(o.nokkel ?? "")}`)

// «Vil du ha flere plugger?» med lenken, så lenge droppet er åpent og bestillingen ikke er pakket.
const leggTil = (container: MedusaContainer, sprak: string, o: Ordre) =>
  o.status === "betalt" && o.dropp_apent
    ? `<p style="margin:0 0 12px;font:15px/1.55 ${SANS};color:${BLEKK}">${escape(tekst(sprak, "epost.ordre.leggTilTekst"))} ` +
      `<a href="${escape(leggTilLenke(container, o))}" style="color:${MERKE}">${escape(tekst(sprak, "epost.ordre.leggTil"))}</a></p>`
    : ""

// Bøndene droppet er fra, hovedbonden (selgeren) først: «Blom i vase og Blomster i Byen».
const fraBondene = (sprak: string, o: Ordre) =>
  merkene(sprak, [...(o.selger ? [o.selger] : []), ...o.dropp.medbonder])

// Til kunden: kvitteringen.
export async function sendKvittering(container: MedusaContainer, o: Ordre) {
  if (!o.epost) {
    return
  }
  const sprak = o.sprak
  const merke = o.selger?.merke ?? ""
  const kvittering = butikkLenke(container, `/bestilling/${o.id}?nokkel=${encodeURIComponent(o.nokkel ?? "")}`)
  const emne = tekst(sprak, "epost.ordre.kunde.emne", { nummer: o.nummer, merke })
  const adresse = adresselinjer(o)
  const innhold = [
    `<h1 style="margin:8px 0 12px;font:28px/1.25 ${SERIF};color:${BLEKK}">${escape(tekst(sprak, "epost.ordre.kunde.tittel"))}</h1>`,
    avsnitt(tekst(sprak, "epost.ordre.kunde.tekst", { merke, dropp: o.dropp.navn })),
    avsnitt(tekst(sprak, "epost.ordre.kunde.sendes", { sendes: o.dropp.sendes })),
    o.test ? avsnitt(tekst(sprak, "epost.ordre.test"), MERKE, 15) : "",
    avsnitt(tekst(sprak, "epost.ordre.nummer", { nummer: o.nummer, dato: dato(sprak, o.lagt_inn) }), DEMPET, 14),
    // Droppet er fra alle bøndene i det. Selgeren, som står ellers i kvitteringen, er hovedbonden alene.
    overskrift(tekst(sprak, "epost.ordre.bestilt", { dropp: o.dropp.navn, merke: fraBondene(sprak, o) })),
    varer(sprak, o),
    adresse.length ? overskrift(tekst(sprak, "epost.ordre.sendesTil")) + adresseblokk(adresse) : "",
    selger(sprak, o),
    leggTil(container, sprak, o),
    skrivTil(sprak, merke, kvittering),
    knapp(kvittering, tekst(sprak, "epost.ordre.kunde.lenke")),
    `<p style="margin:0 0 12px;font:14px/1.5 ${SANS};color:${DEMPET}">${escape(tekst(sprak, "epost.ordre.vilkar"))} ` +
      `<a href="${escape(`${kvittering}#vilkar`)}" style="color:${MERKE}">${escape(tekst(sprak, "epost.ordre.vilkarLenke"))}</a></p>`,
  ].join("")
  await sendEpost(container, "kvittering for bestilling", { til: [o.epost], emne, html: ramme(sprak, emne, innhold) })
}

// Til kunden: kvitteringen for et tillegg til bestillingen hun alt har i droppet (src/lib/tillegg.ts). Først det hun
// la til og betalte nå, så hele bestillingen slik den er etterpå. Lenken går til bestillingen, med tilleggets nøkkel.
export async function sendTilleggKvittering(container: MedusaContainer, tillegg: Ordre, hele: Ordre) {
  if (!tillegg.epost) {
    return
  }
  const sprak = tillegg.sprak
  const merke = hele.selger?.merke ?? tillegg.selger?.merke ?? ""
  const kvittering = butikkLenke(container, `/bestilling/${tillegg.id}?nokkel=${encodeURIComponent(tillegg.nokkel ?? "")}`)
  const emne = tekst(sprak, "epost.ordre.tillegg.emne", { nummer: hele.nummer, merke })
  const adresse = adresselinjer(hele)
  const innhold = [
    `<h1 style="margin:8px 0 12px;font:28px/1.25 ${SERIF};color:${BLEKK}">${escape(tekst(sprak, "epost.ordre.tillegg.tittel"))}</h1>`,
    avsnitt(tekst(sprak, "epost.ordre.tillegg.tekst", { merke, dropp: hele.dropp.navn })),
    avsnitt(tekst(sprak, "epost.ordre.kunde.sendes", { sendes: hele.dropp.sendes })),
    tillegg.test ? avsnitt(tekst(sprak, "epost.ordre.test"), MERKE, 15) : "",
    avsnitt(
      tekst(sprak, "epost.ordre.tillegg.nummer", { tillegg: tillegg.nummer, nummer: hele.nummer, dato: dato(sprak, tillegg.lagt_inn) }),
      DEMPET,
      14
    ),
    overskrift(tekst(sprak, "epost.ordre.tillegg.lagtTil")),
    varer(sprak, tillegg),
    overskrift(tekst(sprak, "epost.ordre.tillegg.hele")),
    varer(sprak, hele),
    adresse.length ? overskrift(tekst(sprak, "epost.ordre.sendesTil")) + adresseblokk(adresse) : "",
    selger(sprak, tillegg),
    skrivTil(sprak, merke, kvittering),
    knapp(kvittering, tekst(sprak, "epost.ordre.kunde.lenke")),
    `<p style="margin:0 0 12px;font:14px/1.5 ${SANS};color:${DEMPET}">${escape(tekst(sprak, "epost.ordre.vilkar"))} ` +
      `<a href="${escape(`${kvittering}#vilkar`)}" style="color:${MERKE}">${escape(tekst(sprak, "epost.ordre.vilkarLenke"))}</a></p>`,
  ].join("")
  await sendEpost(container, "kvittering for tillegg", { til: [tillegg.epost], emne, html: ramme(sprak, emne, innhold) })
}

// Til kunden: hun prøvde å bestille i et dropp der e-posten alt har en åpen bestilling (src/workflows/kasse/
// forbered-kasse.ts). E-posten går til adressen bestillingen ble gjort med, og har lenken til å legge til på den.
// Høyst én hvert tiende minutt per bestilling, så ingen kan fylle innboksen hennes ved å prøve mange ganger.
const MELLOM_LENKER = 10 * 60 * 1000

// Sant når e-posten med dette merket gikk til bestillingen for kortere enn «mellom» siden. Ellers merkes den nå.
// Merket står på ordren (metadata), så det holder over omstart.
async function sendtNylig(container: MedusaContainer, order_id: string, felt: string, mellom: number) {
  const ordre = container.resolve(Modules.ORDER)
  const { metadata } = await ordre.retrieveOrder(order_id, { select: ["id", "metadata"] })
  const sist = typeof metadata?.[felt] === "string" ? Date.parse(metadata[felt] as string) : 0
  if (Date.now() - sist < mellom) {
    return true
  }
  await ordre.updateOrders([{ id: order_id, metadata: { ...(metadata ?? {}), [felt]: new Date().toISOString() } }])
  return false
}

export async function sendTilleggslenke(container: MedusaContainer, order_id: string) {
  const o = await lesBestilling(container, order_id)
  if (!o?.epost || !o.kan_legge_til || (await sendtNylig(container, o.id, "tilleggslenke_sendt_at", MELLOM_LENKER))) {
    return
  }
  const sprak = o.sprak
  const emne = tekst(sprak, "epost.ordre.lenke.emne", { dropp: o.dropp.navn })
  const innhold = [
    `<h1 style="margin:8px 0 12px;font:28px/1.25 ${SERIF};color:${BLEKK}">${escape(tekst(sprak, "epost.ordre.lenke.tittel", { dropp: o.dropp.navn }))}</h1>`,
    avsnitt(tekst(sprak, "epost.ordre.lenke.tekst", { dropp: o.dropp.navn, nummer: o.nummer })),
    knapp(leggTilLenke(container, o), tekst(sprak, "epost.ordre.leggTil")),
    avsnitt(tekst(sprak, "epost.ordre.lenke.ikkeDeg"), DEMPET, 14),
  ].join("")
  await sendEpost(container, "lenke til å legge til på bestillingen", { til: [o.epost], emne, html: ramme(sprak, emne, innhold) })
}

// E-POSTENE OM AT KUNDEN KAN LEGGE TIL (src/workflows/ordre/kjopervarsel.ts). Nederst står hvorfor hun får dem, og
// lenken til kvitteringen, der hun slår dem av med en knapp. Ikke en lenke som slår av når den åpnes, for
// e-postprogrammer åpner lenker på forhånd.
const varselAv = (container: MedusaContainer, sprak: string, o: Ordre) =>
  `<p style="margin:18px 0 0;font:13px/1.5 ${SANS};color:${DEMPET}">${escape(tekst(sprak, "epost.ordre.varsel.hvorfor", { dropp: o.dropp.navn }))} ` +
  `<a href="${escape(butikkLenke(container, `/bestilling/${o.id}?nokkel=${encodeURIComponent(o.nokkel ?? "")}#varsel`))}" style="color:${DEMPET}">` +
  `${escape(tekst(sprak, "epost.ordre.varsel.av"))}</a></p>`

// Til kunden: bonden har lagt til sorter i droppet, eller fylt på noen som var utsolgt. Høyst én i døgnet per
// bestilling, så en bonde som lagrer flere ganger, ikke fyller innboksen.
const MELLOM_FYLT_PA = 24 * 60 * 60 * 1000

export async function sendMerLagtTil(container: MedusaContainer, o: Ordre, sorter: string[]) {
  if (!o.epost || !sorter.length || (await sendtNylig(container, o.id, "fylt_pa_varslet_at", MELLOM_FYLT_PA))) {
    return
  }
  const sprak = o.sprak
  const emne = tekst(sprak, "epost.ordre.fyltPa.emne", { dropp: o.dropp.navn })
  const innhold = [
    `<h1 style="margin:8px 0 12px;font:28px/1.25 ${SERIF};color:${BLEKK}">${escape(emne)}</h1>`,
    avsnitt(
      tekst(sprak, "epost.ordre.fyltPa.tekst", {
        merke: fraBondene(sprak, o),
        bonder: o.dropp.medbonder.length + 1,
        dropp: o.dropp.navn,
      })
    ),
    `<ul style="margin:0 0 12px;padding:0 0 0 20px;font:600 16px/1.6 ${SANS};color:${BLEKK}">${sorter.map((sort) => `<li>${escape(sort)}</li>`).join("")}</ul>`,
    avsnitt(tekst(sprak, "epost.ordre.fyltPa.utenFrakt", { nummer: o.nummer })),
    knapp(leggTilLenke(container, o), tekst(sprak, "epost.ordre.leggTil")),
    varselAv(container, sprak, o),
  ].join("")
  await sendEpost(container, "mer er lagt til i droppet", { til: [o.epost], emne, html: ramme(sprak, emne, innhold) })
}

// Til kunden: droppet stenger om tre dager. Fram til da kan hun legge til på bestillingen uten ny frakt.
export async function sendStengerSnart(container: MedusaContainer, o: Ordre) {
  if (!o.epost || !o.dropp.frist_at) {
    return
  }
  const sprak = o.sprak
  const merke = o.selger?.merke ?? ""
  const frist = new Intl.DateTimeFormat(locale(sprak), { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Oslo" }).format(
    new Date(o.dropp.frist_at)
  )
  const emne = tekst(sprak, "epost.ordre.stenger.emne", { dropp: o.dropp.navn, dato: frist })
  const innhold = [
    `<h1 style="margin:8px 0 12px;font:28px/1.25 ${SERIF};color:${BLEKK}">${escape(emne)}</h1>`,
    avsnitt(tekst(sprak, "epost.ordre.stenger.tekst", { merke, nummer: o.nummer, dato: frist })),
    avsnitt(tekst(sprak, "epost.ordre.stenger.ellers")),
    knapp(leggTilLenke(container, o), tekst(sprak, "epost.ordre.leggTil")),
    varselAv(container, sprak, o),
  ].join("")
  await sendEpost(container, "droppet stenger snart, til kjøperne", { til: [o.epost], emne, html: ramme(sprak, emne, innhold) })
}

// Til kunden: pakken er sendt, med sporingsnummeret når bonden har lagt det inn (src/workflows/ordre/ordre.ts).
export async function sendPakkenErSendt(container: MedusaContainer, o: Ordre, sporingsnummer: string | null) {
  if (!o.epost) {
    return
  }
  const sprak = o.sprak
  const merke = o.selger?.merke ?? ""
  const emne = tekst(sprak, "epost.ordre.sendt.emne", { merke })
  const kvittering = butikkLenke(container, `/bestilling/${o.id}?nokkel=${encodeURIComponent(o.nokkel ?? "")}`)
  const innhold = [
    `<h1 style="margin:8px 0 12px;font:28px/1.25 ${SERIF};color:${BLEKK}">${escape(tekst(sprak, "epost.ordre.sendt.tittel"))}</h1>`,
    avsnitt(tekst(sprak, "epost.ordre.sendt.tekst", { merke, dropp: o.dropp.navn })),
    sporingsnummer
      ? `<p style="margin:0 0 12px;font:600 17px/1.5 ${SANS};color:${BLEKK}">${escape(tekst(sprak, "epost.ordre.sendt.sporing", { sporingsnummer }))}</p>`
      : avsnitt(tekst(sprak, "epost.ordre.sendt.utenSporing"), DEMPET, 15),
    avsnitt(tekst(sprak, "epost.ordre.nummer", { nummer: o.nummer, dato: dato(sprak, o.lagt_inn) }), DEMPET, 14),
    varer(sprak, o),
    adresselinjer(o).length ? overskrift(tekst(sprak, "epost.ordre.sendesTil")) + adresseblokk(adresselinjer(o)) : "",
    avsnitt(tekst(sprak, "epost.ordre.sendt.pakkUt")),
    skrivTil(sprak, merke, kvittering),
    knapp(kvittering, tekst(sprak, "epost.ordre.kunde.lenke")),
  ].join("")
  await sendEpost(container, "pakken er sendt", { til: [o.epost], emne, html: ramme(sprak, emne, innhold) })
}

// Til kunden: bonden har endret når droppet sendes (src/subscribers/sendetid-endret.ts).
export async function sendNySendetid(container: MedusaContainer, o: Ordre, sendes: string) {
  if (!o.epost) {
    return
  }
  const sprak = o.sprak
  const merke = o.selger?.merke ?? ""
  const emne = tekst(sprak, "epost.ordre.sendetid.emne", { dropp: o.dropp.navn })
  const kvittering = butikkLenke(container, `/bestilling/${o.id}?nokkel=${encodeURIComponent(o.nokkel ?? "")}`)
  const innhold = [
    `<h1 style="margin:8px 0 12px;font:28px/1.25 ${SERIF};color:${BLEKK}">${escape(emne)}</h1>`,
    avsnitt(tekst(sprak, "epost.ordre.sendetid.tekst", { merke, dropp: o.dropp.navn })),
    `<p style="margin:0 0 12px;font:600 17px/1.5 ${SANS};color:${BLEKK}">${escape(tekst(sprak, "epost.ordre.sendetid.ny", { sendes }))}</p>`,
    avsnitt(tekst(sprak, "epost.ordre.sendetid.uendret", { nummer: o.nummer })),
    skrivTil(sprak, merke, kvittering),
    knapp(kvittering, tekst(sprak, "epost.ordre.kunde.lenke")),
  ].join("")
  await sendEpost(container, "ny sendetid", { til: [o.epost], emne, html: ramme(sprak, emne, innhold) })
}

// Til bonden: en ny bestilling i droppet hennes. Navn, adresse og telefon trenger hun for å sende. Kundens e-post
// får hun ikke (docs/api-og-mcp.md, «Personvern»).
export async function sendNyOrdreTilBonden(container: MedusaContainer, o: Ordre) {
  const til = o.bonde.eposter.length ? o.bonde.eposter : o.bonde.epost ? [o.bonde.epost] : []
  if (!til.length) {
    return
  }
  const sprak = o.bonde.sprak
  const navn = o.adresse ? `${o.adresse.fornavn} ${o.adresse.etternavn}`.trim() : ""
  const emne = tekst(sprak, "epost.ordre.bonde.emne", { dropp: o.dropp.navn, nummer: o.nummer })
  const innhold = [
    `<h1 style="margin:8px 0 12px;font:28px/1.25 ${SERIF};color:${BLEKK}">${escape(emne)}</h1>`,
    avsnitt(tekst(sprak, "epost.ordre.bonde.tekst", { navn, dropp: o.dropp.navn, plugger: o.plugger })),
    o.test ? avsnitt(tekst(sprak, "epost.ordre.test"), MERKE, 15) : "",
    avsnitt(tekst(sprak, "epost.ordre.nummer", { nummer: o.nummer, dato: dato(sprak, o.lagt_inn) }), DEMPET, 14),
    varer(sprak, o),
    overskrift(tekst(sprak, "epost.ordre.sendesTil")),
    adresseblokk(adresselinjer(o)),
    knapp(
      butikkLenke(container, o.dropp.handle ? `/admin/dropp/${encodeURIComponent(o.dropp.handle)}/ordre` : "/admin/dropp"),
      tekst(sprak, "epost.ordre.bonde.lenke")
    ),
  ].join("")
  await sendEpost(container, "ny bestilling til bonden", { til, emne, html: ramme(sprak, emne, innhold) })
}

// Til bonden: kunden har lagt til på en bestilling. Først det som er nytt, så hele pakken slik den skal sendes.
export async function sendTilleggTilBonden(container: MedusaContainer, tillegg: Ordre, hele: Ordre) {
  const til = hele.bonde.eposter.length ? hele.bonde.eposter : hele.bonde.epost ? [hele.bonde.epost] : []
  if (!til.length) {
    return
  }
  const sprak = hele.bonde.sprak
  const navn = hele.adresse ? `${hele.adresse.fornavn} ${hele.adresse.etternavn}`.trim() : ""
  const emne = tekst(sprak, "epost.ordre.bonde.tilleggEmne", { dropp: hele.dropp.navn, nummer: hele.nummer })
  const innhold = [
    `<h1 style="margin:8px 0 12px;font:28px/1.25 ${SERIF};color:${BLEKK}">${escape(emne)}</h1>`,
    avsnitt(tekst(sprak, "epost.ordre.bonde.tilleggTekst", { navn, dropp: hele.dropp.navn, plugger: tillegg.plugger, nummer: hele.nummer })),
    tillegg.test ? avsnitt(tekst(sprak, "epost.ordre.test"), MERKE, 15) : "",
    avsnitt(
      tekst(sprak, "epost.ordre.tillegg.nummer", { tillegg: tillegg.nummer, nummer: hele.nummer, dato: dato(sprak, tillegg.lagt_inn) }),
      DEMPET,
      14
    ),
    overskrift(tekst(sprak, "epost.ordre.tillegg.lagtTil")),
    varer(sprak, tillegg),
    overskrift(tekst(sprak, "epost.ordre.bonde.helePakken")),
    varer(sprak, hele),
    overskrift(tekst(sprak, "epost.ordre.sendesTil")),
    adresseblokk(adresselinjer(hele)),
    knapp(
      butikkLenke(container, hele.dropp.handle ? `/admin/dropp/${encodeURIComponent(hele.dropp.handle)}/ordre` : "/admin/dropp"),
      tekst(sprak, "epost.ordre.bonde.lenke")
    ),
  ].join("")
  await sendEpost(container, "tillegg til bestilling, til bonden", { til, emne, html: ramme(sprak, emne, innhold) })
}
