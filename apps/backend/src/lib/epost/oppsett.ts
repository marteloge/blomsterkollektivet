import { tekst as oversett } from "../tekster"
import { escape, locale } from "../varsel"
import { epostbilde } from "./bilder"
import { MORK, type Eposttema } from "./tema"

// OPPSETTET alle e-postene bygges av (docs/epost.md del 5, utseendet fra design/runde14/d). Kremfarget flate rundt et
// hvitt kort, navnet «Blomsterkollektivet» som bilde over kortet, den lille blå erteblomsten under det og bunnteksten
// på flaten. Hver kloss gir både HTML og tekstutgaven, så tekstutgaven ikke kan glemmes. HTML-en er tabeller med
// stilene inline og 600 px, for Gmail og Outlook leser ikke alltid stilark. Stilarket har bare det som ikke kan stå
// inline: smal skjerm og mørk modus. Alt som er tekst, escapes her, også det kunder og bønder har skrevet. Ingen kloss
// tar HTML inn.
//
// Bruk: dokument(tema, { sprak, emne, forhandstekst }, [topp(), tittel({ tittel }), avsnitt([...]), knapp(lenke),
// bunn({ fordi })]). Tomme plasser (null, false) hoppes over.
//
// LUFTEN mellom klossene bestemmes ett sted: hver kloss sier hvor mye luft den vil ha over seg, etter hva som står
// foran (forrige). Skalaen er skissenes: 48 px på sidene (22 px på mobil), 44 px over det første i kortet.

export type Lenke = { href: string; tekst: string }
// Tekst med enkle lenker: en streng, en lenke, eller flere etter hverandre.
export type Inline = string | Lenke | (string | Lenke)[]
// Hva en kloss er, så den neste kan velge luften over seg.
export type Slag =
  | "test"
  | "blomster"
  | "topp"
  | "tittel"
  | "undertittel"
  | "avsnitt"
  | "hilsen"
  | "fakta"
  | "ordretabell"
  | "boks"
  | "kodeboks"
  | "knapp"
  | "lenker"
  | "ruter"
  | "selger"
  | "skille"
  | "bunn"
// html er innholdet. dokument legger det i en rad med luft over og på sidene. hel: hele bredden av kortet, uten luft.
export type Bit = { html: string; tekst: string; slag: Slag; luft: number; hel?: boolean }
export type Kloss = (t: Eposttema, forrige: Slag | null) => Bit | null

export const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
const SERIF = "Georgia,'Times New Roman',serif"
const MONO = "Menlo,Consolas,'Courier New',monospace"
const HVIT = "#ffffff"
// Navnet og alt-teksten til det er alltid Blomsterkollektivets burgunder, og rosa i mørk modus.
const BURGUNDER = "#5e1a2b"
const ROSA = "#f0b9c5"

const TABELL = `role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"`
const LITEN = `role="presentation" cellpadding="0" cellspacing="0" border="0"`

// Titlene i Georgia får klassen bk-serif, så Outlook på Windows ikke gjør dem til Arial.
const tittelskrift = (t: Eposttema, storrelse: string) =>
  t.skrift === "serif" ? `400 ${storrelse} ${SERIF}` : `600 ${storrelse} ${SANS}`
const serif = (t: Eposttema) => (t.skrift === "serif" ? " bk-serif" : "")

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

// Et bilde med en lys utgave i mørk modus. Outlook på Windows ser bare det lyse.
const lysOgMork = (lys: string, mork: string, attr: string, stil: string, morkStil = stil) =>
  `<img class="bk-lys" src="${lys}" ${attr} style="${stil}">` +
  `<!--[if !mso]><!--><div class="bk-mork" style="display:none;max-height:0;overflow:hidden">` +
  `<img src="${mork}" ${attr} style="${morkStil}"></div><!--<![endif]-->`

// DOKUMENTET: doctype, språk, color-scheme, stilarket, forhåndsteksten, flaten, navnet, kortet, erteblomsten, bunnen,
// og tabellen på 600 px som bare Outlook på Windows ser. lenker står små over navnet («Velg hva du får · Meld av»).
export function dokument(
  t: Eposttema,
  { sprak, emne, forhandstekst, lenker = [] }: { sprak: string; emne: string; forhandstekst: string; lenker?: Lenke[] },
  klosser: (Kloss | null | false | undefined)[]
) {
  const biter: Bit[] = []
  for (const k of klosser) {
    const bit = k ? k(t, biter.at(-1)?.slag ?? null) : null
    if (bit) {
      biter.push(bit)
    }
  }
  const kort = biter.filter((b) => b.slag !== "bunn")
  const bunnen = biter.filter((b) => b.slag === "bunn")
  const kortHtml = kort.map((b, i) => {
    if (b.hel) {
      return b.html
    }
    const forste = i === 0 || kort[i - 1].hel
    const luft = i === 0 ? (b.slag === "blomster" ? 48 : 44) : forste ? 36 : b.luft
    return `<table ${TABELL}><tr><td class="bk-inn${i === 0 ? " bk-forste" : ""}" style="padding:${luft}px 48px 0">${b.html}</td></tr></table>`
  })
  const ovenfor = lenker.length
    ? `<p class="bk-dempet" style="margin:0 0 14px;text-align:right;font:13px/18px ${SANS};color:${t.dempet}">` +
      lenker.map((l) => lenkeHtml(l, t, "bk-dempet", t.dempet)).join(" &nbsp;·&nbsp; ") +
      `</p>`
    : ""
  const navnStil = (farge: string) =>
    `display:block;width:203px;height:31px;border:0;font:400 18px/31px ${SERIF};color:${farge}`
  const fyll = "&#8199;&#847;".repeat(60)
  const htmlen = [
    `<!doctype html>`,
    `<html lang="${escape(sprak)}" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">`,
    `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`,
    `<meta name="x-apple-disable-message-reformatting">`,
    `<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">`,
    `<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">`,
    `<title>${escape(emne)}</title>`,
    `<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>`,
    `<style>body,table,td,p,a,span,h1,h2{font-family:Arial,sans-serif!important}.bk-serif{font-family:Georgia,serif!important}</style><![endif]-->`,
    `<style>${stilark(t)}</style></head>`,
    `<body class="bk-bunn" style="margin:0;padding:0;background:${t.bunn}">`,
    // Det innboksen viser etter emnet. Fylt ut med tomrom, så resten av e-posten ikke lekker inn.
    `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escape(forhandstekst)}${fyll}</div>`,
    `<table ${TABELL} class="bk-bunn" bgcolor="${t.bunn}" style="background:${t.bunn}"><tr><td align="center" class="bk-ramme" style="padding:28px 12px 44px">`,
    `<!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->`,
    `<table ${TABELL} style="max-width:600px;margin:0 auto">`,
    `<tr><td class="bk-inn" style="padding:0 48px 22px">${ovenfor}` +
      lysOgMork(
        epostbilde("navn.png"),
        epostbilde("navn-lys.png"),
        `width="203" height="31" alt="Blomsterkollektivet"`,
        navnStil(BURGUNDER),
        navnStil(ROSA)
      ) +
      `</td></tr>`,
    `<tr><td class="bk-kort" bgcolor="${HVIT}" style="background:${HVIT};border-radius:16px;padding:0 0 48px">`,
    ...kortHtml,
    `</td></tr>`,
    // Erteblomsten er Blomsterkollektivets signatur, i alle e-postene, også når bonden har egne farger.
    `<tr><td align="center" style="padding:30px 0 0;line-height:0;font-size:0"><table ${LITEN} align="center"><tr><td style="line-height:0;font-size:0">` +
      lysOgMork(
        epostbilde("erteblomst.png"),
        epostbilde("erteblomst-lys.png"),
        `width="120" height="50" alt=""`,
        "display:block;width:120px;height:50px;border:0"
      ) +
      `</td></tr></table></td></tr>`,
    ...(bunnen.length ? [`<tr><td class="bk-inn" style="padding:20px 48px 0">${bunnen.map((b) => b.html).join("")}</td></tr>`] : []),
    `</table>`,
    `<!--[if mso]></td></tr></table><![endif]-->`,
    `</td></tr></table></body></html>`,
  ].join("\n")
  const tekst = [
    ["Blomsterkollektivet", ...lenker.map((l) => `${l.tekst}: ${l.href}`)].join("\n"),
    ...biter.map((b) => b.tekst.trim()),
  ]
    .filter(Boolean)
    .join("\n\n")
  return { html: htmlen, tekst: `${tekst}\n` }
}

function stilark(t: Eposttema) {
  const m = t.mork
  const tekstfarger = [
    `.bk-tekst{color:${MORK.tekst}!important}`,
    `.bk-dempet{color:${MORK.dempet}!important}`,
    `.bk-tittel{color:${m.tittel}!important}`,
    `.bk-lenke{color:${m.lenke}!important}`,
    `.bk-knapptekst{color:${m.knapptekst}!important}`,
  ]
  return [
    "body{margin:0;padding:0;-webkit-text-size-adjust:100%}",
    "a{text-decoration-thickness:1px;text-underline-offset:2px}",
    "@media (max-width:620px){" +
      [
        ".bk-ramme{padding:16px 8px 32px!important}",
        ".bk-inn{padding-left:22px!important;padding-right:22px!important}",
        ".bk-forste{padding-top:32px!important}",
        ".bk-kort{padding-bottom:36px!important;border-radius:12px!important}",
        ".bk-test{border-radius:12px 12px 0 0!important}",
        ".bk-h1{font-size:28px!important;line-height:34px!important}",
        ".bk-ingress{font-size:16px!important;line-height:25px!important}",
        ".bk-etikett{width:92px!important}",
        ".bk-stor{font-size:17px!important;line-height:23px!important}",
        ".bk-hodecelle{width:40px!important;padding-right:12px!important}",
        ".bk-hode{width:40px!important;height:40px!important}",
        ".bk-blomst{width:56px!important;height:56px!important}",
      ].join("") +
      "}",
    "@media (prefers-color-scheme:dark){" +
      [
        `.bk-bunn{background:${MORK.bunn}!important}`,
        `.bk-kort{background:${MORK.kort}!important}`,
        `.bk-boks,.bk-flate{background:${MORK.boks}!important}`,
        `.bk-linje{border-color:${MORK.linje}!important}`,
        `.bk-sterk{border-color:${MORK.tekst}!important}`,
        `.bk-knapp{background:${m.knapp}!important}`,
        ".bk-lys{display:none!important}",
        ".bk-mork{display:block!important;max-height:none!important;overflow:visible!important}",
        ...tekstfarger,
        ".bk-test{background:#3b3204!important;color:#ffe58a!important}",
        `.bk-kode{background:${MORK.boks}!important;color:${MORK.tekst}!important;border-color:${m.tittel}!important}`,
      ].join("") +
      "}",
    // Outlook.com i mørk modus bytter selv bakgrunnen, og leser bare tekstfargene herfra.
    tekstfarger.map((regel) => `[data-ogsc] ${regel}`).join(""),
  ].join("\n")
}

// TESTMERKET: gult felt øverst i kortet når betalingen er i testmodus. Settes av betalingen, ikke av e-posten.
export const testmerke =
  (tekst: string): Kloss =>
  () => ({
    html:
      `<table ${TABELL}><tr><td class="bk-test bk-inn" style="padding:12px 48px;background:#fff3c4;border-radius:16px 16px 0 0;` +
      `font:700 15px/22px ${SANS};color:#5a4300">${escape(tekst)}</td></tr></table>`,
    tekst: `*** ${tekst} ***`,
    slag: "test",
    luft: 0,
    hel: true,
  })

// BLOMSTERFLATEN: hodene til sortene e-posten handler om, først i kortet, på bondens flate. Enkeltbilder på rad som
// brytes til flere linjer når skjermen er smal, så flaten lages av seg selv for hvert dropp, uten et ferdig bilde.
// TAKET: høyst 12 hoder (to rader på 600 px). Flere blir en vegg av blomster, og e-posten laster mer. Med bildene av
// står navnene på sortene i flaten. Listen er tom når bryteren for blomsterbildene er av (src/lib/epost/bilder.ts),
// og da er det ingen flate.
const MAKS_HODER = 12
export const blomster =
  (liste: { navn: string; bilde: string }[]): Kloss =>
  (t) =>
    liste.length
      ? {
          html:
            `<table ${TABELL}><tr><td align="center" class="bk-flate" bgcolor="${t.bunn}" style="background:${t.bunn};` +
            `border-radius:12px;padding:18px 10px;font-size:0;line-height:0">` +
            liste
              .slice(0, MAKS_HODER)
              .map(
                (b) =>
                  `<img class="bk-blomst" src="${escape(b.bilde)}" width="72" height="72" alt="${escape(b.navn)}" ` +
                  `style="display:inline-block;width:72px;height:72px;margin:4px;border:0;vertical-align:middle;` +
                  `font:italic 13px/16px ${SERIF};color:${t.tittel}">`
              )
              .join("") +
            `</td></tr></table>`,
          tekst: "",
          slag: "blomster",
          luft: 0,
        }
      : null

// Bildet av bonden, rundt: logoen når hun har en, ellers portrettet (en liten JPEG med utsnittet hun har valgt,
// src/lib/epost/portrett.ts). Outlook på Windows viser det firkantet.
function bondebilde(t: Eposttema) {
  const bilde = t.logo ?? t.portrett
  return bilde
    ? `<img src="${escape(bilde)}" width="48" height="48" alt="" ` +
        `style="display:block;width:48px;height:48px;border:0;border-radius:50%;background:${HVIT}">`
    : ""
}

// TOPPEN i kortet: bonden med bilde, merket og linjen under («Marte, Stavanger»). Uten bonde står ingenting her, for
// navnet over kortet sier hvem e-posten er fra.
export const topp =
  (): Kloss =>
  (t) => {
    if (!t.merke) {
      return null
    }
    const bilde = bondebilde(t)
    return {
      html:
        `<table ${LITEN}><tr>` +
        (bilde ? `<td width="48" style="padding:0 14px 0 0;vertical-align:middle;line-height:0">${bilde}</td>` : "") +
        `<td style="vertical-align:middle">` +
        `<span class="bk-tekst" style="display:block;font:600 15px/21px ${SANS};color:${t.blekk}">${escape(t.merke)}</span>` +
        (t.undertekst
          ? `<span class="bk-dempet" style="display:block;font:14px/20px ${SANS};color:${t.dempet}">${escape(t.undertekst)}</span>`
          : "") +
        `</td></tr></table>`,
      tekst: [t.merke, t.undertekst].filter(Boolean).join("\n"),
      slag: "topp",
      luft: 32,
    }
  }

// TITTELEN, med overlinje (dempet og liten). niva 2 er en mindre tittel midt i e-posten. Rett under bonden er en
// overlinje som bare sier hvem hun er («Blomster i Byen», «Blomster i Byen · Marte, Stavanger»), sagt alt, og står
// ikke. En overlinje om noe annet, eller om en annen bonde, blir stående.
export const tittel =
  ({ overlinje: oppgitt, tittel, niva = 1 }: { overlinje?: string | null; tittel: string; niva?: 1 | 2 }): Kloss =>
  (t, forrige) => {
    const sagtAlt = forrige === "topp" && !!t.merke && (oppgitt === t.merke || !!oppgitt?.startsWith(`${t.merke} · `))
    const overlinje = sagtAlt ? null : oppgitt
    const over = overlinje
      ? p("bk-dempet", `margin:0 0 10px;font:600 14px/20px ${SANS};color:${t.dempet}`, escape(overlinje))
      : ""
    const h =
      niva === 1
        ? `<h1 class="bk-tittel bk-h1${serif(t)}" style="margin:0;font:${tittelskrift(t, "34px/40px")};letter-spacing:-0.3px;color:${t.tittel}">${escape(tittel)}</h1>`
        : `<h2 class="bk-tittel${serif(t)}" style="margin:0;font:${tittelskrift(t, "21px/28px")};color:${t.tittel}">${escape(tittel)}</h2>`
    return {
      html: over + h,
      tekst: [overlinje, niva === 1 ? tittel.toUpperCase() : tittel].filter(Boolean).join("\n"),
      slag: niva === 1 ? "tittel" : "undertittel",
      luft: niva === 1 ? (forrige === "topp" ? 28 : 32) : forrige === "skille" ? 32 : 44,
    }
  }

// AVSNITT: brødtekst, bare tekst og enkle lenker. Rett under tittelen er det ingressen (17 px). liten: 15 px, for
// det som står under knappen. dempet: 14 px og grått, for merknader.
export const avsnitt =
  (tekster: Inline[], { liten = false, dempet = false }: { liten?: boolean; dempet?: boolean } = {}): Kloss =>
  (t, forrige) => {
    const ingress = forrige === "tittel" && !liten && !dempet
    const skrift = ingress ? "17px/27px" : dempet ? "14px/22px" : liten ? "15px/23px" : "16px/25px"
    const klasse = `${dempet ? "bk-dempet" : "bk-tekst"}${ingress ? " bk-ingress" : ""}`
    return {
      html: tekster
        .map((a, i) => p(klasse, `margin:${i ? 14 : 0}px 0 0;font:${skrift} ${SANS};color:${dempet ? t.dempet : t.blekk}`, html(a, t)))
        .join(""),
      tekst: tekster.map(ren).join("\n\n"),
      slag: "avsnitt",
      luft: ingress ? 16 : forrige === "undertittel" ? 14 : liten || dempet ? 18 : forrige === "lenker" ? 28 : 24,
    }
  }

// HILSEN fra bonden (Pro) og bondens egen tekst i kursiv, eller meldinger som siteres: en strek til venstre, og
// signaturen under. sitat: vanlig skrift, for meldinger fra kunder og bønder.
export const hilsen =
  ({ tekster, signatur, sitat = false }: { tekster: string[]; signatur?: string | null; sitat?: boolean }): Kloss =>
  (t) => ({
    html:
      `<table ${TABELL}><tr><td class="bk-linje" style="border-left:2px solid ${t.strek};padding:2px 0 2px 18px">` +
      tekster
        .map((a, i) =>
          p(
            `bk-tekst${sitat ? "" : " bk-serif"}`,
            `margin:${i ? 10 : 0}px 0 0;font:${sitat ? `16px/25px ${SANS}` : `italic 400 19px/29px ${SERIF}`};color:${t.blekk}`,
            escape(a).replace(/\n/g, "<br>")
          )
        )
        .join("") +
      (signatur ? p("bk-dempet", `margin:8px 0 0;font:14px/20px ${SANS};color:${t.dempet}`, escape(signatur)) : "") +
      `</td></tr></table>`,
    tekst: [...tekster.map((a) => a.replace(/^/gm, "> ")), signatur ? `> ${signatur}` : null].filter(Boolean).join("\n>\n"),
    slag: "hilsen",
    luft: 24,
  })

export type Faktum = { navn: string; verdi: Inline }

// Rader med navn og verdi, med en strek over hver rad og under den siste. bredde: kolonnen med navnene.
const faktarader = (t: Eposttema, rader: Faktum[], { bredde, skrift }: { bredde: number; skrift: string }) =>
  `<table ${TABELL} style="border-collapse:collapse">` +
  rader
    .map((r, i) => {
      const strek = `border-top:1px solid ${t.linje};${i === rader.length - 1 ? `border-bottom:1px solid ${t.linje};` : ""}`
      return (
        `<tr><td class="bk-dempet bk-linje bk-etikett" width="${bredde}" valign="top" style="${strek}padding:11px 12px 11px 0;` +
        `width:${bredde}px;font:${skrift} ${SANS};color:${t.dempet}">${html(r.navn, t)}</td>` +
        `<td class="bk-tekst bk-linje" valign="top" style="${strek}padding:11px 0;font:${skrift} ${SANS};color:${t.blekk}">` +
        `${html(r.verdi, t)}</td></tr>`
      )
    })
    .join("") +
  `</table>`

// FAKTA: to kolonner, navn og verdi. rad: noen få korte tall på én rad, med verdien stor («Frist 31. januar»).
export const fakta =
  (rader: Faktum[], { rad = false }: { rad?: boolean } = {}): Kloss =>
  (t, forrige) => ({
    html: rad
      ? `<table ${TABELL} style="border-collapse:collapse"><tr>` +
        rader
          .map(
            (r, i) =>
              `<td class="bk-linje" width="${Math.floor(100 / rader.length)}%" valign="top" style="border-top:1px solid ${t.linje};` +
              `padding:12px ${i === rader.length - 1 ? 0 : 12}px 0 0">` +
              `<span class="bk-dempet" style="display:block;font:13px/18px ${SANS};color:${t.dempet}">${html(r.navn, t)}</span>` +
              `<span class="bk-tekst bk-stor${serif(t)}" style="display:block;padding-top:4px;font:${tittelskrift(t, "20px/26px")};` +
              `color:${t.blekk}">${html(r.verdi, t)}</span></td>`
          )
          .join("") +
        `</tr></table>`
      : faktarader(t, rader, { bredde: 132, skrift: "15px/22px" }),
    tekst: rader.map((r) => `${r.navn}: ${ren(r.verdi)}`).join("\n"),
    slag: "fakta",
    luft: forrige === "undertittel" ? 14 : 32,
  })

export type Ordrelinje = { navn: string; detalj?: string | null; belop: string; bilde?: string | null }
export type Sumlinje = { navn: string; belop: string }

// ORDRETABELLEN: linjene (navn, antall og pris under, beløpet til høyre, blomsterhodet til venstre når det finnes),
// summene, totalen med tykk strek, merverdiavgiften og en merknad. Beløpene kommer ferdig skrevet, slik Medusa eller
// Stripe regnet dem. Hodene kommer bare med når bryteren for blomsterbildene er på (src/lib/epost/bilder.ts), og
// uten dem er det ingen kolonne til dem.
export const ordretabell =
  (o: {
    tittel?: string | null
    linjer: Ordrelinje[]
    summer?: Sumlinje[]
    total?: Sumlinje | null
    mva?: Sumlinje | null
    merknad?: string | null
  }): Kloss =>
  (t, forrige) => {
    const tall = `white-space:nowrap;font-variant-numeric:tabular-nums`
    const tekst15 = `font:15px/22px ${SANS};color:${t.blekk}`
    const hoder = o.linjer.some((l) => l.bilde)
    const tom = hoder ? `<td class="bk-hodecelle"></td>` : ""
    const linjer = o.linjer
      .map((l) => {
        const strek = `border-top:1px solid ${t.linje};`
        const hode = hoder
          ? `<td class="bk-linje bk-hodecelle" width="64" style="${strek}padding:12px 16px 12px 0;width:48px;line-height:0;vertical-align:middle">` +
            (l.bilde
              ? `<img class="bk-hode" src="${escape(l.bilde)}" width="48" height="48" alt="" style="display:block;width:48px;height:48px;border:0">`
              : "") +
            `</td>`
          : ""
        return (
          `<tr>${hode}<td class="bk-linje" style="${strek}padding:12px 12px 12px 0;vertical-align:middle">` +
          `<span class="bk-tekst" style="display:block;font:600 16px/22px ${SANS};color:${t.blekk}">${escape(l.navn)}</span>` +
          (l.detalj
            ? `<span class="bk-dempet" style="display:block;font:14px/20px ${SANS};color:${t.dempet}">${escape(l.detalj)}</span>`
            : "") +
          `</td><td align="right" class="bk-tekst bk-linje" style="${strek}padding:12px 0;vertical-align:middle;${tall};${tekst15}">` +
          `${escape(l.belop)}</td></tr>`
        )
      })
      .join("")
    // Under linjene står summene tett, med en strek over den første. Uten linjer har hver sum sin strek.
    const summer = (o.summer ?? [])
      .map((s, i) => {
        const strek = !o.linjer.length || i === 0 ? `border-top:1px solid ${t.linje};` : ""
        const luft = o.linjer.length ? `${i === 0 ? 12 : 3}px` : "11px"
        const bunnluft = o.linjer.length ? "3px" : "11px"
        return (
          `<tr>${tom}<td class="bk-tekst bk-linje" style="${strek}padding:${luft} 12px ${bunnluft} 0;${tekst15}">${escape(s.navn)}</td>` +
          `<td align="right" class="bk-tekst bk-linje" style="${strek}padding:${luft} 0 ${bunnluft};${tall};${tekst15}">${escape(s.belop)}</td></tr>`
        )
      })
      .join("")
    const sterk = `border-top:2px solid ${t.blekk};font:700 17px/24px ${SANS};color:${t.blekk}`
    const total = o.total
      ? `<tr>${tom}<td style="padding:0;height:14px;line-height:14px;font-size:0">&nbsp;</td><td></td></tr>` +
        `<tr>${tom}<td class="bk-tekst bk-sterk" style="padding:12px 12px 2px 0;${sterk}">${escape(o.total.navn)}</td>` +
        `<td align="right" class="bk-tekst bk-sterk" style="padding:12px 0 2px;${tall};${sterk}">${escape(o.total.belop)}</td></tr>`
      : ""
    const smatt = `font:13px/20px ${SANS};color:${t.dempet}`
    const mva = o.mva
      ? `<tr>${tom}<td class="bk-dempet" style="padding:2px 12px 0 0;${smatt}">${escape(o.mva.navn)}</td>` +
        `<td align="right" class="bk-dempet" style="padding:2px 0 0;${tall};${smatt}">${escape(o.mva.belop)}</td></tr>`
      : ""
    const merknad = o.merknad
      ? p("bk-dempet", `margin:12px 0 0;font:14px/22px ${SANS};color:${t.dempet}`, escape(o.merknad))
      : ""
    const tittelHtml = o.tittel
      ? `<h2 class="bk-tittel${serif(t)}" style="margin:0 0 14px;font:${tittelskrift(t, "21px/28px")};color:${t.tittel}">${escape(o.tittel)}</h2>`
      : ""
    const tekstlinje = (navn: string, b: string) => `${navn}  ${b}`
    return {
      html: `${tittelHtml}<table ${TABELL} style="border-collapse:collapse">${linjer}${summer}${total}${mva}</table>${merknad}`,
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
      slag: "ordretabell",
      luft: o.tittel ? 44 : forrige === "undertittel" ? 14 : 32,
    }
  }

// BOKSEN: viktig tekst i en lys flate, med tittelen i titlenes farge. Avbestilling, adressen, råd.
export const boks =
  ({ tittel, tekster }: { tittel?: string | null; tekster: Inline[] }): Kloss =>
  (t, forrige) => ({
    html:
      `<table ${TABELL}><tr><td class="bk-boks" bgcolor="${t.boks}" style="background:${t.boks};border-radius:12px;padding:20px 24px 22px">` +
      (tittel
        ? p(`bk-tittel${serif(t)}`, `margin:0 0 8px;font:${tittelskrift(t, "18px/24px")};color:${t.tittel}`, escape(tittel))
        : "") +
      tekster
        .map((a, i) =>
          p("bk-tekst", `margin:${i ? 10 : 0}px 0 0;font:15px/23px ${SANS};color:${t.blekk}`, html(a, t).replace(/\n/g, "<br>"))
        )
        .join("") +
      `</td></tr></table>`,
    tekst: [tittel ? tittel.toUpperCase() : null, ...tekster.map(ren)].filter(Boolean).join("\n"),
    slag: "boks",
    luft: forrige === "boks" ? 12 : 36,
  })

// KODEBOKSEN: rabattkoden, stor og med stiplet kant.
export const kodeboks =
  ({ overlinje, kode, tekst }: { overlinje: string; kode: string; tekst: string }): Kloss =>
  (t) => ({
    html:
      `<table ${TABELL}><tr><td class="bk-kode" align="center" style="border:2px dashed ${t.tittel};` +
      `border-radius:12px;background:${t.boks};padding:16px 12px">` +
      p("bk-dempet", `margin:0 0 2px;font:600 13px/18px ${SANS};color:${t.dempet}`, escape(overlinje)) +
      p("bk-tekst", `margin:0 0 4px;font:700 30px/38px ${MONO};letter-spacing:3px;color:${t.blekk}`, escape(kode)) +
      p("bk-tekst", `margin:0;font:14px/21px ${SANS};color:${t.blekk}`, escape(tekst)) +
      `</td></tr></table>`,
    tekst: `${overlinje}: ${kode}\n${tekst}`,
    slag: "kodeboks",
    luft: 32,
  })

// KNAPPEN: én per e-post. En tabell med bakgrunn, så den virker i Outlook. Den følger teksten og står til venstre,
// også på mobil. Outlook på Windows viser den med firkantede hjørner.
export const knapp =
  (lenke: Lenke): Kloss =>
  (t) => ({
    html:
      `<table ${LITEN}><tr>` +
      `<td class="bk-knapp" align="center" bgcolor="${t.knapp}" style="background:${t.knapp};border-radius:999px;mso-padding-alt:15px 34px">` +
      `<a class="bk-knapptekst" href="${escape(lenke.href)}" style="display:block;padding:15px 34px;` +
      `font:600 16px/20px ${SANS};color:${t.knapptekst};text-decoration:none;border-radius:999px">${escape(lenke.tekst)}</a>` +
      `</td></tr></table>`,
    tekst: `${lenke.tekst}: ${lenke.href}`,
    slag: "knapp",
    luft: 36,
  })

// LENKENE: små lenker på én linje under knappen, i tekstens farge.
export const lenker =
  (liste: Lenke[]): Kloss =>
  (t, forrige) => ({
    html: p(
      "bk-tekst",
      `margin:0;font:15px/22px ${SANS};color:${t.blekk}`,
      liste.map((l) => lenkeHtml(l, t, "bk-tekst", t.blekk)).join(" &nbsp;·&nbsp; ")
    ),
    tekst: liste.map((l) => `${l.tekst}: ${l.href}`).join("\n"),
    slag: "lenker",
    luft: forrige === "knapp" ? 18 : 24,
  })

// RUTENE: store, firkantede lenker på rad, som stjernene i spørsmålet om vurdering. tegn er det som står i ruten,
// etikett er det skjermlesere og tekstutgaven får.
export const ruter =
  (liste: { href: string; tegn: string; etikett: string }[]): Kloss =>
  (t) => ({
    html:
      `<table ${LITEN}><tr>` +
      liste
        .map(
          (r) =>
            `<td style="padding:0 6px 0 0"><a class="bk-lenke bk-linje" href="${escape(r.href)}" aria-label="${escape(r.etikett)}" ` +
            `style="display:block;width:44px;height:44px;line-height:44px;border:1px solid ${t.linje};border-radius:12px;` +
            `text-align:center;font:26px/44px ${SANS};color:${t.lenke};text-decoration:none">${escape(r.tegn)}</a></td>`
        )
        .join("") +
      `</tr></table>`,
    tekst: liste.map((r) => `${r.etikett}: ${r.href}`).join("\n"),
    slag: "ruter",
    luft: 24,
  })

// SELGEREN: bonde, foretak, org.nr., adresse og e-post fra profilen, med bildet av bonden, og linjen om
// markedsplassen.
export const selger =
  ({ tittel, rader, merknad }: { tittel: string; rader: Faktum[]; merknad?: string | null }): Kloss =>
  (t) => {
    const bilde = bondebilde(t)
    const tabell = faktarader(t, rader, { bredde: 88, skrift: "14px/21px" })
    return {
      html:
        `<h2 class="bk-tittel${serif(t)}" style="margin:0 0 14px;font:${tittelskrift(t, "21px/28px")};color:${t.tittel}">${escape(tittel)}</h2>` +
        (bilde
          ? `<table ${TABELL}><tr><td width="62" valign="top" style="padding:12px 14px 0 0;width:48px;line-height:0">${bilde}</td>` +
            `<td valign="top">${tabell}</td></tr></table>`
          : tabell) +
        (merknad ? p("bk-dempet", `margin:18px 0 0;font:14px/22px ${SANS};color:${t.dempet}`, escape(merknad)) : ""),
      tekst: [tittel.toUpperCase(), ...rader.map((r) => `${r.navn}: ${ren(r.verdi)}`), merknad].filter(Boolean).join("\n"),
      slag: "selger",
      luft: 48,
    }
  }

// STREKEN mellom delene i en samlet e-post.
export const skille: Kloss = (t) => ({
  html: `<div class="bk-linje" style="border-top:1px solid ${t.linje};font-size:0;line-height:0">&nbsp;</div>`,
  tekst: "---",
  slag: "skille",
  luft: 40,
})

// «1 071,09 kr» på mottakerens språk, med hardt mellomrom så beløpet ikke brytes.
export const kroner = (sprak: string, belop: number) =>
  `${new Intl.NumberFormat(locale(sprak), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(belop)}\u00a0kr`

// Bunnen i e-postene til administratorene. De leser norsk.
export const ADMIN_FORDI = "Du får denne e-posten fordi du er administrator i Blomsterkollektivet."

// EN BESKJED: det de fleste e-postene er. Testmerket, bonden, tittelen, avsnittene, faktaene, en boks, knappen, det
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
  // E-post i en bondes navn: at svar ikke kommer fram, og hvor hun kan skrive (ikkeSvar).
  ikkeSvar?: Inline | null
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
      bunn({ fordi: b.fordi, ikkeSvar: b.ikkeSvar, lenker: b.bunnlenker, signatur: oversett(b.sprak, "epost.bunn.signatur") }),
    ]
  )
}

// E-POST ER ENVEIS (Marte 2026-12-29). Det som går i en bondes navn, sendes fra adressen som ikke tar imot svar, og
// sier i bunnen at svar ikke kommer fram, med lenken «Skriv til {merke}» dit hun kan skrive på nettsiden. Uten
// lenke (bonden viser ikke kontaktskjemaet) står bare setningen.
export const ikkeSvar = (sprak: string, merke: string, href: string | null): Inline =>
  href
    ? [`${oversett(sprak, "epost.bunn.ikkeSvar")} `, { href, tekst: oversett(sprak, "epost.samtale.skrivTil", { merke }) }]
    : oversett(sprak, "epost.bunn.ikkeSvar")

// BUNNEN, på flaten under kortet og erteblomsten: hvorfor hun får e-posten, at svar ikke kommer fram (ikkeSvar, bare
// i e-post i en bondes navn), lenkene (avmeldingen når det er markedsføring, vilkår og personvern), og hvem vi er.
// signatur er siste linje («Blomsterkollektivet, markedsplassen for blomsterbønder»).
export const bunn =
  ({
    fordi = [],
    ikkeSvar: enveis = null,
    lenker: liste = [],
    signatur,
  }: {
    fordi?: Inline[]
    ikkeSvar?: Inline | null
    lenker?: Lenke[]
    signatur: string
  }): Kloss =>
  (t) => {
    const stil = `margin:0 0 8px;font:13px/20px ${SANS};color:${t.dempet}`
    const forklaringer = [...fordi, ...(enveis ? [enveis] : [])]
    return {
      html:
        forklaringer.map((a) => p("bk-dempet", stil, html(a, t, "bk-dempet", t.dempet))).join("") +
        (liste.length
          ? p("bk-dempet", stil, liste.map((l) => lenkeHtml(l, t, "bk-dempet", t.dempet)).join(" &nbsp;·&nbsp; "))
          : "") +
        p("bk-dempet", `margin:16px 0 0;font:13px/20px ${SANS};color:${t.dempet}`, escape(signatur)),
      tekst: ["--", ...forklaringer.map(ren), ...liste.map((l) => `${l.tekst}: ${l.href}`), signatur].join("\n\n"),
      slag: "bunn",
      luft: 0,
    }
  }
