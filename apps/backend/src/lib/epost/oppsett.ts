import { tekst as oversett } from "../tekster"
import { escape, locale } from "../varsel"
import { MORK, type Eposttema } from "./tema"

// OPPSETTET alle e-postene bygges av (docs/epost.md del 5, skissene i design/blaatrykk/epost-*.html). Hver kloss gir
// både HTML og tekstutgaven, så tekstutgaven ikke kan glemmes. HTML-en er tabeller med stilene inline og 600 px, for
// Gmail og Outlook leser ikke alltid stilark. Stilarket har bare det som ikke kan stå inline: smal skjerm og mørk
// modus. Alt som er tekst, escapes her, også det kunder og bønder har skrevet. Ingen kloss tar HTML inn.
//
// Bruk: dokument(tema, { sprak, emne, forhandstekst }, [topp(), tittel({ tittel }), avsnitt([...]), knapp(lenke),
// bunn({ fordi })]). Tomme plasser (null, false) hoppes over.

export type Lenke = { href: string; tekst: string }
// Tekst med enkle lenker: en streng, en lenke, eller flere etter hverandre.
export type Inline = string | Lenke | (string | Lenke)[]
export type Bit = { html: string; tekst: string }
export type Kloss = (t: Eposttema) => Bit

export const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
const SERIF = "Georgia,'Times New Roman',serif"
const MONO = "Menlo,Consolas,'Courier New',monospace"
const HVIT = "#ffffff"

const TABELL = `role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"`
const tittelskrift = (t: Eposttema, storrelse: string) =>
  t.skrift === "serif" ? `400 ${storrelse} ${SERIF}` : `600 ${storrelse} ${SANS}`

// Innholdet i en kloss står i en rad med luft på sidene (bk-inn blir smalere på mobil).
const rad = (innhold: string, stil = "") =>
  `<table ${TABELL}><tr><td class="bk-inn" style="padding:0 36px;${stil}">${innhold}</td></tr></table>`

const lenkeHtml = (l: Lenke, t: Eposttema, klasse = "bk-lenke", farge = t.lenke) =>
  `<a class="${klasse}" href="${escape(l.href)}" style="color:${farge};text-decoration:underline">${escape(l.tekst)}</a>`

const deler = (inline: Inline) => (Array.isArray(inline) ? inline : [inline])

// «e-post» brytes ikke etter bindestreken.
const html = (inline: Inline, t: Eposttema, klasse?: string, farge?: string) =>
  deler(inline)
    .map((d) => (typeof d === "string" ? escape(d).replace(/e-post/gi, (o) => `<span style="white-space:nowrap">${o}</span>`) : lenkeHtml(d, t, klasse, farge)))
    .join("")

// I tekstutgaven står adressen etter lenketeksten.
export const ren = (inline: Inline) =>
  deler(inline)
    .map((d) => (typeof d === "string" ? d : `${d.tekst} (${d.href})`))
    .join("")

const p = (klasse: string, stil: string, innhold: string) => `<p class="${klasse}" style="${stil}">${innhold}</p>`

// DOKUMENTET: doctype, språk, color-scheme, stilarket, forhåndsteksten, bunnflaten, kortet, og tabellen på 600 px
// som bare Outlook på Windows ser.
export function dokument(
  t: Eposttema,
  { sprak, emne, forhandstekst }: { sprak: string; emne: string; forhandstekst: string },
  klosser: (Kloss | null | false | undefined)[]
) {
  const biter = klosser.filter((k): k is Kloss => !!k).map((k) => k(t))
  const fyll = "&#8199;&#847;".repeat(60)
  const html = [
    `<!doctype html>`,
    `<html lang="${escape(sprak)}" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">`,
    `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`,
    `<meta name="x-apple-disable-message-reformatting">`,
    `<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">`,
    `<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">`,
    `<title>${escape(emne)}</title>`,
    `<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>`,
    `<style>body,table,td,p,a,h1,h2{font-family:Arial,sans-serif!important}</style><![endif]-->`,
    `<style>${stilark(t)}</style></head>`,
    `<body class="bk-bunn" style="margin:0;padding:0;background:${t.bunn}">`,
    // Det innboksen viser etter emnet. Fylt ut med tomrom, så resten av e-posten ikke lekker inn.
    `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escape(forhandstekst)}${fyll}</div>`,
    `<table ${TABELL} class="bk-bunn" style="background:${t.bunn}"><tr><td align="center" class="bk-ramme" style="padding:28px 12px">`,
    `<!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->`,
    `<table ${TABELL} style="max-width:600px;margin:0 auto"><tr>`,
    `<td class="bk-kort" style="background:${HVIT};border-radius:14px;overflow:hidden">`,
    ...biter.map((b) => b.html),
    `</td></tr></table>`,
    `<!--[if mso]></td></tr></table><![endif]-->`,
    `</td></tr></table></body></html>`,
  ].join("\n")
  const tekst = biter
    .map((b) => b.tekst.trim())
    .filter(Boolean)
    .join("\n\n")
  return { html, tekst: `${tekst}\n` }
}

function stilark(t: Eposttema) {
  const m = t.mork
  const tekstfarger = [
    `.bk-topptekst{color:${m.tittel}!important}`,
    `.bk-tekst{color:${MORK.tekst}!important}`,
    `.bk-dempet{color:${MORK.dempet}!important}`,
    `.bk-tittel{color:${m.tittel}!important}`,
    `.bk-lenke{color:${m.lenke}!important}`,
    `.bk-knapptekst{color:${m.knapptekst}!important}`,
    `.bk-linje{border-color:${MORK.linje}!important}`,
  ]
  return [
    "body{margin:0;padding:0;-webkit-text-size-adjust:100%}",
    "a{text-decoration-thickness:1px;text-underline-offset:2px}",
    "@media (max-width:620px){.bk-ramme{padding:0!important}.bk-kort{border-radius:0!important}" +
      ".bk-inn{padding-left:20px!important;padding-right:20px!important}" +
      ".bk-h1{font-size:26px!important;line-height:32px!important}}",
    "@media (prefers-color-scheme:dark){" +
      [
        `.bk-bunn{background:${MORK.bunn}!important}`,
        `.bk-kort{background:${MORK.kort}!important}`,
        `.bk-topp{background:${m.topp}!important;border-color:${MORK.linje}!important}`,
        ...tekstfarger,
        `.bk-knapp{background:${m.knapp}!important}`,
        `.bk-boks{background:${MORK.boks}!important;border-color:${MORK.linje}!important}`,
        ".bk-test{background:#3b3204!important;color:#ffe58a!important;border-color:#6b5a08!important}",
        `.bk-kode{background:${MORK.boks}!important;color:${MORK.tekst}!important;border-color:${m.tittel}!important}`,
      ].join("") +
      "}",
    // Outlook.com i mørk modus bytter selv bakgrunnen, og leser bare tekstfargene herfra.
    tekstfarger.map((regel) => `[data-ogsc] ${regel}`).join(""),
  ].join("\n")
}

// TESTMERKET: gult felt øverst når betalingen er i testmodus. Settes av betalingen, ikke av e-posten.
export const testmerke =
  (tekst: string): Kloss =>
  () => ({
    html:
      `<table ${TABELL}><tr><td class="bk-test bk-inn" style="padding:12px 36px;background:#fff3c4;` +
      `border-bottom:1px solid #e9d27a;font:700 15px/22px ${SANS};color:#5a4300">${escape(tekst)}</td></tr></table>`,
    tekst: `*** ${tekst} ***`,
  })

// TOPPEN: logoen på en hvit, rund flate, merket og «via Blomsterkollektivet». Uten bonde: «Blomsterkollektivet».
// lenker står små og til høyre over merket («Velg hva du får · Meld av» hos følgerne).
export const topp =
  (lenker: Lenke[] = []): Kloss =>
  (t) => {
    const logo = t.merke && t.logo
      ? `<td width="64" style="padding:0 14px 0 0;vertical-align:middle;line-height:0">` +
        `<img src="${escape(t.logo)}" width="56" height="56" alt="" ` +
        `style="display:block;width:56px;height:56px;border:0;border-radius:50%;background:${HVIT}"></td>`
      : ""
    const merke = t.merke
      ? `<span class="bk-topptekst" style="display:block;font:${tittelskrift(t, "22px/26px")};color:${t.tittel}">${escape(t.merke)}</span>` +
        `<span class="bk-dempet" style="display:block;font:13px/18px ${SANS};color:${t.dempet}">via Blomsterkollektivet</span>`
      : `<span class="bk-topptekst" style="display:block;font:400 22px/28px ${SERIF};color:${t.tittel}">Blomsterkollektivet</span>`
    const ovenfor = lenker.length
      ? `<p class="bk-dempet" style="margin:0 0 10px;text-align:right;font:12px/18px ${SANS};color:${t.dempet}">` +
        lenker.map((l) => lenkeHtml(l, t, "bk-dempet", t.dempet)).join(" &nbsp;·&nbsp; ") +
        `</p>`
      : ""
    return {
      html:
        `<table ${TABELL}><tr><td class="bk-topp bk-inn bk-linje" style="padding:${lenker.length ? 12 : 20}px 36px 20px;` +
        `background:${t.bunn};border-bottom:1px solid ${t.linje}">${ovenfor}` +
        `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${logo}` +
        `<td style="vertical-align:middle">${merke}</td></tr></table></td></tr></table>`,
      tekst: [
        t.merke ? `${t.merke} via Blomsterkollektivet` : "Blomsterkollektivet",
        ...lenker.map((l) => `${l.tekst}: ${l.href}`),
      ].join("\n"),
    }
  }

// TITTELEN, med overlinje (dempet og liten). niva 2 er en mindre tittel midt i e-posten.
export const tittel =
  ({ overlinje, tittel, niva = 1 }: { overlinje?: string | null; tittel: string; niva?: 1 | 2 }): Kloss =>
  (t) => {
    const over = overlinje
      ? p("bk-dempet", `margin:0 0 8px;font:600 14px/20px ${SANS};color:${t.dempet}`, escape(overlinje))
      : ""
    const h =
      niva === 1
        ? `<h1 class="bk-tittel bk-h1" style="margin:0 0 14px;font:${tittelskrift(t, "30px/36px")};color:${t.tittel}">${escape(tittel)}</h1>`
        : `<h2 class="bk-tittel" style="margin:10px 0 8px;font:${tittelskrift(t, "20px/26px")};color:${t.tittel}">${escape(tittel)}</h2>`
    return {
      html: rad(over + h, niva === 1 ? "padding-top:30px" : ""),
      tekst: [overlinje, niva === 1 ? tittel.toUpperCase() : tittel].filter(Boolean).join("\n"),
    }
  }

// AVSNITT: brødtekst, bare tekst og enkle lenker. liten: 15 px, for det som står under knappen.
export const avsnitt =
  (tekster: Inline[], { liten = false, dempet = false }: { liten?: boolean; dempet?: boolean } = {}): Kloss =>
  (t) => ({
    html: rad(
      tekster
        .map((a) =>
          p(
            dempet ? "bk-dempet" : "bk-tekst",
            `margin:0 0 14px;font:${liten || dempet ? "15px/23px" : "16px/25px"} ${SANS};color:${dempet ? t.dempet : t.blekk}`,
            html(a, t)
          )
        )
        .join("")
    ),
    tekst: tekster.map(ren).join("\n\n"),
  })

// HILSEN fra bonden (Pro), eller meldinger som siteres: en strek til venstre, og signaturen under. sitat: vanlig
// skrift, for meldinger fra kunder og bønder.
export const hilsen =
  ({ tekster, signatur, sitat = false }: { tekster: string[]; signatur?: string | null; sitat?: boolean }): Kloss =>
  (t) => ({
    html: rad(
      `<table ${TABELL} style="margin:4px 0 18px"><tr><td class="bk-linje" style="border-left:3px solid ${t.tittel};padding:2px 0 2px 16px">` +
        tekster
          .map((a) =>
            p(
              "bk-tekst",
              `margin:0 0 6px;font:${sitat ? `16px/25px ${SANS}` : `italic 17px/26px ${SERIF}`};color:${t.blekk}`,
              escape(a).replace(/\n/g, "<br>")
            )
          )
          .join("") +
        (signatur ? p("bk-dempet", `margin:0;font:14px/20px ${SANS};color:${t.dempet}`, escape(signatur)) : "") +
        `</td></tr></table>`
    ),
    tekst: [...tekster.map((a) => a.replace(/^/gm, "> ")), signatur ? `> ${signatur}` : null].filter(Boolean).join("\n>\n"),
  })

export type Faktum = { navn: string; verdi: Inline }

// FAKTA: to kolonner, navn og verdi, med en strek over hver rad.
export const fakta =
  (rader: Faktum[]): Kloss =>
  (t) => ({
    html: rad(
      `<table ${TABELL} style="margin:0 0 22px;border-collapse:collapse">` +
        rader
          .map(
            (r) =>
              `<tr><td class="bk-dempet bk-linje" valign="top" style="padding:9px 14px 9px 0;border-top:1px solid ${t.linje};` +
              `width:34%;font:14px/21px ${SANS};color:${t.dempet}">${html(r.navn, t)}</td>` +
              `<td class="bk-tekst bk-linje" valign="top" style="padding:9px 0;border-top:1px solid ${t.linje};` +
              `font:600 15px/21px ${SANS};color:${t.blekk}">${html(r.verdi, t)}</td></tr>`
          )
          .join("") +
        `</table>`
    ),
    tekst: rader.map((r) => `${r.navn}: ${ren(r.verdi)}`).join("\n"),
  })

export type Ordrelinje = { navn: string; detalj?: string | null; belop: string; bilde?: string | null }
export type Sumlinje = { navn: string; belop: string }

// ORDRETABELLEN: linjene (navn, antall og pris under, beløpet til høyre, valgfritt bilde), summene, totalen med tykk
// strek, merverdiavgiften og en merknad. Beløpene kommer ferdig skrevet, slik Medusa eller Stripe regnet dem.
export const ordretabell =
  (o: {
    tittel?: string | null
    linjer: Ordrelinje[]
    summer?: Sumlinje[]
    total?: Sumlinje | null
    mva?: Sumlinje | null
    merknad?: string | null
  }): Kloss =>
  (t) => {
    const belop = `white-space:nowrap;font:600 15px/21px ${SANS};color:${t.blekk}`
    const linjer = o.linjer
      .map((l) => {
        const bilde = l.bilde
          ? `<td width="56" valign="top" style="padding:10px 12px 10px 0;line-height:0"><img src="${escape(l.bilde)}" ` +
            `width="44" height="44" alt="" style="display:block;width:44px;height:44px;border:0;border-radius:8px"></td>`
          : ""
        return (
          `<tr><td class="bk-linje" colspan="2" style="border-top:1px solid ${t.linje};padding:0"><table ${TABELL}><tr>${bilde}` +
          `<td valign="top" style="padding:10px 12px 10px 0">` +
          `<span class="bk-tekst" style="display:block;font:600 15px/21px ${SANS};color:${t.blekk}">${escape(l.navn)}</span>` +
          (l.detalj
            ? `<span class="bk-dempet" style="display:block;font:14px/20px ${SANS};color:${t.dempet}">${escape(l.detalj)}</span>`
            : "") +
          `</td><td align="right" valign="top" class="bk-tekst" style="padding:10px 0;${belop}">${escape(l.belop)}</td>` +
          `</tr></table></td></tr>`
        )
      })
      .join("")
    const sum = (s: Sumlinje) =>
      `<tr><td class="bk-tekst bk-linje" style="padding:8px 12px 8px 0;border-top:1px solid ${t.linje};font:15px/21px ${SANS};color:${t.blekk}">${escape(s.navn)}</td>` +
      `<td align="right" class="bk-tekst bk-linje" style="padding:8px 0;border-top:1px solid ${t.linje};${belop}">${escape(s.belop)}</td></tr>`
    const total = o.total
      ? `<tr><td class="bk-tekst bk-linje" style="padding:12px 12px 6px 0;border-top:2px solid ${t.blekk};font:700 17px/24px ${SANS};color:${t.blekk}">${escape(o.total.navn)}</td>` +
        `<td align="right" class="bk-tekst bk-linje" style="padding:12px 0 6px;border-top:2px solid ${t.blekk};white-space:nowrap;font:700 17px/24px ${SANS};color:${t.blekk}">${escape(o.total.belop)}</td></tr>`
      : ""
    const mva = o.mva
      ? `<tr><td class="bk-dempet" style="padding:2px 12px 2px 0;font:14px/20px ${SANS};color:${t.dempet}">${escape(o.mva.navn)}</td>` +
        `<td align="right" class="bk-dempet" style="padding:2px 0;white-space:nowrap;font:14px/20px ${SANS};color:${t.dempet}">${escape(o.mva.belop)}</td></tr>`
      : ""
    const merknad = o.merknad
      ? p("bk-dempet", `margin:8px 0 0;font:14px/20px ${SANS};color:${t.dempet}`, escape(o.merknad))
      : ""
    const tittelHtml = o.tittel
      ? `<h2 class="bk-tittel" style="margin:10px 0 8px;font:${tittelskrift(t, "20px/26px")};color:${t.tittel}">${escape(o.tittel)}</h2>`
      : ""
    const tekstlinje = (navn: string, b: string) => `${navn}  ${b}`
    return {
      html: rad(
        `${tittelHtml}<table ${TABELL} style="margin:0 0 4px;border-collapse:collapse">${linjer}` +
          `${(o.summer ?? []).map(sum).join("")}${total}${mva}</table>${merknad}`,
        "padding-bottom:18px"
      ),
      tekst: [
        o.tittel,
        ...o.linjer.map((l) => [tekstlinje(l.navn, l.belop), l.detalj ? `  ${l.detalj}` : null].filter(Boolean).join("\n")),
        ...(o.summer ?? []).map((s) => tekstlinje(s.navn, s.belop)),
        o.total ? tekstlinje(o.total.navn.toUpperCase(), o.total.belop) : null,
        o.mva ? tekstlinje(o.mva.navn, o.mva.belop) : null,
        o.merknad,
      ]
        .filter(Boolean)
        .join("\n"),
    }
  }

// BOKSEN: viktig tekst i en lys flate. Avbestilling, råd, kundens melding.
export const boks =
  ({ tittel, tekster }: { tittel?: string | null; tekster: Inline[] }): Kloss =>
  (t) => ({
    html: rad(
      `<table ${TABELL} style="margin:0 0 22px"><tr><td class="bk-boks bk-linje" style="background:${t.boks};` +
        `border:1px solid ${t.linje};border-radius:12px;padding:16px 18px 10px">` +
        (tittel ? p("bk-tekst", `margin:0 0 6px;font:700 15px/22px ${SANS};color:${t.blekk}`, escape(tittel)) : "") +
        tekster
          .map((a) => p("bk-tekst", `margin:0 0 6px;font:15px/23px ${SANS};color:${t.blekk}`, html(a, t).replace(/\n/g, "<br>")))
          .join("") +
        `</td></tr></table>`
    ),
    tekst: [tittel ? tittel.toUpperCase() : null, ...tekster.map(ren)].filter(Boolean).join("\n"),
  })

// KODEBOKSEN: rabattkoden, stor og med stiplet kant.
export const kodeboks =
  ({ overlinje, kode, tekst }: { overlinje: string; kode: string; tekst: string }): Kloss =>
  (t) => ({
    html: rad(
      `<table ${TABELL} style="margin:2px 0 22px"><tr><td class="bk-kode" align="center" style="border:2px dashed ${t.tittel};` +
        `border-radius:12px;background:${t.boks};padding:16px 12px">` +
        p("bk-dempet", `margin:0 0 2px;font:600 13px/18px ${SANS};color:${t.dempet}`, escape(overlinje)) +
        p("bk-tekst", `margin:0 0 4px;font:700 30px/38px ${MONO};letter-spacing:3px;color:${t.blekk}`, escape(kode)) +
        p("bk-tekst", `margin:0;font:14px/21px ${SANS};color:${t.blekk}`, escape(tekst)) +
        `</td></tr></table>`
    ),
    tekst: `${overlinje}: ${kode}\n${tekst}`,
  })

// KNAPPEN: én per e-post. En tabell med bakgrunn, så den virker i Outlook.
export const knapp =
  (lenke: Lenke): Kloss =>
  (t) => ({
    html: rad(
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 16px"><tr>` +
        `<td class="bk-knapp" bgcolor="${t.knapp}" style="background:${t.knapp};border-radius:999px;mso-padding-alt:14px 28px">` +
        `<a class="bk-knapptekst" href="${escape(lenke.href)}" style="display:inline-block;padding:14px 28px;` +
        `font:700 16px/20px ${SANS};color:${t.knapptekst};text-decoration:none;border-radius:999px">${escape(lenke.tekst)}</a>` +
        `</td></tr></table>`,
      "padding-bottom:8px"
    ),
    tekst: `${lenke.tekst}: ${lenke.href}`,
  })

// LENKENE: små lenker på én linje under knappen.
export const lenker =
  (liste: Lenke[]): Kloss =>
  (t) => ({
    html: rad(
      p(
        "bk-tekst",
        `margin:0 0 26px;font:15px/24px ${SANS};color:${t.blekk}`,
        liste.map((l) => lenkeHtml(l, t)).join(" &nbsp;·&nbsp; ")
      )
    ),
    tekst: liste.map((l) => `${l.tekst}: ${l.href}`).join("\n"),
  })

// RUTENE: store, firkantede lenker på rad, som stjernene i spørsmålet om vurdering. tegn er det som står i ruten,
// etikett er det skjermlesere og tekstutgaven får.
export const ruter =
  (liste: { href: string; tegn: string; etikett: string }[]): Kloss =>
  (t) => ({
    html: rad(
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px"><tr>` +
        liste
          .map(
            (r) =>
              `<td style="padding:0 6px 0 0"><a class="bk-lenke bk-linje" href="${escape(r.href)}" aria-label="${escape(r.etikett)}" ` +
              `style="display:block;width:44px;height:44px;line-height:44px;border:1px solid ${t.linje};border-radius:12px;` +
              `text-align:center;font:26px/44px ${SANS};color:${t.lenke};text-decoration:none">${escape(r.tegn)}</a></td>`
          )
          .join("") +
        `</tr></table>`
    ),
    tekst: liste.map((r) => `${r.etikett}: ${r.href}`).join("\n"),
  })

// SELGEREN: bonde, foretak, org.nr., adresse og e-post fra profilen, og linjen om markedsplassen.
export const selger =
  ({ tittel, rader, merknad }: { tittel: string; rader: Faktum[]; merknad?: string | null }): Kloss =>
  (t) => ({
    html: rad(
      `<table ${TABELL} style="margin:0 0 28px"><tr><td class="bk-linje" style="border-top:1px solid ${t.linje};padding-top:18px">` +
        p("bk-tekst", `margin:0 0 8px;font:700 15px/22px ${SANS};color:${t.blekk}`, escape(tittel)) +
        `<table ${TABELL}>` +
        rader
          .map(
            (r) =>
              `<tr><td class="bk-dempet" valign="top" style="padding:3px 14px 3px 0;width:34%;font:14px/20px ${SANS};color:${t.dempet}">${html(r.navn, t)}</td>` +
              `<td class="bk-tekst" valign="top" style="padding:3px 0;font:14px/20px ${SANS};color:${t.blekk}">${html(r.verdi, t)}</td></tr>`
          )
          .join("") +
        `</table>` +
        (merknad ? p("bk-dempet", `margin:10px 0 0;font:13px/19px ${SANS};color:${t.dempet}`, escape(merknad)) : "") +
        `</td></tr></table>`
    ),
    tekst: [tittel.toUpperCase(), ...rader.map((r) => `${r.navn}: ${ren(r.verdi)}`), merknad].filter(Boolean).join("\n"),
  })

// STREKEN mellom delene i en samlet e-post.
export const skille: Kloss = (t) => ({
  html: rad(`<div class="bk-linje" style="border-top:1px solid ${t.linje};margin:8px 0 26px"></div>`),
  tekst: "---",
})

// «1 071,09 kr» på mottakerens språk, med hardt mellomrom så beløpet ikke brytes.
export const kroner = (sprak: string, belop: number) =>
  `${new Intl.NumberFormat(locale(sprak), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(belop)}\u00a0kr`

// Bunnen i e-postene til administratorene. De leser norsk.
export const ADMIN_FORDI = "Du får denne e-posten fordi du er administrator i Blomsterkollektivet."

// EN BESKJED: det de fleste e-postene er. Testmerket, toppen, tittelen, avsnittene, faktaene, en boks, knappen, det
// som står under knappen, og bunnen med hvorfor hun får den. Forhåndsteksten er første avsnitt når ingen er gitt.
export type Beskjed = {
  sprak: string
  emne: string
  forhandstekst?: string
  test?: string | null
  overlinje?: string | null
  tittel?: string
  tekster: Inline[]
  sitat?: { tekster: string[]; signatur?: string | null } | null
  fakta?: Faktum[]
  boks?: { tittel?: string | null; tekster: Inline[] } | null
  knapp: Lenke
  lenker?: Lenke[]
  etter?: Inline[]
  fordi: Inline[]
  bunnlenker?: Lenke[]
}

export function beskjed(t: Eposttema, b: Beskjed) {
  return dokument(
    t,
    { sprak: b.sprak, emne: b.emne, forhandstekst: b.forhandstekst ?? (b.tekster.length ? ren(b.tekster[0]) : b.emne) },
    [
      b.test ? testmerke(b.test) : null,
      topp(),
      tittel({ overlinje: b.overlinje, tittel: b.tittel ?? b.emne }),
      b.tekster.length ? avsnitt(b.tekster) : null,
      b.sitat ? hilsen({ ...b.sitat, sitat: true }) : null,
      b.fakta?.length ? fakta(b.fakta) : null,
      b.boks ? boks(b.boks) : null,
      knapp(b.knapp),
      b.lenker?.length ? lenker(b.lenker) : null,
      b.etter?.length ? avsnitt(b.etter, { liten: true }) : null,
      bunn({ fordi: b.fordi, lenker: b.bunnlenker, signatur: oversett(b.sprak, "epost.bunn.signatur") }),
    ]
  )
}

// BUNNEN: hvorfor hun får e-posten, lenkene (avmeldingen når det er markedsføring, vilkår og personvern), og hvem vi
// er. signatur er siste linje («Blomsterkollektivet, markedsplassen for blomsterbønder»).
export const bunn =
  ({ fordi = [], lenker: liste = [], signatur }: { fordi?: Inline[]; lenker?: Lenke[]; signatur: string }): Kloss =>
  (t) => {
    const stil = `margin:0 0 8px;font:13px/19px ${SANS};color:${t.dempet}`
    return {
      html:
        `<table ${TABELL}><tr><td class="bk-boks bk-inn bk-linje" style="padding:20px 36px 24px;background:${t.boks};` +
        `border-top:1px solid ${t.linje}">` +
        fordi.map((a) => p("bk-dempet", stil, html(a, t, "bk-dempet", t.dempet))).join("") +
        (liste.length
          ? p("bk-dempet", stil, liste.map((l) => lenkeHtml(l, t, "bk-dempet", t.dempet)).join(" &nbsp;·&nbsp; "))
          : "") +
        p("bk-dempet", `margin:0;font:13px/19px ${SANS};color:${t.dempet}`, escape(signatur)) +
        `</td></tr></table>`,
      tekst: ["--", ...fordi.map(ren), ...liste.map((l) => `${l.tekst}: ${l.href}`), signatur].join("\n\n"),
    }
  }
