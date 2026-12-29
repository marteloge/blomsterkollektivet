import { validateAndTransformBody } from "@medusajs/framework/http"
import { z } from "@medusajs/framework/zod"
import type { Tilgang } from "../modules/bondeapi/models/felles"
import { delerSkjema, delInnSkjema, endreHendelseSkjema, nyHendelseSkjema } from "../workflows/bondeside/skjema"
import { droppsoknadSkjema } from "../workflows/dropp/skjema"
// Vurderingene (bolk 5)
import { svarSkjema } from "../workflows/vurdering/skjema"
import { sendtSkjema } from "../workflows/ordre/ordre"
import { KALL_I_MINUTTET, tilgangsvakt } from "./bondeapi"

// BESKRIVELSEN av API-et (GET /bondeapi/v1/openapi.json) og kontrollen av innholdet i hvert kall
// (src/api/middlewares.ts) lages av de samme skjemaene her, så beskrivelsen alltid stemmer med det som kontrolleres.
// Skjemaene er de samme som Bakrommet bruker.

export const BONDEAPI = "/bondeapi/v1"

// Delene på siden som kan lagres hver for seg. «rekkefolge» er rekkefølgen og hva som er skjult («deler» i
// arbeidsflyten), de andre er innholdet i én del.
export const SIDEDELER = { ...delInnSkjema, rekkefolge: z.object({ verdi: delerSkjema }) }
export type Sidedel = keyof typeof SIDEDELER
export const SIDEDELNAVN = Object.keys(SIDEDELER) as Sidedel[]

type Metode = "get" | "post" | "patch"
type Rute = {
  metode: Metode
  sti: string
  tilgang: Tilgang | null
  sammendrag: string
  beskrivelse: string
  kropp?: z.ZodType
  // Svaret er en liste i sider: ?etter= og ?limit=, og «neste» i svaret.
  liste?: boolean
  svar: string
}

const RUTER: Rute[] = [
  {
    metode: "get",
    sti: "/side",
    tilgang: "side:les",
    sammendrag: "Hent siden",
    beskrivelse:
      "Delene på siden slik de er lagret (side), utkastet hun holder på med i Bakrommet (utkast, eller null) og gårdsbildene.",
    svar: "{ side, utkast, gardsbilder }",
  },
  {
    metode: "patch",
    sti: "/side/deler/{del}",
    tilgang: "side:skriv",
    sammendrag: "Endre en del av siden",
    beskrivelse:
      "Lagrer hele innholdet i én del, for eksempel «om» (Om gården) eller «besok» (åpningstidene), og tar den ut av utkastet. «rekkefolge» er rekkefølgen og hva som er skjult. Egne farger og Pro-delene krever Pro, som i Bakrommet.",
    kropp: z.object({ verdi: z.union(SIDEDELNAVN.map((del) => SIDEDELER[del].shape.verdi)) }),
    svar: "{ side, utkast, gardsbilder } etter endringen",
  },
  {
    metode: "get",
    sti: "/hendelser",
    tilgang: "hendelser:les",
    sammendrag: "List hendelsene",
    beskrivelse:
      "Kurs og andre hendelser, også de som er passert, eldste dato først. pameldte er hvor mange plasser som er tatt per dato, aldri hvem. venter_bekreftelse: e-posten til følgerne venter på at bonden bekrefter.",
    liste: true,
    svar: "{ hendelser, neste }",
  },
  {
    metode: "post",
    sti: "/hendelser",
    tilgang: "hendelser:skriv",
    sammendrag: "Legg inn en hendelse",
    beskrivelse:
      "Hendelsen står på siden med en gang. E-posten til følgerne sendes først når bonden bekrefter, i Bakrommet eller med POST /hendelser/{id}/bekreft. Bruk Idempotency-Key, så et kall som gjentas, ikke lager to.",
    kropp: nyHendelseSkjema,
    svar: "201 { hendelse }",
  },
  {
    metode: "patch",
    sti: "/hendelser/{id}",
    tilgang: "hendelser:skriv",
    sammendrag: "Endre en hendelse",
    beskrivelse:
      "Felt som ikke er med, blir stående. Flyttes en hendelse med påmeldinger, får de påmeldte e-post om ny tid, som i Bakrommet.",
    kropp: endreHendelseSkjema,
    svar: "{ hendelse }",
  },
  {
    metode: "post",
    sti: "/hendelser/{id}/bekreft",
    tilgang: "hendelser:skriv",
    sammendrag: "Bekreft e-posten til følgerne",
    beskrivelse:
      "Steget der bonden sier ja til at følgerne får e-post om en hendelse som ble lagt inn med en nøkkel. epost_sendt er false når hendelsen er passert.",
    svar: "{ epost_sendt }",
  },
  {
    metode: "get",
    sti: "/dropp",
    tilgang: "dropp:les",
    sammendrag: "List droppene",
    beskrivelse:
      "Droppene til bonden, nyeste først, med status, når de åpner, bestillingsfristen (frist_at), når de lukker for pakking (stenger_at, tomt betyr på fristen), fasen (ordinaer før fristen, sluttsalg mellom fristen og stenger_at) og når de sendes.",
    liste: true,
    svar: "{ dropp, neste }",
  },
  {
    metode: "get",
    sti: "/dropp/soknader",
    tilgang: "dropp:les",
    sammendrag: "List søknadene om dropp",
    beskrivelse: "Søknadene og utkastene, nyeste først, med status.",
    liste: true,
    svar: "{ soknader, neste }",
  },
  {
    metode: "post",
    sti: "/dropp/soknad",
    tilgang: "dropp:soknad",
    sammendrag: "Søk om et dropp",
    beskrivelse:
      "En søknad til Blomsterkollektivet, som i Bakrommet. Administrator godkjenner den før droppet kan settes opp. Ingen priser eller penger endres. Bruk Idempotency-Key.",
    kropp: droppsoknadSkjema,
    svar: "201 { soknad }",
  },
  {
    metode: "get",
    sti: "/foresporsler",
    tilgang: "foresporsler:les",
    sammendrag: "List forespørslene",
    beskrivelse:
      "Forespørslene bonden har fått, nyeste først: anledning, dato, sted, ønskene og teksten. Navnet, e-posten og telefonen til kunden er ikke med. Dem ser hun i Bakrommet.",
    liste: true,
    svar: "{ foresporsler, neste }",
  },
  // Bestillingene (src/workflows/ordre). Navn, adresse og telefon, aldri kundens e-post. Bare de siste 13 månedene.
  {
    metode: "get",
    sti: "/dropp/{id}/ordre",
    tilgang: "ordre:les",
    sammendrag: "List bestillingene i et dropp",
    beskrivelse:
      "Bestillingene i droppet ({id} er adressen til droppet), nyeste først: nummer, dato, status (betalt, pakket, sendt, refundert), sortene og antallet, sum, navn, leveringsadresse, telefon, kundens melding og sporingsnummer. betalinger har kortbetalingene i kroner: trukket, refundert og andelen til Blomsterkollektivet. En bestilling som er betalt helt tilbake, har status refundert. Kundens e-post er ikke med. ?format=csv gir hele listen som CSV med semikolon. Hver lesing logges.",
    liste: true,
    svar: "{ dropp, ordre, neste }",
  },
  {
    metode: "get",
    sti: "/dropp/{id}/pakkeliste",
    tilgang: "ordre:les",
    sammendrag: "Plukkliste og pakkeliste",
    beskrivelse:
      "plukkliste: hver sort med antall plugger totalt og igjen å pakke, med pakkenes innhold regnet med. pakkeliste: hver bestilling som ikke er refundert, med adressen og det som skal i pakken, sortert på postnummer. ?format=csv gir begge i én fil. Hver lesing logges.",
    svar: "{ dropp, plukkliste, pakkeliste }",
  },
  {
    metode: "get",
    sti: "/ordre/{id}",
    tilgang: "ordre:les",
    sammendrag: "Hent én bestilling",
    beskrivelse: "Én bestilling i et av droppene dine, med det samme som i listen. Lesingen logges.",
    svar: "{ dropp, ordre }",
  },
  {
    metode: "post",
    sti: "/ordre/{id}/pakket",
    tilgang: "ordre:oppdater",
    sammendrag: "Merk som pakket",
    beskrivelse: "Status «pakket» for en betalt bestilling. Kunden får ingen e-post. Bruk Idempotency-Key.",
    svar: "{ nummer, status }",
  },
  {
    metode: "post",
    sti: "/ordre/{id}/sendt",
    tilgang: "ordre:oppdater",
    sammendrag: "Merk som sendt",
    beskrivelse:
      "Status «sendt», med sporingsnummeret fra fraktselskapet. En betalt bestilling pakkes først. Kunden får e-posten «Pakken er sendt» med sporingen. En bestilling kunden henter selv, blir klar til henting: sporingsnummeret tas bort, og kunden får e-posten «Pluggene dine kan hentes». Bonden på hentestedet kan også gjøre det for det som hentes hos henne. Spør bonden før du gjør det. Bruk Idempotency-Key.",
    kropp: sendtSkjema,
    svar: "{ nummer, status }",
  },
  {
    metode: "post",
    sti: "/dropp/{id}/sendt",
    tilgang: "ordre:oppdater",
    sammendrag: "Send alle pakkede",
    beskrivelse:
      "Alle bestillingene i droppet som er pakket og skal sendes, merkes som sendt, uten sporingsnummer. Bestillinger kunden henter selv, er ikke med. Hver kunde får e-post, så spør bonden først og si hvor mange det gjelder (antallet med status pakket som ikke hentes). Svarer med hvor mange som ble sendt, og numrene som feilet. Bruk Idempotency-Key.",
    svar: "{ sendt, feilet }",
  },
  // Vurderingene (bolk 5, src/workflows/vurdering)
  {
    metode: "get",
    sti: "/vurderinger",
    tilgang: "vurderinger:les",
    sammendrag: "List vurderingene",
    beskrivelse:
      "Omtalene på siden og tilbakemeldingene bare til bonden, nyeste først, med snittet og fordelingen. En vurdering med «Begge» er to rader (slag «omtale» og «privat») med samme vurdering_id. Navnet er fornavn og sted. E-posten til kunden er aldri med.",
    liste: true,
    svar: "{ snitt, antall, fordeling, vurderinger, neste }",
  },
  {
    metode: "post",
    sti: "/vurderinger/{id}/svar",
    tilgang: "vurderinger:svar",
    sammendrag: "Svar på en vurdering",
    beskrivelse:
      "{id} er vurdering_id. offentlig true (standard): svaret står under omtalen på siden, ett per omtale, og et nytt svar endrer det. Kunden får e-post første gang. offentlig false: svaret går på e-post til kunden gjennom oss, som i Bakrommet. Omtaler kan ikke skjules eller slettes.",
    kropp: svarSkjema,
    svar: "{ vurderinger } for denne vurderingen",
  },
  {
    metode: "get",
    sti: "/logg",
    tilgang: null,
    sammendrag: "Endringsloggen",
    beskrivelse:
      "Endringene gjort med nøklene, og nøklene som er laget og trukket tilbake, nyeste først. Bare for det nøkkelen kan lese.",
    liste: true,
    svar: "{ logg, neste }",
  },
]

// Tilgangen og kontrollen av innholdet, til src/api/middlewares.ts. «:id» i stedet for «{id}», og én rute per del av siden.
export const bondeapiKontroll = () => [
  ...SIDEDELNAVN.map((del) => ({
    method: ["PATCH" as const],
    matcher: `${BONDEAPI}/side/deler/${del}`,
    middlewares: [tilgangsvakt("side:skriv"), validateAndTransformBody(SIDEDELER[del])],
  })),
  ...RUTER.filter((rute) => rute.kropp && rute.sti !== "/side/deler/{del}").map((rute) => ({
    method: [rute.metode.toUpperCase() as "POST" | "PATCH"],
    matcher: `${BONDEAPI}${rute.sti.replace(/\{(\w+)\}/g, ":$1")}`,
    middlewares: [...(rute.tilgang ? [tilgangsvakt(rute.tilgang)] : []), validateAndTransformBody(rute.kropp!)],
  })),
]

const jsonSkjema = (skjema: z.ZodType) => {
  const { $schema: _versjon, ...resten } = z.toJSONSchema(skjema, { io: "input", unrepresentable: "any" })
  return resten
}

const feilsvar = (beskrivelse: string) => ({
  description: beskrivelse,
  content: { "application/json": { schema: { $ref: "#/components/schemas/Feil" } } },
})

export function lagOpenapi() {
  const paths: Record<string, Record<string, unknown>> = {}
  for (const rute of RUTER) {
    const parametere = [
      ...[...rute.sti.matchAll(/\{(\w+)\}/g)].map(([, navn]) => ({
        name: navn,
        in: "path",
        required: true,
        schema: navn === "del" ? { type: "string", enum: SIDEDELNAVN } : { type: "string" },
      })),
      ...(rute.liste
        ? [
            { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 25 } },
            { name: "etter", in: "query", description: "Verdien fra «neste» i svaret før.", schema: { type: "string" } },
          ]
        : []),
      ...(rute.metode === "post"
        ? [{ name: "Idempotency-Key", in: "header", schema: { type: "string", minLength: 1, maxLength: 255 } }]
        : []),
    ]
    paths[rute.sti] = {
      ...paths[rute.sti],
      [rute.metode]: {
        summary: rute.sammendrag,
        description: rute.tilgang ? `${rute.beskrivelse}\n\nTilgang: ${rute.tilgang}` : rute.beskrivelse,
        ...(rute.tilgang ? { "x-tilgang": rute.tilgang } : {}),
        parameters: parametere,
        ...(rute.kropp
          ? { requestBody: { required: true, content: { "application/json": { schema: jsonSkjema(rute.kropp) } } } }
          : {}),
        responses: {
          [rute.svar.startsWith("201") ? "201" : "200"]: {
            description: rute.svar,
            content: { "application/json": { schema: { type: "object" } } },
          },
          400: feilsvar("Innholdet eller parameterne er ugyldige"),
          401: feilsvar("Nøkkelen mangler, er ugyldig eller trukket tilbake"),
          403: feilsvar("Gården har ikke Premium (krever_premium), eller nøkkelen mangler tilgangen (mangler_tilgang)"),
          429: feilsvar(`Mer enn ${KALL_I_MINUTTET} kall i minuttet. Retry-After sier hvor mange sekunder`),
        },
      },
    }
  }
  return {
    openapi: "3.1.0",
    info: {
      title: "Blomsterkollektivet: API for bøndene",
      version: "1",
      description:
        "For bønder på Premium. Lag en nøkkel i Bakrommet (/admin/api) og send den som «Authorization: Bearer bk_live_…». Hver nøkkel har sine tilganger. Hver endring logges med nøkkelen. Feil har formen { feil: { kode, melding } }. Lister kommer i sider: ?limit= og ?etter= med «neste» fra svaret før.",
    },
    servers: [{ url: BONDEAPI }],
    security: [{ nokkel: [] }],
    components: {
      securitySchemes: { nokkel: { type: "http", scheme: "bearer", bearerFormat: "bk_live_…" } },
      schemas: {
        Feil: {
          type: "object",
          required: ["feil"],
          properties: {
            feil: {
              type: "object",
              required: ["kode", "melding"],
              properties: { kode: { type: "string" }, melding: { type: "string" } },
            },
          },
        },
      },
    },
    paths,
  }
}
