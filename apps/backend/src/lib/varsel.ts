import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import type { Blomst } from "./epost/bilder"
import {
  avsnitt,
  blomster,
  bunn,
  dokument,
  fakta,
  hilsen,
  knapp,
  lenker,
  skille,
  tittel,
  topp,
  type Inline,
  type Kloss,
  type Lenke,
} from "./epost/oppsett"
import type { Eposttema } from "./epost/tema"
import { harSluttsalg } from "./fase"
import { tekst } from "./tekster"

// VARSLER: e-post til administrator når noe venter på henne, og til bonden når hun har fått svar.
// Hendelsene sendes fra arbeidsflytene, og src/subscribers/varsle-*.ts lytter på dem.

const tegn: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }

// Én linje uten linjeskift og andre kontrolltegn. Navn og emner som er skrevet av brukere, brukes i emnefeltet i
// e-poster, og et linjeskift der kunne lagt til egne felt i toppen av e-posten.
export const enLinje = (tekst: string) => tekst.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ").trim()

// Navn og merknader er skrevet av brukere, og må ikke kunne bli HTML i e-posten.
export const escape = (tekst: string) => tekst.replace(/[&<>"']/g, (t) => tegn[t])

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

// Adressen som ikke tar imot svar (EPOST_INGEN_SVAR), eller null når den ikke er satt. Da går e-posten fra EPOST_FRA.
// E-post i en bondes navn og fra samtalene og forespørslene sendes herfra: e-post er enveis (Marte 2026-12-28).
export const ingenSvarAdresse = () => process.env.EPOST_INGEN_SVAR?.trim() || null

// Det epost-resend tar imot (src/modules/epost-resend/service.ts), og avsenderen etter docs/epost.md del 4.
// - tekst: tekstutgaven (dokument i src/lib/epost/oppsett.ts lager den sammen med HTML-en)
// - avsendernavn: navnet foran adressen vår, «{merke} via Blomsterkollektivet». Uten: «Blomsterkollektivet».
// - ingenSvar: sendes fra ingenSvarAdresse. Uten: fra EPOST_FRA, og svar går til oss.
// - headers: egne felt i toppen, som List-Unsubscribe.
// - nokkel: varselet sendes bare én gang med den nøkkelen (per mottaker), også når det samme skjer to ganger, som en
//   hendelse fra Stripe som kommer på nytt. Medusa husker nøkkelen på varselet, og Resend får den som Idempotency-Key.
export type Epost = {
  til: string[]
  emne: string
  html: string
  tekst?: string
  avsendernavn?: string | null
  ingenSvar?: boolean
  headers?: Record<string, string>
  nokkel?: string
}

// Et varsel som ikke kommer fram, skal ikke stoppe det brukeren holdt på med. Feilen logges med hendelsen, uten
// mottakere og innhold. Hver mottaker sendes for seg, så én feil ikke stopper de andre. Gir hvor mange som ble sendt.
// Lokalt (uten Resend) skrives e-posten i loggen med data: emnet, avsenderen, hvor svar går, og tekstutgaven.
export async function sendEpost(container: MedusaContainer, hendelse: string, e: Epost) {
  const varsler = container.resolve(Modules.NOTIFICATION)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const utvikling = (process.env.NODE_ENV || "development") === "development"
  const fra = e.ingenSvar ? ingenSvarAdresse() : null
  const emne = enLinje(e.emne)
  const avsendernavn = e.avsendernavn ? enLinje(e.avsendernavn) : null
  let sendt = 0
  for (const to of new Set(e.til)) {
    const nokkel = e.nokkel ? `${e.nokkel}:${to}` : null
    try {
      await varsler.createNotifications({
        to,
        channel: "email",
        template: hendelse,
        ...(fra ? { from: fra } : {}),
        content: { subject: emne, html: e.html, ...(e.tekst ? { text: e.tekst } : {}) },
        provider_data: {
          ...(avsendernavn ? { avsendernavn } : {}),
          ...(e.headers ? { headers: e.headers } : {}),
          ...(nokkel ? { idempotency_key: nokkel } : {}),
        },
        ...(nokkel ? { idempotency_key: nokkel } : {}),
        data: utvikling
          ? {
              emne,
              avsendernavn: avsendernavn ?? "Blomsterkollektivet",
              svar: e.ingenSvar ? "ingen svar" : "oss",
              ...(e.headers ? { headers: e.headers } : {}),
              tekst: e.tekst ?? null,
            }
          : {},
      })
      sendt++
    } catch (feil) {
      logger.warn(`Fikk ikke sendt e-post for ${hendelse}: ${feil instanceof Error ? feil.message : String(feil)}`)
    }
  }
  return sendt
}

// Varselet under bjella i Medusa-admin. Uten mottaker vises det for alle administratorer, og title og description
// er det admin viser (samme form som Medusa selv bruker når en eksport er ferdig).
export async function sendTilAdminFeed(
  container: MedusaContainer,
  hendelse: string,
  { tittel, tekst, nokkel }: { tittel: string; tekst: string; nokkel?: string }
) {
  try {
    await container.resolve(Modules.NOTIFICATION).createNotifications({
      to: "",
      channel: "feed",
      template: "admin-ui",
      data: { title: tittel, description: tekst },
      ...(nokkel ? { idempotency_key: `${nokkel}:feed` } : {}),
    })
  } catch (e) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .warn(`Fikk ikke lagt varsel i admin for ${hendelse}: ${e instanceof Error ? e.message : String(e)}`)
  }
}

// E-POSTENE OM DET HUN FØLGER (docs/folg-og-varsler.md, skissene i design/blaatrykk/folg.html). Faste tekster på
// abonnentens språk, i oppsettet alle e-postene har (src/lib/epost/oppsett.ts), med bondens tema når e-posten er om
// én bonde. Hver e-post har en tekstutgave, avmelding øverst og nederst, og «Velg hva du får». Alt som er skrevet av
// bønder, escapes i klossene.

// Én bit av en e-post: det som skjedde. En samlet e-post har flere, hver med sin egen avmeldingslenke.
export type Epostdel = {
  overlinje: string | null
  tittel: string
  avsnitt: string[]
  // Det bonden selv har skrevet (ingressen til droppet). Står i kursiv, så det skiller seg fra vår tekst.
  bondetekst?: string | null
  fakta: { navn: string; verdi: string }[]
  lenke: Lenke
  merknad: string | null
  av: Lenke
  // Sortene e-posten handler om, til blomsterflaten. Tom når bryteren for blomsterbildene er av.
  blomster?: Blomst[]
}

export type Folgingsepost = {
  sprak: string
  emne: string
  // Bondens tema når e-posten er om én bonde, ellers KOLLEKTIVET.
  tema: Eposttema
  innledning: string | null
  deler: Epostdel[]
  // «Du får denne e-posten fordi …»
  fordi: string
  // Lenken som melder av det e-posten gjelder (også i List-Unsubscribe), og lenken til innstillingene.
  av: Lenke
  velg: string
  // Velkomsten: «Var det ikke deg? Meld av med ett trykk».
  ikkeDeg: Lenke | null
  // E-posten om én bonde går i hennes navn: at svar ikke kommer fram, og lenken til kontaktskjemaet (ikkeSvar i
  // src/lib/epost/oppsett.ts).
  ikkeSvar?: Inline | null
}

// Noen få korte fakta (frist, sending, frakt) står på én rad med store tall. Lengre tekster står som liste.
const PA_RAD = { antall: 3, tegn: 24 }

// HTML-en og tekstutgaven. En samlet e-post har en mindre tittel per del, og avmeldingen for hver del under den.
// Blomsterflaten står bare i en e-post om én ting, først i kortet.
export function folgingsepost(e: Folgingsepost) {
  const flere = e.deler.length > 1
  const velg = { href: e.velg, tekst: tekst(e.sprak, "epost.folg.velg") }
  const del = (d: Epostdel): Kloss[] => [
    tittel({ overlinje: d.overlinje, tittel: d.tittel, niva: flere ? 2 : 1 }),
    avsnitt(d.avsnitt),
    d.bondetekst ? hilsen({ tekster: [d.bondetekst] }) : null,
    d.fakta.length
      ? fakta(d.fakta, { rad: d.fakta.length <= PA_RAD.antall && d.fakta.every((f) => f.verdi.length <= PA_RAD.tegn) })
      : null,
    knapp(d.lenke),
    d.merknad ? avsnitt([d.merknad], { dempet: true }) : null,
    flere ? avsnitt([d.av], { dempet: true }) : null,
  ].filter((k): k is Kloss => !!k)
  return dokument(
    e.tema,
    {
      sprak: e.sprak,
      emne: e.emne,
      forhandstekst: e.innledning ?? e.deler[0]?.avsnitt[0] ?? e.emne,
      lenker: [velg, { href: e.av.href, tekst: tekst(e.sprak, "epost.folg.meldAv") }],
    },
    [
      !flere && e.deler[0]?.blomster?.length ? blomster(e.deler[0].blomster) : null,
      topp(),
      e.innledning ? avsnitt([e.innledning]) : null,
      ...e.deler.flatMap((d, i) => [...(i ? [skille] : []), ...del(d)]),
      e.ikkeDeg ? lenker([e.ikkeDeg]) : null,
      bunn({ fordi: [e.fordi], ikkeSvar: e.ikkeSvar, lenker: [e.av, velg], signatur: tekst(e.sprak, "epost.bunn.signatur") }),
    ]
  )
}

// DATAENE e-postene lages av. Lest av src/workflows/folging/send.ts.
export type Bondedata = { merke: string; navn: string; sted: string; handle: string }
export type Droppdata = {
  navn: string
  handle: string
  ingress: string
  frist_at: Date | null
  // «Lukker for pakking». Satt og etter fristen: droppet har sluttsalg, og stenger ikke på fristen.
  stenger_at: Date | null
  sendes: string
  frakt: number
  antall_sorter: number
  // Sortene i droppet med hode, til blomsterflaten (lesBlomster i src/lib/epost/bilder.ts).
  blomster?: Blomst[]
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
        blomster: dropp.blomster,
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
      ],
      bondetekst: dropp.ingress || null,
      fakta: droppfakta(sprak, dropp),
      lenke,
      merknad: null,
      blomster: dropp.blomster,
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
  // Med sluttsalg stenger ikke droppet på fristen: da sier e-posten at bestillingsfristen går ut, og at det som er
  // igjen, selges til droppet lukker for pakking (src/lib/fase.ts).
  const slutt = harSluttsalg(dropp) && dropp.stenger_at ? datoMedOrd(sprak, dropp.stenger_at) : null
  return {
    emne: tekst(sprak, slutt ? "epost.folg.frist.emneSluttsalg" : "epost.folg.frist.emne", {
      antall: dager,
      dropp: dropp.navn,
      merke,
    }),
    del: {
      overlinje: tekst(sprak, "epost.folg.frist.merke", { antall: dager, dato }),
      tittel: tekst(sprak, slutt ? "epost.folg.frist.tittelSluttsalg" : "epost.folg.frist.tittel", { dropp: dropp.navn }),
      avsnitt: [
        slutt
          ? tekst(sprak, "epost.folg.frist.tekstSluttsalg", { dato, stenger: slutt })
          : tekst(sprak, "epost.folg.frist.tekst", { dato, dropp: dropp.navn, navn: merke, bonder: medbonder.length + 1 }),
      ],
      fakta: [],
      lenke: { href: `${butikk}${droppsti(bonde.handle, dropp.handle)}`, tekst: tekst(sprak, "epost.folg.seDroppet") },
      merknad: tekst(sprak, "epost.folg.frist.bestilt"),
      blomster: dropp.blomster,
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
