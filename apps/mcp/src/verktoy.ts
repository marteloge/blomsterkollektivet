import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { type AuthInfo, fromJsonSchema, McpServer } from "@modelcontextprotocol/server"
import { z } from "zod"
import {
  type Apisvar,
  idempotensnokkel,
  type JsonSkjema,
  kallApi,
  kroppsskjema,
  sidedeler,
} from "./backend.js"
import { TJENESTENOKKEL } from "./oppsett.js"

// VERKTØYENE (docs/api-og-mcp.md, «Verktøyene»). Hvert verktøy er ett eller to kall til API-et for bøndene, med
// tokenet til bonden. Bare verktøyene tilkoblingen har tilgang til, vises. Beskrivelsene er på norsk, med eksempler,
// så KI-en velger riktig verktøy og fyller ut riktig.

type Resultat = { content: { type: "text"; text: string }[]; isError?: boolean }

const svar = (tekst: string, data?: unknown): Resultat => ({
  content: [{ type: "text", text: data === undefined ? tekst : `${tekst}\n\n${JSON.stringify(data, null, 2)}` }],
})

function feilsvar(feil: Extract<Apisvar, { ok: false }>): Resultat {
  const tekst =
    feil.status === 401
      ? "Tilkoblingen virker ikke lenger. Den er trukket tilbake eller gått ut. Be bonden koble til på nytt."
      : `${feil.melding} (${feil.kode})`
  return { isError: true, content: [{ type: "text", text: tekst }] }
}

// BESKRIVELSER AV FELTENE. Skjemaet kommer fra API-et (openapi.json). Her legges beskrivelser og lovlige verdier på,
// så KI-en vet hva den skal fylle inn. Felt som ikke står her, er med slik API-et beskriver dem.
type Felt = { beskrivelse: string; verdier?: readonly string[] }

function berik(skjema: JsonSkjema, felt: Record<string, Felt>, utelat: string[] = []): JsonSkjema {
  const properties: Record<string, JsonSkjema> = {}
  for (const [navn, egenskap] of Object.entries(skjema.properties ?? {})) {
    if (utelat.includes(navn)) {
      continue
    }
    const tillegg = felt[navn]
    properties[navn] = !tillegg
      ? egenskap
      : tillegg.verdier
        ? {
            type: "string",
            enum: [...tillegg.verdier],
            description: tillegg.beskrivelse,
            ...("default" in egenskap ? { default: egenskap.default } : {}),
          }
        : { ...egenskap, description: tillegg.beskrivelse }
  }
  return { ...skjema, properties, required: (skjema.required ?? []).filter((navn) => !utelat.includes(navn)) }
}

const HENDELSE: Record<string, Felt> = {
  type: {
    beskrivelse:
      "Hva slags hendelse: «kurs» (såkurs, buketteringskurs), «aapen_hage» (åpen gård eller hage), «selvplukk», «marked» (stand på et marked) eller «annet».",
    verdier: ["kurs", "aapen_hage", "selvplukk", "marked", "annet"],
  },
  tittel: { beskrivelse: "Kort tittel, høyst 120 tegn. Eksempel: «Såkurs for nybegynnere»." },
  tekst: { beskrivelse: "Mer om hendelsen, høyst 2000 tegn. Det deltakerne trenger å vite." },
  dato: { beskrivelse: "Datoen, ÅÅÅÅ-MM-DD. Eksempel: «2027-03-13». Velg neste gang datoen kommer, ikke en dato som er passert." },
  fra: { beskrivelse: "Når den starter, TT:MM. Eksempel: «11:00»." },
  til: { beskrivelse: "Når den slutter, TT:MM. Eksempel: «14:00»." },
  gjentas: {
    beskrivelse: "Om den gjentas: «nei», «uke» (hver uke) eller «maned» (hver måned). Med gjentakelse, sett gjentas_til.",
    verdier: ["nei", "uke", "maned"],
  },
  gjentas_til: { beskrivelse: "Siste dato den gjentas, ÅÅÅÅ-MM-DD." },
  sted: {
    beskrivelse: "«hagen» er gården hennes (adressen i profilen). «annet» er et annet sted, og da står stedet i sted_tekst.",
    verdier: ["hagen", "annet"],
  },
  sted_tekst: { beskrivelse: "Stedet når sted er «annet». Eksempel: «Bondens marked, Torget i Hamar»." },
  pris: { beskrivelse: "Prisen som tekst, slik den skal stå på siden. Eksempel: «350 kr». Tom eller null for gratis." },
  plasser: { beskrivelse: "Hvor mange plasser det er. Eksempel: 8." },
  pamelding: {
    beskrivelse:
      "Påmelding: «ingen», «lenke» (til et eget skjema, se lenke) eller «her» (deltakerne melder seg på hos Blomsterkollektivet).",
    verdier: ["ingen", "lenke", "her"],
  },
  lenke: { beskrivelse: "Adressen til påmeldingen når pamelding er «lenke», https://…" },
}

const SOKNAD: Record<string, Felt> = {
  navn: { beskrivelse: "Navnet på droppet, 2 til 60 tegn. Eksempel: «Vårdropp 2027»." },
  sendes: { beskrivelse: "Når pluggene sendes, som tekst. Eksempel: «uke 18» eller «midten av mai»." },
  sorter: {
    beskrivelse:
      "Sortene og antall plugger av hver. art og sort er adressene (handle) i plantebiblioteket, for eksempel { art: \"dahlia\", sort: \"cafe-au-lait\", antall: 200 }. Bruk sortene fra søknadene hennes før (list_dropp) når hun ber om det samme som sist.",
  },
  prising: { beskrivelse: "Hvordan hun tenker å prise pluggene. Eksempel: «35 kr per plugg, rabatt fra 50»." },
  sending: { beskrivelse: "Hvordan pluggene sendes. Eksempel: «Posten, pakke i postkassen»." },
  pakking: { beskrivelse: "Hvordan pluggene pakkes. Eksempel: «I brett med fuktig papir rundt»." },
  innhold: { beskrivelse: "Fritekst om innholdet, når sortene ikke er bestemt ennå. Høyst 1000 tegn." },
}

const side = z.object({
  etter: z.string().max(200).optional().describe("Verdien fra «neste» i svaret før, for å bla videre."),
  limit: z.number().int().min(1).max(100).optional().describe("Hvor mange per side, 1 til 100. 25 om ingenting står."),
})

// BEKREFTELSEN i to steg. Første kall sier hva som skjer og gir en kode. Andre kall gjør det, bare med koden og når
// bonden har sagt ja. Koden er knyttet til hendelsen og tilkoblingen, og gjelder i 30 til 60 minutter.
const HALVTIME = 30 * 60 * 1000

function bekreftelseskode(hva: string, tilkobling: string, tid = Date.now()) {
  return createHmac("sha256", TJENESTENOKKEL)
    .update(`${hva}:${tilkobling}:${Math.floor(tid / HALVTIME)}`)
    .digest("base64url")
    .slice(0, 16)
}

function gyldigKode(kode: string, hva: string, tilkobling: string) {
  return [Date.now(), Date.now() - HALVTIME].some((tid) => {
    const riktig = Buffer.from(bekreftelseskode(hva, tilkobling, tid))
    const sendt = Buffer.from(kode)
    return sendt.length === riktig.length && timingSafeEqual(sendt, riktig)
  })
}

const osloDato = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo" }).format(new Date())

type Hendelse = { id: string; tittel: string; dato: string; venter_bekreftelse?: boolean }
type Ordre = { id: string; nummer: number; status: string; navn: string }

// Alle bestillingene i et dropp, side for side.
async function alleOrdre(token: string, dropp: string) {
  const ordre: Ordre[] = []
  let etter: string | undefined
  do {
    const svar = await kallApi(token, "GET", `/dropp/${encodeURIComponent(dropp)}/ordre`, { query: { limit: 100, etter } })
    if (!svar.ok) {
      return svar
    }
    ordre.push(...(svar.data.ordre as Ordre[]))
    etter = (svar.data.neste as string | null) ?? undefined
  } while (etter)
  return ordre
}

async function finnHendelse(token: string, id: string) {
  let etter: string | undefined
  do {
    const svar = await kallApi(token, "GET", "/hendelser", { query: { limit: 100, etter } })
    if (!svar.ok) {
      return svar
    }
    const hendelser = svar.data.hendelser as Hendelse[]
    const funnet = hendelser.find((h) => h.id === id)
    if (funnet) {
      return funnet
    }
    etter = (svar.data.neste as string | null) ?? undefined
  } while (etter)
  return null
}

export const INSTRUKSER = () =>
  [
    "Du hjelper en blomsterbonde med kontoen hennes hos Blomsterkollektivet, en felles nettbutikk der bøndene selger pluggplanter gjennom dropp.",
    `Dagens dato er ${osloDato()} (Europe/Oslo).`,
    "Verktøyene gjør det samme som admin i butikken, med de samme reglene. Ingenting her flytter penger, og ingenting slettes.",
    "Det som går ut til kundene, lages som utkast eller venter på henne: et dropp er en søknad som Blomsterkollektivet godkjenner, og e-posten til følgerne om en ny hendelse sendes først når hun har sagt ja (varsle_folgerne).",
    "Hver endring logges med navnet på denne tilkoblingen, og hun ser den i admin.",
    "Svar henne på norsk, kort og vennlig, med mindre hun skriver på et annet språk.",
  ].join(" ")

// Lager verktøyene for én forespørsel, med tokenet og tilgangene til den som spør.
export async function registrerVerktoy(server: McpServer, auth: AuthInfo) {
  const token = auth.token
  const har = (tilgang: string) => auth.scopes.includes(tilgang)
  const tilkobling = String(auth.extra?.tilkobling_id ?? auth.clientId)

  if (har("side:les")) {
    server.registerTool(
      "hent_siden",
      {
        title: "Hent siden",
        description:
          "Henter siden hennes i butikken: alle delene slik de er lagret (side), utkastet hun holder på med i admin (utkast, eller null) og gårdsbildene. Bruk den før endre_del, så du endrer det som faktisk står der. Eksempel: «Hva står det om gården på siden min?»",
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async () => {
        const svaret = await kallApi(token, "GET", "/side")
        return svaret.ok ? svar("Siden hennes:", svaret.data) : feilsvar(svaret)
      }
    )
  }

  if (har("side:skriv")) {
    const deler = await sidedeler()
    const kropp = await kroppsskjema("/side/deler/{del}", "patch")
    server.registerTool(
      "endre_del",
      {
        title: "Endre en del av siden",
        description:
          "Lagrer hele innholdet i én del av siden hennes, og tar delen ut av utkastet i admin. «om» er Om gården, «besok» er åpningstidene og besøk, «kontakt» er kontaktinformasjonen, «rekkefolge» er rekkefølgen på delene og hvilke som er skjult. Hent siden først (hent_siden), endre det hun ber om, og send hele delen tilbake med resten uendret. Egne farger og Pro-delene krever Pro. Eksempel: «Bytt teksten om gården til denne: …» gir del «om» med den nye teksten. Endringen står på siden med en gang.",
        inputSchema: fromJsonSchema<{ del: string; verdi: unknown }>({
          type: "object",
          properties: {
            del: { type: "string", enum: deler, description: "Delen som endres. Eksempel: «om»." },
            verdi: {
              ...(kropp.properties?.verdi ?? {}),
              description: "Hele innholdet i delen, i samme form som delen har i hent_siden.",
            },
          },
          required: ["del", "verdi"],
          additionalProperties: false,
        }),
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
      },
      async ({ del, verdi }) => {
        const svaret = await kallApi(token, "PATCH", `/side/deler/${encodeURIComponent(del)}`, { kropp: { verdi } })
        return svaret.ok ? svar(`Delen «${del}» er lagret og står på siden.`, svaret.data.side) : feilsvar(svaret)
      }
    )
  }

  if (har("hendelser:les")) {
    server.registerTool(
      "list_hendelser",
      {
        title: "List hendelsene",
        description:
          "Kursene og de andre hendelsene hennes, også de som er passert, eldste dato først. pameldte er hvor mange plasser som er tatt per dato, aldri hvem. venter_bekreftelse betyr at e-posten til følgerne venter på at hun sier ja. Eksempel: «Hvor mange har meldt seg på såkurset?»",
        inputSchema: side,
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ etter, limit }) => {
        const svaret = await kallApi(token, "GET", "/hendelser", { query: { etter, limit } })
        return svaret.ok ? svar("Hendelsene:", svaret.data) : feilsvar(svaret)
      }
    )
  }

  if (har("hendelser:skriv")) {
    const ny = berik(await kroppsskjema("/hendelser", "post"), HENDELSE, ["bilde", "bilde_fokus"])
    const endring = berik(await kroppsskjema("/hendelser/{id}", "patch"), HENDELSE, ["bilde", "bilde_fokus"])

    server.registerTool(
      "legg_inn_hendelse",
      {
        title: "Legg inn en hendelse",
        description:
          "Legger inn et kurs eller en annen hendelse på siden hennes. Den står på siden med en gang. E-posten til følgerne sendes ikke før hun har sagt ja: spør henne etterpå, og bruk varsle_folgerne. Eksempel: «Legg inn et såkurs 13. mars kl. 11–14, 350 kroner, åtte plasser» gir type «kurs», tittel «Såkurs», dato «2027-03-13», fra «11:00», til «14:00», pris «350 kr», plasser 8. Samme innhold to ganger lager bare én hendelse.",
        inputSchema: fromJsonSchema<Record<string, unknown>>({ ...ny, additionalProperties: false }),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async (hendelse) => {
        const svaret = await kallApi(token, "POST", "/hendelser", {
          kropp: hendelse,
          idempotens: idempotensnokkel("legg_inn_hendelse", hendelse),
        })
        if (!svaret.ok) {
          return feilsvar(svaret)
        }
        return svar(
          "Hendelsen står på siden. E-posten til følgerne er ikke sendt. Spør henne om følgerne skal få e-post om den, og bruk varsle_folgerne hvis hun vil.",
          svaret.data.hendelse
        )
      }
    )

    server.registerTool(
      "endre_hendelse",
      {
        title: "Endre en hendelse",
        description:
          "Endrer en hendelse. Bare feltene som er med, endres. Finn id med list_hendelser. Flyttes en hendelse med påmeldinger, får de påmeldte e-post om ny tid, som i admin: si det til henne før du flytter den. Eksempel: «Flytt såkurset til 20. mars» gir id og dato «2027-03-20».",
        inputSchema: fromJsonSchema<Record<string, unknown> & { id: string }>({
          ...endring,
          properties: {
            id: { type: "string", description: "Hendelsen, fra list_hendelser." },
            ...endring.properties,
          },
          required: ["id"],
          additionalProperties: false,
        }),
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
      },
      async ({ id, ...felt }) => {
        const svaret = await kallApi(token, "PATCH", `/hendelser/${encodeURIComponent(id)}`, { kropp: felt })
        return svaret.ok ? svar("Hendelsen er endret.", svaret.data.hendelse) : feilsvar(svaret)
      }
    )

    server.registerTool(
      "varsle_folgerne",
      {
        title: "Send e-post til følgerne om en hendelse",
        description:
          "E-posten til følgerne hennes om en hendelse som er lagt inn her. To steg: kall den først uten bekreftelse. Da får du vite hva som skjer og en kode. Spør henne, og kall den igjen med koden bare når hun har sagt ja. Eksempel: «Ja, send det til følgerne.»",
        inputSchema: z.object({
          id: z.string().max(100).describe("Hendelsen, fra legg_inn_hendelse eller list_hendelser."),
          bekreftelse: z
            .string()
            .max(100)
            .optional()
            .describe("Koden fra første kall. Bare med når bonden har sagt ja."),
        }),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
      },
      async ({ id, bekreftelse }) => {
        const hendelse = await finnHendelse(token, id)
        if (hendelse && "ok" in hendelse) {
          return feilsvar(hendelse)
        }
        if (!hendelse) {
          return { isError: true, content: [{ type: "text", text: "Fant ikke hendelsen. Se list_hendelser." }] }
        }
        if (!hendelse.venter_bekreftelse) {
          return svar(`Ingen e-post venter for «${hendelse.tittel}». Den er sendt eller var ikke lagt inn her.`)
        }
        if (!bekreftelse) {
          const passert = hendelse.dato < osloDato()
          return svar(
            passert
              ? `«${hendelse.tittel}» (${hendelse.dato}) er passert, så ingen e-post sendes. Bekreftelsen tar den bare ut av lista over det som venter. Spør henne om det er greit.`
              : `Følgerne hennes får en e-post om «${hendelse.tittel}» (${hendelse.dato}). Spør henne: «Skal følgerne dine få e-post om ${hendelse.tittel}?» Kall varsle_folgerne igjen med bekreftelse «${bekreftelseskode(id, tilkobling)}» bare når hun har sagt ja.`
          )
        }
        if (!gyldigKode(bekreftelse, id, tilkobling)) {
          return {
            isError: true,
            content: [{ type: "text", text: "Koden er feil eller gått ut. Kall varsle_folgerne uten bekreftelse først." }],
          }
        }
        const svaret = await kallApi(token, "POST", `/hendelser/${encodeURIComponent(id)}/bekreft`, {
          idempotens: idempotensnokkel("varsle_folgerne", id),
        })
        if (!svaret.ok) {
          return feilsvar(svaret)
        }
        return svar(
          svaret.data.epost_sendt
            ? `E-posten om «${hendelse.tittel}» går til følgerne hennes.`
            : `«${hendelse.tittel}» er passert, så ingen e-post ble sendt.`
        )
      }
    )
  }

  if (har("dropp:les")) {
    server.registerTool(
      "list_dropp",
      {
        title: "List droppene og søknadene",
        description:
          "Droppene hennes (status, når de åpner, bestillingsfristen, når de lukker for pakking, om de er i sluttsalget og når de sendes) og søknadene om dropp med sortene i dem, nyeste først. Mellom bestillingsfristen og «Lukker for pakking» selges det som er igjen, og bestillingene er bindende. Eksempel: «Hvilke sorter hadde jeg i fjor?»",
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async () => {
        const [dropp, soknader] = await Promise.all([
          kallApi(token, "GET", "/dropp", { query: { limit: 100 } }),
          kallApi(token, "GET", "/dropp/soknader", { query: { limit: 100 } }),
        ])
        if (!dropp.ok) {
          return feilsvar(dropp)
        }
        if (!soknader.ok) {
          return feilsvar(soknader)
        }
        return svar("Droppene og søknadene:", { dropp: dropp.data.dropp, soknader: soknader.data.soknader })
      }
    )
  }

  if (har("dropp:soknad")) {
    const soknad = berik(await kroppsskjema("/dropp/soknad", "post"), SOKNAD)
    server.registerTool(
      "lag_droppsoknad",
      {
        title: "Søk om et dropp",
        description:
          "Sender en søknad om et nytt dropp til Blomsterkollektivet, som i admin. Det er et utkast: droppet åpner ikke, og ingen priser eller penger endres. Blomsterkollektivet leser søknaden og godkjenner den før hun setter opp droppet. Eksempel: «Lag et utkast til et dropp med de samme sortene som i fjor» gir sortene fra søknaden i fjor (list_dropp). Samme innhold to ganger gir bare én søknad.",
        inputSchema: fromJsonSchema<Record<string, unknown>>({ ...soknad, additionalProperties: false }),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async (innhold) => {
        const svaret = await kallApi(token, "POST", "/dropp/soknad", {
          kropp: innhold,
          idempotens: idempotensnokkel("lag_droppsoknad", innhold),
        })
        return svaret.ok
          ? svar("Søknaden er sendt. Blomsterkollektivet godkjenner den før droppet kan settes opp.", svaret.data.soknad)
          : feilsvar(svaret)
      }
    )
  }

  // BESTILLINGENE. Bare med ordre:les, som bonden krysser av for særskilt, for de har navn, adresse og telefon til
  // kundene (docs/api-og-mcp.md, «Personvern»). Hver lesing logges.
  if (har("ordre:les")) {
    server.registerTool(
      "list_ordre",
      {
        title: "List bestillingene i et dropp",
        description:
          "Bestillingene i ett av droppene hennes, nyeste først: nummer, dato, status (betalt, pakket, sendt, refundert), sortene og antallet, sum, navn, leveringsadresse, telefon, kundens melding og sporingsnummer. betalinger har kortbetalingene i kroner: trukket, refundert og andelen til Blomsterkollektivet. En bestilling som er betalt helt tilbake, har status refundert. Kundens e-post er aldri med. Bare bestillinger fra de siste 13 månedene. Finn droppet med list_dropp (id er adressen til droppet). Eksempel: «Hvem har bestilt fra vårdroppet?» Del ikke opplysningene om kundene med andre enn bonden.",
        inputSchema: side.extend({
          dropp: z.string().min(1).max(200).describe("Droppet, adressen (id) fra list_dropp. Eksempel: «vardropp-2027»."),
        }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ dropp, etter, limit }) => {
        const svaret = await kallApi(token, "GET", `/dropp/${encodeURIComponent(dropp)}/ordre`, { query: { etter, limit } })
        return svaret.ok ? svar("Bestillingene:", svaret.data) : feilsvar(svaret)
      }
    )

    server.registerTool(
      "pakkeliste",
      {
        title: "Plukkliste og pakkeliste",
        description:
          "To lister for et dropp. Plukklisten: hver sort med antall plugger totalt og igjen å pakke, til å hente fra brettene. Pakkelisten: hver bestilling som ikke er refundert, med adressen og det som skal i pakken, sortert på postnummer. Eksempel: «Hvor mange plugger av Scoop er bestilt, og hvem skal ha hva?»",
        inputSchema: z.object({
          dropp: z.string().min(1).max(200).describe("Droppet, adressen (id) fra list_dropp."),
        }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ dropp }) => {
        const svaret = await kallApi(token, "GET", `/dropp/${encodeURIComponent(dropp)}/pakkeliste`)
        return svaret.ok ? svar("Plukklisten og pakkelisten:", svaret.data) : feilsvar(svaret)
      }
    )
  }

  if (har("ordre:oppdater")) {
    server.registerTool(
      "marker_pakket",
      {
        title: "Merk en bestilling som pakket",
        description:
          "Setter status «pakket» på en betalt bestilling. Kunden får ingen e-post. Finn id med list_ordre. Eksempel: «Nummer 1042 er pakket.»",
        inputSchema: z.object({ ordre: z.string().min(1).max(100).describe("Bestillingen, id fra list_ordre.") }),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ ordre }) => {
        const svaret = await kallApi(token, "POST", `/ordre/${encodeURIComponent(ordre)}/pakket`, {
          idempotens: idempotensnokkel("marker_pakket", ordre),
        })
        return svaret.ok ? svar(`Bestilling nr. ${svaret.data.nummer} er merket som pakket.`) : feilsvar(svaret)
      }
    )

    // To steg, som i docs/api-og-mcp.md: først hvor mange kunder som får e-post, så sendt bare når bonden sier ja.
    server.registerTool(
      "marker_sendt",
      {
        title: "Merk som sendt",
        description:
          "Merker én bestilling (ordre, gjerne med sporingsnummer) eller alle pakkede bestillinger i et dropp (dropp) som sendt. Kunden får e-posten «Pakken er sendt». To steg: kall den først uten bekreftelse. Da får du vite hvor mange kunder som får e-post, og en kode. Spør bonden, og kall den igjen med de samme verdiene og koden bare når hun har sagt ja. Eksempel: «Send nummer 1042, sporing 70701234567» eller «Alt som er pakket i vårdroppet, er sendt.»",
        inputSchema: z.object({
          ordre: z.string().min(1).max(100).optional().describe("Én bestilling, id fra list_ordre."),
          sporingsnummer: z.string().max(60).optional().describe("Sporingsnummeret fra fraktselskapet, bare med ordre."),
          dropp: z
            .string()
            .min(1)
            .max(200)
            .optional()
            .describe("Alle pakkede bestillinger i droppet, adressen (id) fra list_dropp. Ikke sammen med ordre."),
          bekreftelse: z.string().max(100).optional().describe("Koden fra første kall. Bare med når bonden har sagt ja."),
        }),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
      },
      async ({ ordre, sporingsnummer, dropp, bekreftelse }) => {
        if (!ordre === !dropp || (dropp && sporingsnummer)) {
          return {
            isError: true,
            content: [{ type: "text", text: "Oppgi enten ordre (med eller uten sporingsnummer) eller dropp, ikke begge." }],
          }
        }
        const hva = ordre ? `sendt:ordre:${ordre}:${sporingsnummer ?? ""}` : `sendt:dropp:${dropp}`
        if (!bekreftelse) {
          let tekst: string
          if (ordre) {
            const svaret = await kallApi(token, "GET", `/ordre/${encodeURIComponent(ordre)}`)
            if (!svaret.ok) {
              return feilsvar(svaret)
            }
            const o = svaret.data.ordre as Ordre
            tekst = `${o.navn} (bestilling nr. ${o.nummer}, status ${o.status}) får e-posten «Pakken er sendt»${sporingsnummer ? ` med sporingsnummer ${sporingsnummer}` : " uten sporingsnummer"}.`
          } else {
            const liste = await alleOrdre(token, dropp!)
            if (!Array.isArray(liste)) {
              return feilsvar(liste)
            }
            const pakket = liste.filter((o) => o.status === "pakket").length
            if (!pakket) {
              return svar("Ingen bestillinger i droppet har status pakket. Ingenting å sende. Merk dem som pakket først.")
            }
            tekst = `${pakket} ${pakket === 1 ? "kunde" : "kunder"} med pakkede bestillinger får e-posten «Pakken er sendt», uten sporingsnummer.`
          }
          return svar(
            `${tekst} Spør bonden om det stemmer. Kall marker_sendt igjen med de samme verdiene og bekreftelse «${bekreftelseskode(hva, tilkobling)}» bare når hun har sagt ja.`
          )
        }
        if (!gyldigKode(bekreftelse, hva, tilkobling)) {
          return {
            isError: true,
            content: [{ type: "text", text: "Koden er feil eller gått ut. Kall marker_sendt uten bekreftelse først." }],
          }
        }
        const svaret = ordre
          ? await kallApi(token, "POST", `/ordre/${encodeURIComponent(ordre)}/sendt`, {
              kropp: { sporingsnummer: sporingsnummer ?? null },
              idempotens: idempotensnokkel("marker_sendt", hva),
            })
          : // Med koden i nøkkelen: pakker hun flere senere samme dag, er det en ny sending, ikke en gjentakelse.
            await kallApi(token, "POST", `/dropp/${encodeURIComponent(dropp!)}/sendt`, {
              idempotens: idempotensnokkel("marker_sendt", `${hva}:${bekreftelse}`),
            })
        if (!svaret.ok) {
          return feilsvar(svaret)
        }
        return ordre
          ? svar(`Bestilling nr. ${svaret.data.nummer} er sendt, og kunden får e-post.`)
          : svar(`${svaret.data.sendt} bestillinger er sendt, og kundene får e-post.`, { feilet: svaret.data.feilet })
      }
    )
  }

  // OMTALENE OG TILBAKEMELDINGENE. Navnet er bare fornavn og sted, aldri e-posten til kunden.
  if (har("vurderinger:les")) {
    server.registerTool(
      "list_vurderinger",
      {
        title: "List omtalene og tilbakemeldingene",
        description:
          "Omtalene (offentlige) og tilbakemeldingene (private) hun har fått, nyeste først, med snittet, antallet og fordelingen av stjerner. Hver har vurdering_id, slag, hva den gjelder, stjerner, fornavn og sted, teksten, bildene og svaret hun har gitt. Eksempel: «Hva skrev Hanne om dahliaene?»",
        inputSchema: side,
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ etter, limit }) => {
        const svaret = await kallApi(token, "GET", "/vurderinger", { query: { etter, limit } })
        return svaret.ok ? svar("Omtalene og tilbakemeldingene:", svaret.data) : feilsvar(svaret)
      }
    )
  }

  // Svaret går ut til kunden, på siden eller på e-post, så det har de samme to stegene: først teksten og hvor den
  // havner, så svaret bare når bonden har sagt ja til akkurat den teksten.
  if (har("vurderinger:svar")) {
    server.registerTool(
      "svar_pa_omtale",
      {
        title: "Svar på en omtale eller tilbakemelding",
        description:
          "Svarer kunden. offentlig: true (standard) står under omtalen på siden hennes, ett svar per omtale, og et nytt svar erstatter det gamle. offentlig: false går som e-post til kunden gjennom Blomsterkollektivet. To steg: kall den først uten bekreftelse, vis bonden teksten og hvor den havner, og kall den igjen med den samme teksten og koden bare når hun har sagt ja. Eksempel: «Svar Hanne at det nok var for lite sol» gir vurdering_id fra list_vurderinger og en kort, vennlig tekst.",
        inputSchema: z.object({
          vurdering_id: z.string().min(1).max(100).describe("vurdering_id fra list_vurderinger."),
          tekst: z.string().min(1).max(600).describe("Svaret, 1 til 600 tegn, med hennes stemme."),
          offentlig: z.boolean().default(true).describe("true: under omtalen på siden. false: e-post til kunden."),
          bekreftelse: z.string().max(100).optional().describe("Koden fra første kall. Bare med når bonden har sagt ja."),
        }),
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
      },
      async ({ vurdering_id, tekst, offentlig, bekreftelse }) => {
        const hva = `svar:${vurdering_id}:${offentlig}:${createHash("sha256").update(tekst).digest("hex")}`
        if (!bekreftelse) {
          return svar(
            `${offentlig ? "Svaret står under omtalen på siden hennes, og erstatter et svar hun har gitt før" : "Svaret går som e-post til kunden"}: «${tekst}». Vis henne teksten og spør om den er riktig. Kall svar_pa_omtale igjen med den samme teksten og bekreftelse «${bekreftelseskode(hva, tilkobling)}» bare når hun har sagt ja.`
          )
        }
        if (!gyldigKode(bekreftelse, hva, tilkobling)) {
          return {
            isError: true,
            content: [{ type: "text", text: "Koden er feil, gått ut eller hører til en annen tekst. Kall svar_pa_omtale uten bekreftelse først." }],
          }
        }
        const svaret = await kallApi(token, "POST", `/vurderinger/${encodeURIComponent(vurdering_id)}/svar`, {
          kropp: { tekst, offentlig },
          idempotens: idempotensnokkel("svar_pa_omtale", hva),
        })
        if (!svaret.ok) {
          return feilsvar(svaret)
        }
        return svar(offentlig ? "Svaret står under omtalen." : "Svaret er sendt til kunden på e-post.")
      }
    )
  }

  if (har("foresporsler:les")) {
    server.registerTool(
      "list_foresporsler",
      {
        title: "List forespørslene",
        description:
          "Forespørslene kunder har sendt henne, nyeste først: anledning, dato, sted, ønskene og teksten. Navnet, e-posten og telefonen til kunden er ikke med. Dem ser hun i admin. Eksempel: «Har jeg fått noen forespørsler om bryllup?»",
        inputSchema: side,
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ etter, limit }) => {
        const svaret = await kallApi(token, "GET", "/foresporsler", { query: { etter, limit } })
        return svaret.ok ? svar("Forespørslene:", svaret.data) : feilsvar(svaret)
      }
    )
  }
}
