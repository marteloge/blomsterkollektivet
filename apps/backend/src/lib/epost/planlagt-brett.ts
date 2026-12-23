import { escape, locale, merkene } from "../varsel"
import { tekst } from "../tekster"

// E-POSTEN OM ET PLANLAGT BRETT: «Scoop har åpnet, brettet ditt venter». Hun får den én gang, når droppet åpner, på
// språket hun lagret brettet på. Knappen henter brettet fram på droppsiden, og lenken nederst sletter det. Samme
// enkle utforming som e-postene om det hun følger (folgingsepostHtml i src/lib/varsel.ts): tabeller og systemskrift.

export type Brettepost = {
  sprak: string
  dropp: { navn: string; frist_at: Date | null }
  bonde: { merke: string; navn: string; sted: string | null }
  // Bøndene som selger sammen med hovedbonden. Med dem står alle merkene, og ikke navnet og stedet til den ene.
  medbonder: { merke: string }[]
  linjer: { navn: string; type: "sort" | "pakke"; antall: number }[]
  // Lenken som henter brettet fram, og lenken som sletter det.
  hent: string
  slett: string
}

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
const SERIF = "Georgia,'Times New Roman',serif"
const BLEKK = "#2b2220"
const DEMPET = "#7a6a63"
const MERKE = "#5e1a2b"

const datoMedOrd = (sprak: string, tid: Date) =>
  new Intl.DateTimeFormat(locale(sprak), { day: "numeric", month: "long", timeZone: "Europe/Oslo" }).format(tid)

export function brettepost(e: Brettepost) {
  const { sprak } = e
  const emne = tekst(sprak, "epost.planlagtBrett.emne", { dropp: e.dropp.navn })
  const merke = merkene(sprak, [e.bonde, ...e.medbonder])
  const overlinje = e.medbonder.length
    ? merke
    : `${e.bonde.merke} · ${[e.bonde.navn, e.bonde.sted].filter(Boolean).join(", ")}`
  const avsnitt = [
    tekst(sprak, "epost.planlagtBrett.tekst", { dropp: e.dropp.navn, merke }),
    ...(e.dropp.frist_at ? [tekst(sprak, "epost.planlagtBrett.frist", { dato: datoMedOrd(sprak, e.dropp.frist_at) })] : []),
  ]
  const linjer = e.linjer.map((l) => ({
    navn: l.navn,
    verdi: tekst(sprak, l.type === "sort" ? "epost.planlagtBrett.plugger" : "epost.planlagtBrett.pakker", {
      antall: l.antall,
    }),
  }))
  const lageret = tekst(sprak, "epost.planlagtBrett.lageret")
  const knapptekst = tekst(sprak, "epost.planlagtBrett.lenke")
  const fordi = tekst(sprak, "epost.planlagtBrett.fordi", { dropp: e.dropp.navn })
  const slett = tekst(sprak, "epost.planlagtBrett.slett")

  const celle = (innhold: string, stil = "") => `<tr><td style="padding:0 28px;${stil}">${innhold}</td></tr>`
  const html = [
    `<!doctype html><html lang="${escape(sprak)}"><head><meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(emne)}</title></head>`,
    `<body style="margin:0;padding:0;background:#f6f1ea">`,
    `<div style="display:none;max-height:0;overflow:hidden">${escape(avsnitt[0])}</div>`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1ea">`,
    `<tr><td align="center" style="padding:24px 12px">`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" `,
    `style="max-width:560px;background:#ffffff;border-radius:8px">`,
    celle(`Blomsterkollektivet`, `padding-top:20px;padding-bottom:18px;font:600 14px ${SANS};color:${MERKE}`),
    celle(
      `<p style="margin:0 0 6px;font:14px/1.5 ${SANS};color:${DEMPET}">${escape(overlinje)}</p>` +
        `<h1 style="margin:0 0 12px;font:28px/1.25 ${SERIF};color:${BLEKK}">${escape(emne)}</h1>` +
        avsnitt.map((p) => `<p style="margin:0 0 12px;font:16px/1.55 ${SANS};color:${BLEKK}">${escape(p)}</p>`).join("") +
        `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:16px 0;border-collapse:collapse">` +
        linjer
          .map(
            (l) =>
              `<tr><td style="padding:4px 16px 4px 0;font:15px/1.5 ${SANS};color:${BLEKK}">${escape(l.navn)}</td>` +
              `<td style="padding:4px 0;font:15px/1.5 ${SANS};color:${DEMPET}">${escape(l.verdi)}</td></tr>`
          )
          .join("") +
        `</table>` +
        `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0"><tr>` +
        `<td style="background:${MERKE};border-radius:6px"><a href="${escape(e.hent)}" ` +
        `style="display:inline-block;padding:12px 22px;font:600 15px ${SANS};color:#ffffff;text-decoration:none">` +
        `${escape(knapptekst)}</a></td></tr></table>` +
        `<p style="margin:0 0 12px;font:14px/1.5 ${SANS};color:${DEMPET}">${escape(lageret)}</p>`
    ),
    `<tr><td style="padding:20px 28px"><div style="border-top:1px solid #eadfd6"></div></td></tr>`,
    celle(
      `<p style="margin:0 0 8px;font:13px/1.5 ${SANS};color:${DEMPET}">${escape(fordi)}</p>` +
        `<p style="margin:0 0 8px;font:13px/1.5 ${SANS}"><a href="${escape(e.slett)}" style="color:${DEMPET}">` +
        `${escape(slett)}</a></p>` +
        `<p style="margin:0;font:13px/1.5 ${SANS};color:${DEMPET}">Blomsterkollektivet</p>`,
      "padding-bottom:24px"
    ),
    `</table></td></tr></table></body></html>`,
  ].join("")

  const tekstutgave = [
    overlinje,
    emne.toUpperCase(),
    ...avsnitt,
    linjer.map((l) => `${l.navn}: ${l.verdi}`).join("\n"),
    `${knapptekst}: ${e.hent}`,
    lageret,
    "--",
    fordi,
    `${slett}: ${e.slett}`,
    "Blomsterkollektivet",
  ].join("\n\n")

  return { emne, html, tekst: tekstutgave }
}
