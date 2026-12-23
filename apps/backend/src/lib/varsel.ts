import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { tekst } from "./tekster"

// VARSLER: e-post til administrator når noe venter på henne, og til bonden når hun har fått svar.
// Hendelsene sendes fra arbeidsflytene, og src/subscribers/varsle-*.ts lytter på dem.

const tegn: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }

// Én linje uten linjeskift og andre kontrolltegn. Navn og emner som er skrevet av brukere, brukes i emnefeltet i
// e-poster, og et linjeskift der kunne lagt til egne felt i toppen av e-posten.
export const enLinje = (tekst: string) => tekst.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ").trim()

// Navn og merknader er skrevet av brukere, og må ikke kunne bli HTML i e-posten.
export const escape = (tekst: string) => tekst.replace(/[&<>"']/g, (t) => tegn[t])

// Alle varslene ser like ut: en hilsen, noen korte avsnitt, én lenke og hilsen fra kollektivet.
// Avsnittene er vanlig tekst og escapes her. Hilsenen er på mottakerens språk (src/lib/tekster).
export function epostHtml(sprak: string, avsnitt: string[], lenke: { href: string; tekst: string }) {
  return [
    `<p>${tekst(sprak, "epost.hei")}</p>`,
    ...avsnitt.map((a) => `<p>${escape(a)}</p>`),
    `<p><a href="${escape(lenke.href)}">${escape(lenke.tekst)}</a></p>`,
    "<p>Blomsterkollektivet</p>",
  ].join("")
}

// Lenke til en side i Medusa-admin, bygget som i src/subscribers/glemt-passord.ts.
export function adminLenke(container: MedusaContainer, sti: string) {
  const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const backend = config.admin.backendUrl !== "/" ? config.admin.backendUrl : "http://localhost:9000"
  return `${backend}${config.admin.path}${sti}`
}

// Adressen til droppet i butikken: under bonden, som i apps/storefront/src/lib/bk/nettsted.ts (docs/sidekart.md).
export const droppsti = (bonde: string, dropp: string) => `/bonde/${bonde}/dropp/${dropp}`

export function butikkLenke(container: MedusaContainer, sti: string) {
  return `${container.resolve(ContainerRegistrationKeys.CONFIG_MODULE).admin.storefrontUrl}${sti}`
}

export async function adminEposter(container: MedusaContainer) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({ entity: "user", fields: ["email"] })
  return data.map((bruker) => bruker.email).filter(Boolean)
}

type Epost = { til: string[]; emne: string; html: string }

// Et varsel som ikke kommer fram, skal ikke stoppe det brukeren holdt på med. Feilen logges med hendelsen, uten
// mottakere og innhold. Hver mottaker sendes for seg, så én feil ikke stopper de andre.
export async function sendEpost(container: MedusaContainer, hendelse: string, { til, emne, html }: Epost) {
  const varsler = container.resolve(Modules.NOTIFICATION)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  for (const to of new Set(til)) {
    try {
      await varsler.createNotifications({ to, channel: "email", content: { subject: emne, html } })
    } catch (e) {
      logger.warn(`Fikk ikke sendt e-post for ${hendelse}: ${e instanceof Error ? e.message : String(e)}`)
    }
  }
}

// Varselet under bjella i Medusa-admin. Uten mottaker vises det for alle administratorer, og title og description
// er det admin viser (samme form som Medusa selv bruker når en eksport er ferdig).
export async function sendTilAdminFeed(
  container: MedusaContainer,
  hendelse: string,
  { tittel, tekst }: { tittel: string; tekst: string }
) {
  try {
    await container.resolve(Modules.NOTIFICATION).createNotifications({
      to: "",
      channel: "feed",
      template: "admin-ui",
      data: { title: tittel, description: tekst },
    })
  } catch (e) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .warn(`Fikk ikke lagt varsel i admin for ${hendelse}: ${e instanceof Error ? e.message : String(e)}`)
  }
}

// E-POSTENE OM DET HUN FØLGER (docs/folg-og-varsler.md, skissene i design/blaatrykk/folg.html). Faste tekster, samme
// utforming for alle bønder, på abonnentens språk. Hver e-post har en tekstutgave, avmelding øverst og nederst, og
// «Velg hva du får». HTML-en er bygget med tabeller og systemskrift, for de fleste e-postprogram leser ikke CSS-filer
// eller nettskrifter. Alt som er skrevet av bønder, escapes.

export type Lenke = { href: string; tekst: string }

// Én bit av en e-post: det som skjedde. En samlet e-post har flere, hver med sin egen avmeldingslenke.
export type Epostdel = {
  overlinje: string | null
  tittel: string
  avsnitt: string[]
  fakta: { navn: string; verdi: string }[]
  lenke: Lenke
  merknad: string | null
  av: Lenke
}

export type Folgingsepost = {
  sprak: string
  emne: string
  innledning: string | null
  deler: Epostdel[]
  // «Du får denne e-posten fordi …»
  fordi: string
  // Lenken som melder av det e-posten gjelder (også i List-Unsubscribe), og lenken til innstillingene.
  av: Lenke
  velg: string
  // Velkomsten: «Var det ikke deg? Meld av med ett trykk».
  ikkeDeg: Lenke | null
}

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
const SERIF = "Georgia,'Times New Roman',serif"
const BLEKK = "#2b2220"
const DEMPET = "#7a6a63"
const MERKE = "#5e1a2b"

const a = (lenke: Lenke, stil = `color:${MERKE}`) =>
  `<a href="${escape(lenke.href)}" style="${stil}">${escape(lenke.tekst)}</a>`

function delHtml(del: Epostdel, flere: boolean) {
  const fakta = del.fakta.length
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:16px 0;border-collapse:collapse">${del.fakta
        .map(
          (f) =>
            `<tr><td style="padding:4px 16px 4px 0;font:13px/1.5 ${SANS};color:${DEMPET}">${escape(f.navn)}</td>` +
            `<td style="padding:4px 0;font:15px/1.5 ${SANS};color:${BLEKK}">${escape(f.verdi)}</td></tr>`
        )
        .join("")}</table>`
    : ""
  const knapp =
    `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0"><tr>` +
    `<td style="background:${MERKE};border-radius:6px"><a href="${escape(del.lenke.href)}" ` +
    `style="display:inline-block;padding:12px 22px;font:600 15px ${SANS};color:#ffffff;text-decoration:none">` +
    `${escape(del.lenke.tekst)}</a></td></tr></table>`
  return [
    del.overlinje ? `<p style="margin:0 0 6px;font:14px/1.5 ${SANS};color:${DEMPET}">${escape(del.overlinje)}</p>` : "",
    `<h${flere ? 2 : 1} style="margin:0 0 12px;font:${flere ? 22 : 28}px/1.25 ${SERIF};color:${BLEKK}">` +
      `${escape(del.tittel)}</h${flere ? 2 : 1}>`,
    ...del.avsnitt.map((p) => `<p style="margin:0 0 12px;font:16px/1.55 ${SANS};color:${BLEKK}">${escape(p)}</p>`),
    fakta,
    knapp,
    del.merknad ? `<p style="margin:0 0 12px;font:14px/1.5 ${SANS};color:${DEMPET}">${escape(del.merknad)}</p>` : "",
    flere ? `<p style="margin:0;font:13px/1.5 ${SANS}">${a(del.av, `color:${DEMPET}`)}</p>` : "",
  ].join("")
}

export function folgingsepostHtml(e: Folgingsepost) {
  const flere = e.deler.length > 1
  const celle = (innhold: string, stil = "") => `<tr><td style="padding:0 28px;${stil}">${innhold}</td></tr>`
  const skille = `<tr><td style="padding:20px 28px"><div style="border-top:1px solid #eadfd6"></div></td></tr>`
  return [
    `<!doctype html><html lang="${escape(e.sprak)}"><head><meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(e.emne)}</title></head>`,
    `<body style="margin:0;padding:0;background:#f6f1ea">`,
    // Det som vises etter emnet i innboksen.
    `<div style="display:none;max-height:0;overflow:hidden">${escape(e.deler[0]?.avsnitt[0] ?? e.emne)}</div>`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1ea">`,
    `<tr><td align="center" style="padding:24px 12px">`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" `,
    `style="max-width:560px;background:#ffffff;border-radius:8px">`,
    celle(
      `${a({ href: e.velg, tekst: tekst(e.sprak, "epost.folg.velg") }, `color:${DEMPET}`)} · ` +
        `${a({ href: e.av.href, tekst: tekst(e.sprak, "epost.folg.meldAv") }, `color:${DEMPET}`)}`,
      `padding-top:14px;text-align:right;font:12px/1.5 ${SANS}`
    ),
    celle(`Blomsterkollektivet`, `padding-top:6px;padding-bottom:18px;font:600 14px ${SANS};color:${MERKE}`),
    e.innledning ? celle(`<p style="margin:0 0 8px;font:16px/1.55 ${SANS};color:${BLEKK}">${escape(e.innledning)}</p>`) : "",
    e.deler.map((del) => celle(delHtml(del, flere))).join(skille),
    e.ikkeDeg ? celle(`<p style="margin:4px 0 0;font:14px/1.5 ${SANS}">${a(e.ikkeDeg)}</p>`) : "",
    skille,
    celle(
      `<p style="margin:0 0 8px;font:13px/1.5 ${SANS};color:${DEMPET}">${escape(e.fordi)}</p>` +
        `<p style="margin:0 0 8px;font:13px/1.5 ${SANS}">${a(e.av, `color:${DEMPET}`)} · ` +
        `${a({ href: e.velg, tekst: tekst(e.sprak, "epost.folg.velg") }, `color:${DEMPET}`)}</p>` +
        `<p style="margin:0;font:13px/1.5 ${SANS};color:${DEMPET}">Blomsterkollektivet</p>`,
      "padding-bottom:24px"
    ),
    `</table></td></tr></table></body></html>`,
  ].join("")
}

// Tekstutgaven: det samme, med adressene skrevet ut.
export function folgingsepostTekst(e: Folgingsepost) {
  const del = (d: Epostdel) =>
    [
      d.overlinje,
      d.tittel.toUpperCase(),
      ...d.avsnitt,
      d.fakta.map((f) => `${f.navn}: ${f.verdi}`).join("\n") || null,
      `${d.lenke.tekst}: ${d.lenke.href}`,
      d.merknad,
      e.deler.length > 1 ? `${d.av.tekst}: ${d.av.href}` : null,
    ]
      .filter(Boolean)
      .join("\n\n")
  return [
    e.innledning,
    e.deler.map(del).join("\n\n---\n\n"),
    e.ikkeDeg ? `${e.ikkeDeg.tekst}: ${e.ikkeDeg.href}` : null,
    "--",
    e.fordi,
    `${e.av.tekst}: ${e.av.href}`,
    `${tekst(e.sprak, "epost.folg.velg")}: ${e.velg}`,
    "Blomsterkollektivet",
  ]
    .filter(Boolean)
    .join("\n\n")
}

// DATAENE e-postene lages av. Lest av src/workflows/folging/send.ts.
export type Bondedata = { merke: string; navn: string; sted: string; handle: string }
export type Droppdata = {
  navn: string
  handle: string
  ingress: string
  frist_at: Date | null
  sendes: string
  frakt: number
  antall_sorter: number
}
export type Hendelsedata = {
  type: string
  tittel: string
  tekst: string | null
  dato: string
  fra: string | null
  til: string | null
  sted: string
  sted_tekst: string | null
  pris: string | null
  plasser: number | null
}

// Språkkoden for datoer og for oversettelsene i Medusa (som MEDUSA_LOCALE i butikken).
const LOCALE: Record<string, string> = { nb: "nb-NO", sv: "sv-SE", da: "da-DK", en: "en-GB" }
export const locale = (sprak: string) => LOCALE[sprak] ?? "nb-NO"

// «31. januar», i norsk tid.
export const datoMedOrd = (sprak: string, tid: Date) =>
  new Intl.DateTimeFormat(locale(sprak), { day: "numeric", month: "long", timeZone: "Europe/Oslo" }).format(tid)

// En hendelsesdato som «2027-03-13» blir «Lørdag 13. mars». Datoen er uten klokkeslett, så den leses som UTC.
function hendelsesdato(sprak: string, dato: string) {
  const tekst = new Intl.DateTimeFormat(locale(sprak), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${dato}T12:00:00Z`))
  return tekst.charAt(0).toUpperCase() + tekst.slice(1)
}

type Del = Omit<Epostdel, "av">

export function velkommenDel(
  sprak: string,
  mal: { mal_type: string; navn: string; personnavn: string | null; sted: string | null; sti: string },
  valg: string[],
  butikk: string
): { emne: string; del: Del } {
  const lenke = (sti: string, tekstnokkel: Parameters<typeof tekst>[1]) => ({
    href: `${butikk}${sti}`,
    tekst: tekst(sprak, tekstnokkel, { navn: mal.navn }),
  })
  if (mal.mal_type === "nyhetsbrev") {
    const emne = tekst(sprak, "epost.folg.velkommen.nyhetsbrev.emne")
    return {
      emne,
      del: {
        overlinje: null,
        tittel: emne,
        avsnitt: [tekst(sprak, "epost.folg.velkommen.nyhetsbrev")],
        fakta: [],
        lenke: lenke("/", "epost.folg.velkommen.seKollektivet"),
        merknad: null,
      },
    }
  }
  const emne = tekst(sprak, "epost.folg.velkommen.emne", { navn: mal.navn })
  if (mal.mal_type !== "bonde") {
    return {
      emne,
      del: {
        overlinje: null,
        tittel: emne,
        avsnitt: [tekst(sprak, "epost.folg.velkommen.plante", { navn: mal.navn })],
        fakta: [],
        lenke: lenke(mal.sti, "epost.folg.velkommen.sePlante"),
        merknad: null,
      },
    }
  }
  const deler = (["dropp", "frist", "hendelser"] as const)
    .filter((v) => valg.includes(v))
    .map((v) => tekst(sprak, `epost.folg.velkommen.${v}`, { navn: mal.navn }))
  return {
    emne,
    del: {
      overlinje: [mal.navn, [mal.personnavn, mal.sted].filter(Boolean).join(", ")].filter(Boolean).join(" · "),
      tittel: emne,
      avsnitt: [
        deler.length
          ? tekst(sprak, "epost.folg.velkommen.bonde", {
              liste: new Intl.ListFormat(locale(sprak), { type: "conjunction" }).format(deler),
            })
          : tekst(sprak, "epost.folg.velkommen.ingenValg", { navn: mal.navn }),
      ],
      fakta: [],
      lenke: lenke(mal.sti, "epost.folg.velkommen.seBonde"),
      merknad: null,
    },
  }
}

const droppfakta = (sprak: string, dropp: Droppdata) => [
  ...(dropp.frist_at ? [{ navn: tekst(sprak, "epost.folg.fakta.frist"), verdi: datoMedOrd(sprak, dropp.frist_at) }] : []),
  { navn: tekst(sprak, "epost.folg.fakta.sendes"), verdi: dropp.sendes },
  { navn: tekst(sprak, "epost.folg.fakta.frakt"), verdi: tekst(sprak, "epost.folg.kroner", { belop: dropp.frakt }) },
]

// Bøndene i droppet med ord, hovedbonden først: «Blom i vase og Blomster i Byen». Uten medbønder er det merket alene.
// Brukes av alle e-postene som sier hvem et dropp er fra.
export const merkene = (sprak: string, bonder: { merke: string }[]) =>
  new Intl.ListFormat(locale(sprak), { type: "conjunction" }).format(bonder.map((b) => b.merke))
type Bondene = { bonde: Bondedata; medbonder: Bondedata[] }

// Droppet åpnet. Følger hun bonden, er e-posten om bonden. Følger hun bare en plante i droppet, sier den hvilken.
// Har droppet medbønder, står alle bøndene. Lenken går til droppet under hovedbonden.
export function droppApnetDel(
  sprak: string,
  { dropp, bonde, medbonder, plante }: Bondene & { dropp: Droppdata; plante: string | null },
  butikk: string
): { emne: string; del: Del } {
  const lenke = { href: `${butikk}${droppsti(bonde.handle, dropp.handle)}`, tekst: tekst(sprak, "epost.folg.seDroppet") }
  const merke = merkene(sprak, [bonde, ...medbonder])
  // Antallet bønder styrer verbet på engelsk («has» og «have»).
  const bonder = medbonder.length + 1
  if (plante) {
    return {
      emne: tekst(sprak, "epost.folg.plante.emne", { plante, dropp: dropp.navn, merke }),
      del: {
        overlinje: tekst(sprak, "epost.folg.plante.folger", { plante }),
        tittel: tekst(sprak, "epost.folg.plante.tittel", { plante }),
        avsnitt: [
          tekst(sprak, "epost.folg.plante.tekst", { merke, bonder, dropp: dropp.navn, antall: dropp.antall_sorter }),
        ],
        fakta: [
          {
            navn: tekst(sprak, "epost.folg.fakta.bonde"),
            verdi: medbonder.length ? merke : [bonde.merke, bonde.sted].filter(Boolean).join(", "),
          },
          ...droppfakta(sprak, dropp).slice(0, dropp.frist_at ? 2 : 1),
        ],
        lenke,
        merknad: null,
      },
    }
  }
  return {
    emne: tekst(sprak, "epost.folg.apnet.emne", { dropp: dropp.navn, merke }),
    del: {
      // Med medbønder står bare merkene: navnet og stedet hører til én bonde.
      overlinje: medbonder.length ? merke : `${bonde.merke} · ${[bonde.navn, bonde.sted].filter(Boolean).join(", ")}`,
      tittel: tekst(sprak, "epost.folg.apnet.tittel", { dropp: dropp.navn }),
      avsnitt: [
        tekst(sprak, dropp.frist_at ? "epost.folg.apnet.tekst" : "epost.folg.apnet.tekstUtenFrist", {
          navn: merke,
          bonder,
          dropp: dropp.navn,
        }),
        ...(dropp.ingress ? [dropp.ingress] : []),
      ],
      fakta: droppfakta(sprak, dropp),
      lenke,
      merknad: null,
    },
  }
}

export function fristSnartDel(
  sprak: string,
  { dropp, bonde, medbonder, dager }: Bondene & { dropp: Droppdata; dager: number },
  butikk: string
): { emne: string; del: Del } {
  const dato = dropp.frist_at ? datoMedOrd(sprak, dropp.frist_at) : ""
  const merke = merkene(sprak, [bonde, ...medbonder])
  return {
    emne: tekst(sprak, "epost.folg.frist.emne", { antall: dager, dropp: dropp.navn, merke }),
    del: {
      overlinje: tekst(sprak, "epost.folg.frist.merke", { antall: dager, dato }),
      tittel: tekst(sprak, "epost.folg.frist.tittel", { dropp: dropp.navn }),
      avsnitt: [
        tekst(sprak, "epost.folg.frist.tekst", { dato, dropp: dropp.navn, navn: merke, bonder: medbonder.length + 1 }),
      ],
      fakta: [],
      lenke: { href: `${butikk}${droppsti(bonde.handle, dropp.handle)}`, tekst: tekst(sprak, "epost.folg.seDroppet") },
      merknad: tekst(sprak, "epost.folg.frist.bestilt"),
    },
  }
}

const HENDELSESEMNER = {
  kurs: "epost.folg.hendelse.emne.kurs",
  aapen_hage: "epost.folg.hendelse.emne.aapen_hage",
  selvplukk: "epost.folg.hendelse.emne.selvplukk",
  marked: "epost.folg.hendelse.emne.marked",
  annet: "epost.folg.hendelse.emne.annet",
} as const

export function nyHendelseDel(
  sprak: string,
  { hendelse, bonde }: { hendelse: Hendelsedata; bonde: Bondedata },
  butikk: string
): { emne: string; del: Del } {
  const tid = [hendelse.fra, hendelse.til].filter(Boolean).join("–")
  const nar = [hendelsesdato(sprak, hendelse.dato), tid ? tekst(sprak, "epost.folg.klokken", { tid }) : ""]
    .filter(Boolean)
    .join(", ")
  const hvor = hendelse.sted === "annet" ? hendelse.sted_tekst : bonde.sted
  const nokkel = HENDELSESEMNER[hendelse.type as keyof typeof HENDELSESEMNER] ?? HENDELSESEMNER.annet
  return {
    emne: tekst(sprak, nokkel, { merke: bonde.merke, tittel: hendelse.tittel }),
    del: {
      overlinje: `${bonde.merke} · ${[bonde.navn, bonde.sted].filter(Boolean).join(", ")}`,
      tittel: hendelse.tittel,
      avsnitt: hendelse.tekst ? hendelse.tekst.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : [],
      fakta: [
        { navn: tekst(sprak, "epost.folg.fakta.nar"), verdi: nar },
        ...(hvor ? [{ navn: tekst(sprak, "epost.folg.fakta.hvor"), verdi: hvor }] : []),
        ...(hendelse.pris ? [{ navn: tekst(sprak, "epost.folg.fakta.pris"), verdi: hendelse.pris }] : []),
        ...(hendelse.plasser
          ? [
              {
                navn: tekst(sprak, "epost.folg.fakta.plasser"),
                verdi: tekst(sprak, "epost.folg.plasser", { antall: hendelse.plasser }),
              },
            ]
          : []),
      ],
      lenke: { href: `${butikk}/bonde/${bonde.handle}#skjer`, tekst: tekst(sprak, "epost.folg.hendelse.se", { merke: bonde.merke }) },
      merknad: null,
    },
  }
}
