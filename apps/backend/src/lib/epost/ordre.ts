import type { MedusaContainer } from "@medusajs/framework/types"
import type { Ordre } from "../kassevisning"
import { tekst } from "../tekster"
import { butikkLenke, escape, locale, sendEpost } from "../varsel"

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
    overskrift(tekst(sprak, "epost.ordre.bestilt", { dropp: o.dropp.navn, merke })),
    varer(sprak, o),
    adresse.length ? overskrift(tekst(sprak, "epost.ordre.sendesTil")) + adresseblokk(adresse) : "",
    selger(sprak, o),
    skrivTil(sprak, merke, kvittering),
    knapp(kvittering, tekst(sprak, "epost.ordre.kunde.lenke")),
    `<p style="margin:0 0 12px;font:14px/1.5 ${SANS};color:${DEMPET}">${escape(tekst(sprak, "epost.ordre.vilkar"))} ` +
      `<a href="${escape(`${kvittering}#vilkar`)}" style="color:${MERKE}">${escape(tekst(sprak, "epost.ordre.vilkarLenke"))}</a></p>`,
  ].join("")
  await sendEpost(container, "kvittering for bestilling", { til: [o.epost], emne, html: ramme(sprak, emne, innhold) })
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
