import {
  authenticate,
  configureStoreSearch,
  defineMiddlewares,
  type MedusaRequest,
  type MedusaResponse,
  errorHandler,
  validateAndTransformBody,
} from "@medusajs/framework/http"
import { oversettFeil } from "../lib/tekster"
import { behandlingSkjema } from "../workflows/bonde/behandle-bonde"
import { medlemSkjema } from "../workflows/bonde/medlemmer"
import { soknadSkjema } from "../workflows/bonde/opprett-bonde"
import { profilInnSkjema } from "../workflows/bonde/oppdater-bonde"
import { slektrettingSkjema } from "../workflows/plantebibliotek/slekt"
import { forslagsrettingSkjema, sortbehandlingSkjema, sortforslagSkjema } from "../workflows/plantebibliotek/sortforslag"
import { antallSkjema } from "../workflows/brett/sett-antall-pa-brett"
import { planlagtBrettSkjema } from "../workflows/brett/planlagt-brett"
import { behandlingSkjema as droppbehandlingSkjema } from "../workflows/dropp/droppsoknad"
import { droppstatusSkjema } from "../workflows/dropp/sett-droppstatus"
import { droppendringSkjema, droppsoknadSkjema, lagreUtkastSkjema } from "../workflows/dropp/skjema"
// Medbønder og fordelingsnøkkel i et dropp
import { fordelingSkjema } from "../workflows/dropp/fordeling"
import { hentestedSkjema } from "../workflows/dropp/hentested"
import { bildeSkjema } from "../lib/bilder"
import { varselSkjema } from "../workflows/folging/skjema"
// Nivåene (bolk 3)
import { settAbonnementSkjema } from "../workflows/abonnement/abonnement"
import {
  delerSkjema,
  delInnSkjema,
  endreGardsbildeSkjema,
  endreHendelseSkjema,
  gardsbilderekkefolgeSkjema,
  kontaktmeldingSkjema,
  LAGRINGSDELER,
  nyHendelseSkjema,
  nyttGardsbildeSkjema,
  utkastSkjema,
} from "../workflows/bondeside/skjema"
import { onskeSkjema } from "../workflows/bondeside/onsker"
// Påmelding (bolk 4)
import { pameldingSkjema } from "../workflows/pamelding/skjema"
import { endringSkjema, etterAvmeldingSkjema, folgSkjema, proveSkjema } from "../workflows/folging/skjema"
// Innlogging med lenke på e-post, og kobling til kontoen som finnes (src/workflows/konto/innlogging.ts)
import { lenkeSkjema } from "../workflows/konto/innlogging"
import { avvisBevisFraForPassordbytte, barePassordleverandoren } from "../lib/innloggingsvakt"

// Kartet over bøndene
import { punktSkjema } from "../workflows/kart/skjema"
// Forespørsler (bolk 4)
import { foresporselSkjema, mottakerstatusSkjema, oppdragSkjema } from "../workflows/foresporsel/skjema"
// Rette arter, serier og sorter i plantebiblioteket, med oversettelser
import { artrettingSkjema } from "../workflows/plantebibliotek/art"
// Kassen (docs/kasse.md)
import { betalingSkjema, droppvarselSkjema, fullforSkjema, leveringSkjema, tilleggSkjema } from "../workflows/kasse/skjema"
import {
  bareEgenOrdre,
  stengtOrdreoverforing,
  stoppFullforingUtenomKassen,
  stoppKortbetalingUtenomKassen,
  stoppMetadataPaBrett,
} from "../lib/kasse"
import { sendtSkjema } from "../workflows/ordre/ordre"
import { refusjonSkjema } from "../workflows/ordre/refusjon"
import { oversettelseSkjema, stoppOversettelseTilGrunnspraket } from "../workflows/plantebibliotek/oversettelse"
import { serierettingSkjema } from "../workflows/plantebibliotek/serie"
import { sortrettingSkjema } from "../workflows/plantebibliotek/sort"
// API-et for bøndene (bolk 6, src/lib/bondeapi.ts)
import { bondeapiFeil, bondeapiInn, erBondeapi } from "../lib/bondeapi"
import { BONDEAPI, bondeapiKontroll } from "../lib/bondeapi-beskrivelse"
import { nyNokkelSkjema } from "../workflows/bondeapi/nokler"
// Koble til KI: OAuth 2.1 for MCP-tjenesten (bolk 6, src/lib/oauth.ts)
import { oauthCors, oauthMetadataRute } from "../lib/oauth"
import { samtykkeSkjema } from "../workflows/oauth/samtykke"
// Vurderinger (bolk 5, src/workflows/vurdering)
import { behandleSkjema, meldSkjema, svarSkjema, vurderingSkjema } from "../workflows/vurdering/skjema"
// Innboksen (src/workflows/samtale)
import {
  kvitteringSkjema,
  meldingSkjema,
  meldSkjema as meldSamtaleSkjema,
} from "../workflows/samtale/skjema"

const medusasFeilhandtering = errorHandler()

// The product index declares filterable `status` and `sales_channel_ids`, so
// the route narrows it to published products in the key's sales channels.
export default defineMiddlewares({
  // Feilmeldingene våre kommer på språket butikken ba om (x-medusa-locale). Se src/lib/tekster.
  errorHandler: (feil, req, res, next) => {
    // API-et for bøndene har sin egen form på feilene: { feil: { kode, melding } }.
    if (erBondeapi(req)) {
      return bondeapiFeil(feil, req, res)
    }
    medusasFeilhandtering(oversettFeil(feil, req.locale), req, res, next)
  },
  routes: [
    {
      method: ["POST"],
      matcher: "/store/search",
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
    // Uten denne sperren kan hvem som helst gjøre en kurv om til en ordre gjennom API-et med Medusas manuelle betaling
    // og binde opp plantene uten å betale. Kassen for dropp bruker ikke ruten (workflows/kasse), og nekter selv
    // manuell betaling uten BETALING_MANUELL=1 (lib/kasse.ts). Kortbetalingen går også bare gjennom kassen, så
    // sperren blir stående.
    {
      method: ["POST"],
      matcher: "/store/carts/:id/complete",
      middlewares: [
        (_req: MedusaRequest, res: MedusaResponse) => {
          res.status(403).json({ type: "not_allowed", message: "Bestilling er ikke åpnet ennå." })
        },
      ],
    },
    { method: ["POST"], matcher: "/store/brett/:id/varer", middlewares: [validateAndTransformBody(antallSkjema)] },
    { method: ["POST"], matcher: "/store/varsel", middlewares: [validateAndTransformBody(varselSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/dropp/:handle/brett",
      middlewares: [authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true })],
    },
    // Planlegg brettet: kontoen brukes når hun er logget inn, ellers e-posten og nøkkelen.
    {
      method: ["GET", "DELETE"],
      matcher: "/store/dropp/:handle/planlagt-brett",
      middlewares: [authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true })],
    },
    {
      method: ["POST"],
      matcher: "/store/dropp/:handle/planlagt-brett",
      middlewares: [
        authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true }),
        validateAndTransformBody(planlagtBrettSkjema),
      ],
    },
    // Bondens ruter krever en innlogget kunde. Om kontoen hører til en bonde, avgjør rutene selv.
    // Skråstreken er med, ellers treffer den også bondenes offentlige sider under /store/bonder.
    { matcher: "/store/bonde/*", middlewares: [authenticate("customer", ["session", "bearer"])] },
    { method: ["POST"], matcher: "/store/bonde/soknad", middlewares: [validateAndTransformBody(soknadSkjema)] },
    { method: ["POST"], matcher: "/store/bonde/meg", middlewares: [validateAndTransformBody(profilInnSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/bonde/droppsoknader",
      middlewares: [validateAndTransformBody(droppsoknadSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/bonde/droppsoknader/:id",
      middlewares: [validateAndTransformBody(lagreUtkastSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/bonde/dropp/:handle/status",
      middlewares: [validateAndTransformBody(droppstatusSkjema)],
    },
    // Endre et dropp som er lagt ut, og rette en søknad (DroppEtterpaa)
    {
      method: ["POST"],
      matcher: "/store/bonde/dropp/:handle",
      middlewares: [validateAndTransformBody(droppendringSkjema)],
    },
    // Medbønder og fordelingsnøkkel i et dropp (src/workflows/dropp/fordeling.ts)
    {
      method: ["POST"],
      matcher: "/store/bonde/dropp/:handle/fordeling",
      middlewares: [validateAndTransformBody(fordelingSkjema)],
    },
    // Hentestedet bonden har i droppet, «Hent selv» (src/workflows/dropp/hentested.ts)
    {
      method: ["POST"],
      matcher: "/store/bonde/dropp/:handle/hentested",
      middlewares: [validateAndTransformBody(hentestedSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/bonde/droppsoknader/:id/rett",
      middlewares: [validateAndTransformBody(droppsoknadSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/bonde/sortforslag/:id/rett",
      middlewares: [validateAndTransformBody(forslagsrettingSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/bonde/sortforslag",
      middlewares: [validateAndTransformBody(sortforslagSkjema)],
    },
    // Et bilde på 8 MB blir rundt 11 MB som base64. Vanlig grense for en forespørsel er mye lavere.
    {
      method: ["POST"],
      matcher: "/store/bonde/bilder",
      bodyParser: { sizeLimit: "12mb" },
      middlewares: [validateAndTransformBody(bildeSkjema)],
    },
    // BONDENS SIDE. Den offentlige siden kan leses av alle. Er bonden selv logget inn, kan hun se utkastet sitt.
    {
      method: ["GET"],
      matcher: "/store/bonder/:handle",
      middlewares: [authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true })],
    },
    // Kontaktskjemaet lager en samtale. Er kunden innlogget, hører samtalen til kontoen hennes.
    {
      method: ["POST"],
      matcher: "/store/bonder/:handle/kontakt",
      middlewares: [
        authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true }),
        validateAndTransformBody(kontaktmeldingSkjema),
      ],
    },
    // Påmelding (bolk 4). Alle kan melde seg på. Er hun logget inn, lagres kunden med påmeldingen.
    // /store/pamelding/:nokkel er åpen, og /store/bonde/pameldinger/* har innloggingen fra /store/bonde/*.
    {
      method: ["POST"],
      matcher: "/store/bonder/:handle/hendelser/:id/pamelding",
      middlewares: [
        authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true }),
        validateAndTransformBody(pameldingSkjema),
      ],
    },
    ...LAGRINGSDELER.map((del) => ({
      method: ["POST" as const],
      matcher: `/store/bonde/side/${del}`,
      middlewares: [validateAndTransformBody(delInnSkjema[del])],
    })),
    { method: ["POST"], matcher: "/store/bonde/side/deler", middlewares: [validateAndTransformBody(delerSkjema)] },
    { method: ["POST"], matcher: "/store/bonde/onsker", middlewares: [validateAndTransformBody(onskeSkjema)] },
    { method: ["POST"], matcher: "/store/bonde/side/utkast", middlewares: [validateAndTransformBody(utkastSkjema)] },
    { method: ["POST"], matcher: "/store/bonde/hendelser", middlewares: [validateAndTransformBody(nyHendelseSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/bonde/hendelser/:id",
      middlewares: [validateAndTransformBody(endreHendelseSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/bonde/gardsbilder",
      middlewares: [validateAndTransformBody(nyttGardsbildeSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/bonde/gardsbilder/rekkefolge",
      middlewares: [validateAndTransformBody(gardsbilderekkefolgeSkjema)],
    },
    // Alle andre adresser under gardsbilder er et bilde. «rekkefolge» har sitt eget skjema over.
    {
      method: ["POST"],
      matcher: /^\/store\/bonde\/gardsbilder\/(?!rekkefolge\/?$)[^/]+\/?$/,
      middlewares: [validateAndTransformBody(endreGardsbildeSkjema)],
    },
    // Alt under /admin krever en innlogget administrator fra før.
    { method: ["POST"], matcher: "/admin/bonder/:id", middlewares: [validateAndTransformBody(behandlingSkjema)] },
    { method: ["POST"], matcher: "/admin/bonder/:id/medlemmer", middlewares: [validateAndTransformBody(medlemSkjema)] },
    {
      method: ["POST"],
      matcher: "/admin/plantebibliotek/forslag/:id",
      middlewares: [validateAndTransformBody(sortbehandlingSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/plantebibliotek/slekter/:id",
      middlewares: [validateAndTransformBody(slektrettingSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/plantebibliotek/bilder",
      bodyParser: { sizeLimit: "12mb" },
      middlewares: [validateAndTransformBody(bildeSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/droppsoknader/:id",
      middlewares: [validateAndTransformBody(droppbehandlingSkjema)],
    },
    // Nivåene (bolk 3): administrator setter nivået til en bonde. /store/bonde/abonnement/* har ikke noe innhold å
    // kontrollere, og innloggingen gjelder fra /store/bonde/* over.
    {
      method: ["POST"],
      matcher: "/admin/bonder/:id/abonnement",
      middlewares: [validateAndTransformBody(settAbonnementSkjema)],
    },
    // Følge og varsler (bolk 3, src/workflows/folging). /store/varsel står over. Følg virker med og uten innlogging.
    // Innstillingene fra en e-post og avmeldingen krever ingen innlogging: lenken er nøkkelen.
    // /store/bonde/folgere har innloggingen fra /store/bonde/* over.
    {
      method: ["POST"],
      matcher: "/store/folg",
      middlewares: [
        authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true }),
        validateAndTransformBody(folgSkjema),
      ],
    },
    {
      method: ["POST"],
      matcher: "/store/varsler/innstillinger/:lenke",
      middlewares: [validateAndTransformBody(endringSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/varsler/av/:nokkel/valg",
      middlewares: [validateAndTransformBody(etterAvmeldingSkjema)],
    },
    { matcher: "/store/konto/varsler", middlewares: [authenticate("customer", ["session", "bearer"])] },
    { method: ["POST"], matcher: "/store/konto/varsler", middlewares: [validateAndTransformBody(endringSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/konto/varsler/bekreftelse",
      middlewares: [authenticate("customer", ["session", "bearer"])],
    },
    // Innlogging med lenke på e-post: «send meg en lenke» krever ingen innlogging. Koblingen krever beviset fra
    // innloggingen med Google eller lenke, også før identiteten hører til en kunde (allowUnregistered).
    { method: ["POST"], matcher: "/store/konto/lenke", middlewares: [validateAndTransformBody(lenkeSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/konto/koble",
      middlewares: [authenticate("customer", ["bearer"], { allowUnregistered: true })],
    },
    // Bevis laget før passordet ble byttet, gjelder ikke (src/lib/innloggingsvakt.ts). Bare emailpass har passord, så
    // nytt passord og registrering er stengt for de andre leverandørene.
    { matcher: "/store/*", middlewares: [avvisBevisFraForPassordbytte] },
    { method: ["POST"], matcher: "/auth/:actor_type/:auth_provider/reset-password", middlewares: [barePassordleverandoren] },
    { method: ["POST"], matcher: "/auth/:actor_type/:auth_provider/update", middlewares: [barePassordleverandoren] },
    { method: ["POST"], matcher: "/auth/:actor_type/:auth_provider/register", middlewares: [barePassordleverandoren] },
    // Resend melder om e-post som ikke kom fram. Signaturen gjelder den rå bodyen, så den tas vare på.
    { method: ["POST"], matcher: "/hooks/resend", bodyParser: { preserveRawBody: true } },
    { method: ["POST"], matcher: "/admin/utsendinger/prove", middlewares: [validateAndTransformBody(proveSkjema)] },
    // Kartet over bøndene: bonden drar nålen sin. Innloggingen gjelder fra /store/bonde/* over.
    { method: ["POST"], matcher: "/store/bonde/punkt", middlewares: [validateAndTransformBody(punktSkjema)] },
    // Forespørsler (bolk 4, src/workflows/foresporsel). Kunden sender uten innlogging. Innboksen og oppdragene er
    // bondens, og innloggingen gjelder fra /store/bonde/* over.
    { method: ["POST"], matcher: "/store/foresporsler", middlewares: [validateAndTransformBody(foresporselSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/bonde/foresporsler/:id",
      middlewares: [validateAndTransformBody(mottakerstatusSkjema)],
    },
    { method: ["POST"], matcher: "/store/bonde/oppdrag", middlewares: [validateAndTransformBody(oppdragSkjema)] },
    // Rette arter, serier og sorter i plantebiblioteket, og oversettelsene til svensk, dansk og engelsk
    // (src/workflows/plantebibliotek). Norsk er grunnspråket, så Medusas egen side for oversettelser får ikke
    // lagre en oversettelse til norsk.
    {
      method: ["POST"],
      matcher: "/admin/plantebibliotek/arter/:id",
      middlewares: [validateAndTransformBody(artrettingSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/plantebibliotek/serier/:id",
      middlewares: [validateAndTransformBody(serierettingSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/plantebibliotek/sorter/:id",
      middlewares: [validateAndTransformBody(sortrettingSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/plantebibliotek/oversettelser",
      middlewares: [validateAndTransformBody(oversettelseSkjema)],
    },
    { method: ["POST"], matcher: "/admin/translations/batch", middlewares: [stoppOversettelseTilGrunnspraket] },
    // Kassen (docs/kasse.md, src/workflows/kasse). Virker med og uten innlogging. Et brett som hører til en konto,
    // kan bare den kontoen kjøpe, og kvitteringen ser kontoen som bestilte, eller den som har nøkkelen.
    {
      matcher: "/store/brett/:id/kasse",
      middlewares: [authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true })],
    },
    { method: ["POST"], matcher: "/store/brett/:id/kasse", middlewares: [validateAndTransformBody(leveringSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/brett/:id/fullfor",
      middlewares: [
        authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true }),
        validateAndTransformBody(fullforSkjema),
      ],
    },
    // Tillegg til en bestilling kunden alt har i droppet, uten ny frakt (src/workflows/kasse/tillegg.ts). Kontoen som
    // eier bestillingen, eller den som har nøkkelen fra e-posten.
    {
      method: ["POST"],
      matcher: "/store/bestilling/:id/tillegg",
      middlewares: [
        authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true }),
        validateAndTransformBody(tilleggSkjema),
      ],
    },
    // Kunden slår e-posten om droppet av eller på, med kontoen eller nøkkelen (src/workflows/ordre/kjopervarsel.ts).
    {
      method: ["POST"],
      matcher: "/store/bestilling/:id/varsel",
      middlewares: [
        authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true }),
        validateAndTransformBody(droppvarselSkjema),
      ],
    },
    // Et brett blir en ordre bare gjennom kassen, som holder lagerlåsen for droppet (src/lib/kasse.ts).
    { method: ["POST"], matcher: "/store/carts/:id/complete", middlewares: [stoppFullforingUtenomKassen] },
    // Handlekurvens metadata følger med til ordren. På et brett skriver bare kassen dem (src/lib/kasse.ts).
    { method: ["POST"], matcher: "/store/carts/:id", middlewares: [stoppMetadataPaBrett] },
    // KORTBETALING (Stripe, src/workflows/betaling/start-betaling.ts). Startes bare gjennom kassen, der serveren
    // bestemmer konto, beløp og andel. Medusas ruter for betalingsøkter avviser kortbetalingen (src/lib/kasse.ts).
    {
      method: ["POST"],
      matcher: "/store/brett/:id/betaling",
      middlewares: [
        authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true }),
        validateAndTransformBody(betalingSkjema),
      ],
    },
    {
      method: ["POST"],
      matcher: "/store/payment-collections/:id/payment-sessions",
      middlewares: [stoppKortbetalingUtenomKassen],
    },
    {
      method: ["POST"],
      matcher: "/store/payment-collections/:id/payment-sessions/:session_id",
      middlewares: [stoppKortbetalingUtenomKassen],
    },
    // Hendelsene fra Stripe (src/api/hooks/stripe). Signaturen gjelder den rå bodyen, så den tas vare på.
    { method: ["POST"], matcher: "/hooks/stripe", bodyParser: { preserveRawBody: true } },
    // Medusas egne ordreruter: en ordre bare til kunden som eier den, og ingen overføring (src/lib/kasse.ts).
    {
      method: ["GET"],
      matcher: "/store/orders/:id",
      middlewares: [authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true }), bareEgenOrdre],
    },
    { matcher: "/store/orders/:id/transfer/*", middlewares: [stengtOrdreoverforing] },
    // Bestillingene i Bakrommet (src/workflows/ordre). Innloggingen gjelder fra /store/bonde/* over.
    { method: ["POST"], matcher: "/store/bonde/ordre/:id/sendt", middlewares: [validateAndTransformBody(sendtSkjema)] },
    { method: ["POST"], matcher: "/store/bonde/ordre/:id/refusjon", middlewares: [validateAndTransformBody(refusjonSkjema)] },
    // Kundens egne bestillinger på Min side.
    { matcher: "/store/konto/bestillinger", middlewares: [authenticate("customer", ["session", "bearer"])] },
    {
      method: ["GET"],
      matcher: "/store/bestilling/:id",
      middlewares: [authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true })],
    },
    // API-et for bøndene (bolk 6, docs/api-og-mcp.md). Ligger utenfor /store, så det trenger ingen publiserbar nøkkel.
    // bondeapiInn slår opp nøkkelen, krever Premium, teller kallene og tar Idempotency-Key. Innholdet kontrolleres
    // med de samme skjemaene som beskrivelsen (openapi.json) lages av. Nøklene lages i Bakrommet under
    // /store/bonde/api-nokler, og innloggingen gjelder fra /store/bonde/* over.
    { matcher: `${BONDEAPI}/*`, middlewares: [bondeapiInn] },
    ...bondeapiKontroll(),
    { method: ["POST"], matcher: "/store/bonde/api-nokler", middlewares: [validateAndTransformBody(nyNokkelSkjema)] },
    // Koble til KI (bolk 6, src/lib/oauth.ts). Backend er autorisasjonsserveren for MCP-tjenesten (apps/mcp). /oauth og
    // metadataene ligger utenfor /store og har CORS for alle, uten informasjonskapsler. Metadataene har ingen
    // rutefil, for .well-known blir ikke med når backend bygges. Bonden svarer på /store/bonde/koble-til, med
    // innloggingen fra /store/bonde/* over.
    { matcher: "/oauth/*", middlewares: [oauthCors] },
    { matcher: "/.well-known/oauth-authorization-server", middlewares: [oauthCors, oauthMetadataRute] },
    { method: ["POST"], matcher: "/store/bonde/koble-til", middlewares: [validateAndTransformBody(samtykkeSkjema)] },
    // Vurderinger (bolk 5, src/workflows/vurdering). /store/vurdering/:lenke er åpen: lenken er signert og gjelder ett
    // kjøp. Innboksen har innloggingen fra /store/bonde/* over, og /admin krever administrator fra før.
    { method: ["POST"], matcher: "/store/vurdering/:lenke", middlewares: [validateAndTransformBody(vurderingSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/vurdering/:lenke/bilder",
      bodyParser: { sizeLimit: "12mb" },
      middlewares: [validateAndTransformBody(bildeSkjema)],
    },
    { method: ["POST"], matcher: "/store/bonde/vurderinger/:id/svar", middlewares: [validateAndTransformBody(svarSkjema)] },
    { method: ["POST"], matcher: "/store/bonde/vurderinger/:id/meld", middlewares: [validateAndTransformBody(meldSkjema)] },
    { method: ["POST"], matcher: "/admin/vurderinger/:id", middlewares: [validateAndTransformBody(behandleSkjema)] },
    // Innboksen (src/workflows/samtale). Bondens ruter har innloggingen fra /store/bonde/* over. Lenken
    // /store/samtaler/:nokkel er åpen: nøkkelen er beviset. Min side krever innlogget kunde. Kvitteringen virker med
    // og uten innlogging, som GET /store/bestilling/:id. /admin krever administrator fra før.
    {
      method: ["POST"],
      matcher: "/store/bonde/samtaler/:id/meldinger",
      middlewares: [validateAndTransformBody(meldingSkjema)],
    },
    { method: ["POST"], matcher: "/store/bonde/samtaler/:id/meld", middlewares: [validateAndTransformBody(meldSamtaleSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/samtaler/:nokkel/meldinger",
      middlewares: [validateAndTransformBody(meldingSkjema)],
    },
    { method: ["POST"], matcher: "/store/samtaler/:nokkel/meld", middlewares: [validateAndTransformBody(meldSamtaleSkjema)] },
    { matcher: "/store/kunde/*", middlewares: [authenticate("customer", ["session", "bearer"])] },
    {
      method: ["POST"],
      matcher: "/store/kunde/samtaler/:id/meldinger",
      middlewares: [validateAndTransformBody(meldingSkjema)],
    },
    { method: ["POST"], matcher: "/store/kunde/samtaler/:id/meld", middlewares: [validateAndTransformBody(meldSamtaleSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/bestilling/:id/samtale",
      middlewares: [
        authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true }),
        validateAndTransformBody(kvitteringSkjema),
      ],
    },
  ],
})
