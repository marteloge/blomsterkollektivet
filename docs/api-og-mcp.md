# API og MCP for bøndene

Forslag 2026-12-20. Premium-bonden skal kunne koble sin egen KI (Claude eller ChatGPT) til kontoen sin, og sine egne systemer til et API. Trinn 1 til 4 under «Rekkefølgen» er bygget 2026-12-21: API-et på `/bondeapi/v1` (side, hendelser, dropp, ordre, vurderinger, forespørsler og logg), nøklene på `/admin/api`, og loggen over hver endring og lesing under API-nøkler. Ikke bygget: webhooks, og en Angre i loggen for det API-et og KI-en har endret. MCP-tjenesten og «Koble til KI» er bygget, se [MCP og «Koble til KI»](#mcp-og-koble-til-ki-bygget-bolk-6-trinn-3-og-4). Se også [teknisk-plan.md](teknisk-plan.md), fase 9.

## Hva hun skal kunne

Eksempler på det hun sier eller gjør:

- «Legg inn et såkurs 13. mars kl. 11–14, 350 kroner, åtte plasser.»
- «Bytt teksten om gården til denne.»
- «Hvor mange plugger av Scoop er bestilt, og hvem skal ha hva?» Det gir pakkelisten.
- «Svar Hanne at det nok var for lite sol.»
- «Lag et utkast til et dropp med de samme sortene som i fjor.»
- Regnearket hennes henter bestillingene hver morgen.

## Prinsipper

1. **Det samme som i admin, ingenting mer.** API og MCP kaller de samme workflowene som admin. Det finnes ingen egen forretningslogikk, så reglene gjelder likt overalt: godkjenning av dropp, at omtaler ikke kan skjules, og at Pro-funksjoner krever Pro.
2. **Ingenting som flytter penger.** Ingen refusjon, ingen endring av priser på et åpent dropp, og ingen sletting.
3. **Det som går ut til kundene, lages som utkast.** Et dropp er en søknad til oss som før. En hendelse kan legges ut, men e-posten til følgerne venter til hun bekrefter i admin, eller i MCP med et eget steg.
4. **Hver endring logges** med hvilken nøkkel eller tilkobling som gjorde den. I admin står «Endret av KI-assistenten» med Angre der det går an.
5. **Bare Premium.** Går hun ned et nivå, slutter nøklene og tilkoblingene å virke med en gang.

## API

- **Adresse:** `https://api.blomsterkollektivet.no/bondeapi/v1/...`, som egne ruter i Medusa (`src/api/bondeapi/v1`).
- **Personlige nøkler.** Bonden lager en nøkkel i admin («Premium», «API-nøkler»). Den vises én gang. Vi lagrer bare en hash, prefikset (`bk_live_ab12…`), tilgangene, når den sist ble brukt, og hvem som lagde den. Hun kan trekke den tilbake.
  - Medusas egne hemmelige nøkler er for administratorer (`user`). De passer ikke for bøndene, som logger inn som kunder. Derfor en egen modell `api_nokkel` og en egen middleware som slår opp nøkkelen og setter bonden ([Medusa: API-nøkler](https://docs.medusajs.com/resources/commerce-modules/api-key/concepts), [beskyttede ruter](https://docs.medusajs.com/learn/fundamentals/api-routes/protected-routes)).
- **Tilganger** per nøkkel:

| Tilgang | Hva |
|---|---|
| `side:les`, `side:skriv` | Delene på siden, tekst, bilder og åpningstider |
| `hendelser:les`, `hendelser:skriv` | Kurs og hendelser, og påmeldingene |
| `dropp:les`, `dropp:soknad` | Droppene, og å lage et utkast til en droppsøknad |
| `ordre:les` | Bestillingene og pakkelisten, med navn, adresse og telefon for sending |
| `ordre:oppdater` | Merke en bestilling som pakket eller sendt, med sporingsnummer |
| `vurderinger:les`, `vurderinger:svar` | Omtaler og tilbakemeldinger, og å svare |
| `foresporsler:les` | Forespørslene hun har fått |

- **Grenser:** 60 forespørsler i minuttet per nøkkel. Svaret er `429` med `Retry-After`. Bygget med en teller i minnet (`apps/backend/src/lib/grense.ts`), som holder med én server. Med flere må den ligge i Redis.
- **Gjentatte kall:** `Idempotency-Key` på alt som lager noe, så et dobbelt trykk ikke lager to kurs.
- **Format:** JSON, sider med `?etter=` og `limit`, og feil som `{ feil: { kode, melding } }`. Beskrivelsen ligger som OpenAPI på `/bondeapi/v1/openapi.json`.
- **Webhooks** kommer senere: `ordre.ny`, `vurdering.ny` og `foresporsel.ny`, signert med en hemmelighet per bonde.

## MCP

MCP er måten Claude og ChatGPT kobler seg til et eksternt system på.

- **En egen liten tjeneste,** `mcp.blomsterkollektivet.no`, i Node med `@modelcontextprotocol/sdk` og Streamable HTTP. Den kaller API-et over, så tilgangene og loggen er de samme ([MCP: transport](https://ts.sdk.modelcontextprotocol.io/v2/serving/http)).
- **Innlogging med OAuth 2.1.** MCP-tjenesten tar imot tokens, men lager dem ikke. Backend er autorisasjonsserveren:
  - En side i admin, «Koble til KI», der bonden logger inn og godkjenner tilgangene (PKCE).
  - `/.well-known/oauth-protected-resource` på MCP-tjenesten (RFC 9728), som peker til backend.
  - Klientregistrering med Client ID Metadata Documents eller dynamisk registrering. Begge er i spesifikasjonen, og Claude og ChatGPT bruker dem.
  - Kilder: [MCP: autorisasjon](https://modelcontextprotocol.io/specification/latest/basic/authorization), [Claude: egne connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), [OpenAI: egen MCP-server](https://developers.openai.com/api/docs/guides/custom-mcp-server).
- **Verktøyene** (første utgave):

| Verktøy | Gjør |
|---|---|
| `hent_siden` | Delene og innholdet på siden hennes |
| `endre_del` | Endre tekst i en del, for eksempel «Om gården» eller åpningstidene |
| `list_hendelser`, `legg_inn_hendelse`, `endre_hendelse` | Kurs og hendelser. E-posten til følgerne venter på bekreftelse |
| `list_dropp`, `lag_droppsoknad` | Droppene, og et utkast til et nytt dropp |
| `list_ordre`, `pakkeliste` | Bestillingene i et dropp, og hvem som skal ha hva |
| `marker_pakket`, `marker_sendt` | Med bekreftelse, fordi kunden får en e-post når den er sendt |
| `list_vurderinger`, `svar_pa_omtale` | Omtalene og tilbakemeldingene, og å svare |
| `list_foresporsler` | Forespørslene hun har fått |

- **Beskrivelsene** av verktøyene skrives på norsk, med eksempler, så KI-en velger riktig.
- **Personopplysninger:** bare `list_ordre` og `pakkeliste` gir navn, adresse og telefon, og bare med `ordre:les`. Ingen verktøy gir e-postene til følgerne.

## MCP og «Koble til KI»: bygget (bolk 6, trinn 3 og 4)

Bygget 2026-12-21. Prøvd ende til ende lokalt (se «Slik er det prøvd» under).

**MCP-tjenesten** er en egen app, `apps/mcp` (Node, `@modelcontextprotocol/server` 2.6 med Streamable HTTP, port 9200 lokalt, `pnpm dev`). Adressen er `MCP_URL`, i drift `https://mcp.blomsterkollektivet.no/mcp`.

- Den har ingen logikk selv. Hvert verktøy er ett eller to kall til `/bondeapi/v1` med tokenet til bonden, så tilgangene, Premium-sjekken, grensen på 60 kall i minuttet og endringsloggen er de samme som for en nøkkel. Endringene står i loggen med kilde `mcp` og navnet på KI-tjenesten.
- Skjemaene for det verktøyene tar imot, hentes fra `openapi.json`, med norske beskrivelser og eksempler lagt på (`apps/mcp/src/verktoy.ts`).
- En ny `McpServer` per forespørsel, med bare verktøyene tokenet har tilgang til. Ingen tilstand.
- `/.well-known/oauth-protected-resource/mcp` (RFC 9728) peker til backend. Uten gyldig token svarer `/mcp` 401 med `resource_metadata`.
- Tokenet sjekkes hos backend (`/oauth/introspect`) på hver forespørsel. En tilkobling som trekkes tilbake, eller en bonde som går ned fra Premium, mister tilgangen med en gang.

**Verktøyene nå:** `hent_siden`, `endre_del`, `list_hendelser`, `legg_inn_hendelse`, `endre_hendelse`, `varsle_folgerne`, `list_dropp` (dropp og søknader), `lag_droppsoknad`, `list_foresporsler`, `list_ordre`, `pakkeliste`, `marker_pakket`, `marker_sendt`, `list_vurderinger` og `svar_pa_omtale`.

- `legg_inn_hendelse` legger hendelsen på siden, men e-posten til følgerne venter. `varsle_folgerne` er to steg: første kall sier hva som skjer og gir en kode, andre kall med koden sender. Koden er knyttet til hendelsen og tilkoblingen og gjelder i en halvtime, så KI-en må ha lest konsekvensen før den kan sende.
- Det som lager noe, sender en Idempotency-Key laget av innholdet, så det samme kurset ikke blir lagt inn to ganger når KI-en prøver igjen.
- `marker_sendt` tar én bestilling (med sporingsnummer) eller alle pakkede i et dropp, med de samme to stegene: første kall sier hvem eller hvor mange kunder som får e-posten «Pakken er sendt», andre kall med koden sender. `marker_pakket` gir ingen e-post og har ett steg.
- `svar_pa_omtale` går ut til kunden, under omtalen på siden (`offentlig`, standard) eller på e-post. Den har de samme to stegene: første kall viser teksten og hvor den havner, og koden gjelder bare akkurat den teksten.

**Autorisasjonsserveren** er backend (OAuth 2.1, modulen `oauth`, `src/lib/oauth.ts`, `src/workflows/oauth`):

| Adresse | Gjør |
|---|---|
| `/.well-known/oauth-authorization-server` | Metadata (RFC 8414): S256, `iss` i svaret (RFC 9207), CIMD og registrering |
| `/oauth/authorize` | Kontrollerer klienten, adressen, PKCE S256 og `resource`, og sender bonden til `/admin/koble-til` i butikken |
| `/oauth/token` | Koden med `code_verifier`, og fornying. Fornyingstokenet byttes hver gang |
| `/oauth/register` | Dynamisk registrering (RFC 7591). Bare https eller localhost. 20 i timen per avsender |
| `/oauth/revoke` | Klienten trekker tilbake (RFC 7009) |
| `/oauth/introspect` | Bare for MCP-tjenesten (RFC 7662) |

- **Klientene** kommer med et Client ID Metadata Document (client_id er en https-adresse, slik Claude og ChatGPT gjør nå), eller med dynamisk registrering (som MCP har gjort foreldet, men som mange klienter fortsatt bruker). Dokumentet hentes stramt: bare https og vertsnavn, bare offentlige IP-adresser (sjekket på det DNS svarer), ingen videresending, fem sekunder og 5 KB. Det hentes på nytt etter `max-age`, mellom ett minutt og et døgn.
- **Tokenene** er tilfeldige (32 byte), og bare SHA-256 av dem lagres. Koden gjelder i ti minutter og én gang, tilgangstokenet i en time, fornyingstokenet i 30 dager. Brukes en kode eller et fornyingstoken igjen, trekkes alle tokenene fra den godkjenningen tilbake. Utgåtte rader ryddes hver natt (`src/jobs/rydd-oauth.ts`), og registrerte klienter som aldri ble koblet til noe, etter 30 dager.
- **Tokenet er for MCP-tjenesten, ikke API-et.** `/bondeapi` godtar det bare når kallet kommer fra MCP-tjenesten, med hemmeligheten `MCP_TJENESTE_NOKKEL` i `x-bk-mcp-tjeneste`. Et token på avveie kan altså ikke brukes som en API-nøkkel. Uten hemmeligheten i miljøet virker ingen tilkobling.
- **Tilgangene** er de samme som for nøklene, brukt som scope. Bonden kan krysse av for færre enn KI-en ber om. `ordre:les` (navn, adresse og telefon) står for seg med advarselen fra «Personvern», og er ikke krysset av på forhånd. `ordre:oppdater` står blant de vanlige, for den gir ingen personopplysninger, og e-posten til kunden krever bekreftelse i to steg.

**I butikken:**

- `/admin/koble-til`: bonden logger inn som vanlig og ser navnet KI-tjenesten oppgir, hvem som står bak dokumentet, og verten svaret sendes til (med en advarsel når det er et program på maskinen hennes). Hun velger tilgangene og godkjenner eller avviser. Uten Premium kan hun bare avvise.
- `/admin/ki`: adressen å lime inn, hvordan hun kobler til Claude og ChatGPT, og tilkoblingene med tilganger, når de sist ble brukt, og «Koble fra». Lenket fra `/admin/api`. Loggen er den samme som for nøklene.
- Godkjenning og frakobling står i endringsloggen (`koble_til`, `trekk_tilbake`).

### Slik kobler hun til

**Claude** (claude.ai, Desktop og mobil): Innstillinger → Connectors → Legg til egen connector. Navn «Blomsterkollektivet», adresse `https://mcp.blomsterkollektivet.no/mcp`. Claude bruker sitt eget klientdokument (eller dynamisk registrering) og svaradressen `https://claude.ai/api/mcp/auth_callback`. Ingen client ID trengs. Så kommer hun til `/admin/koble-til`. ([Claude: egne connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp))

**ChatGPT** (på nett): Innstillinger → Apper → Avanserte innstillinger → utviklermodus på. Opprett app, adressen over, autentisering OAuth. ChatGPT bruker `https://chatgpt.com/oauth/client.json` som client_id og svaradressen `https://chatgpt.com/connector_platform_oauth_redirect`, fordi vi gir `iss` i svaret. Dokumentet deres lister `none` og `private_key_jwt`, og vi godtar `none` (PKCE). ([OpenAI: autentisering](https://developers.openai.com/plugins/build/auth), [utviklermodus](https://platform.openai.com/docs/developer-mode))

Begge krever https og en offentlig adresse. Lokalt prøves det med MCP Inspector eller et skript.

### Drift

- `apps/backend/.env`: `BACKEND_URL` (utstederen, adressen klientene ser backend på), `MCP_URL` og `MCP_TJENESTE_NOKKEL`.
- `apps/mcp/.env`: `PORT`, `BACKEND_URL`, `MCP_URL` og den samme `MCP_TJENESTE_NOKKEL`. Se `.env.template` i begge.
- Grensene for `/oauth/authorize` og `/oauth/register` ligger i minnet, som de andre grensene. Med flere prosesser må de i Redis.

### Slik er det prøvd

Et skript registrerte en klient, kjørte koden og PKCE gjennom `/admin/koble-til` i headless Chrome som testgarden på Premium, og koblet til MCP med den offisielle klienten (`@modelcontextprotocol/client` 2.6). Det som ble sjekket: 401 med `resource_metadata` uten token, avvis gir `access_denied`, `state` og `iss` kommer tilbake, feil `code_verifier` og en kode brukt to ganger avvises, `tools/list`, `hent_siden`, `legg_inn_hendelse` (e-posten venter, samme innhold gir samme hendelse), `varsle_folgerne` i to steg, loggen med kilde `mcp`, fornying med rotasjon, at et gammelt fornyingstoken trekker tilbake hele familien, `/oauth/revoke`, færre tilganger gir færre verktøy, «Koble fra» i admin, og at nedgradering til gratis gir 401 og stopper fornying. Med `ordre:les` krysset av særskilt kom `list_ordre`, `pakkeliste`, `marker_pakket` og `marker_sendt` (lest, og steg 1 av `marker_sendt`, ingenting sendt), og uten den ble `ordre:les` ikke gitt. `list_vurderinger` ga omtalene uten e-postadresser, og `svar_pa_omtale` ble prøvd til steg 1, med en kode som ble avvist for en annen tekst. Ingen svar ble lagt ut. MCP Inspector (`--cli`) listet verktøyene og kalte `list_hendelser`. Klientdokumentet til ChatGPT ble hentet og godtatt, og en adresse som peker til 127.0.0.1, ble avvist.

## Ordre og pakkeliste

Med i første utgave (Marte 2026-12-20). Bygget 2026-12-21, i admin (`/admin/dropp/<dropp>/ordre`) og i API-et, med de samme arbeidsflytene (`apps/backend/src/workflows/ordre`). Se [kasse.md](kasse.md), «Bestillingene». Avvik fra planen under: `sporingsnummer` er valgfritt, så «Send alle pakkede» kan brukes, og plukklisten har også «igjen å pakke».

**Det som må finnes først.** En ordre må vite hvilket dropp den hører til. I dag er handlekurven koblet til droppet (`dropp-brett`), men ordren er det ikke. Når kassen fullfører en ordre, lages en ny kobling `dropp-ordre`. Bonden eier ordren gjennom droppet (`bonde-dropp`). Tilgangen sjekkes alltid den veien, aldri med et ID fra den som spør.

**Lesing (`ordre:les`):**

| Kall | Gir |
|---|---|
| `GET /dropp/{id}/ordre` | Bestillingene i droppet: nummer, dato, status (`betalt`, `pakket`, `sendt`, `refundert`), sortene og antallet, sum, navn, leveringsadresse, telefon og kundens melding. `betalinger` har kortbetalingene i kroner (`trukket`, `refundert`, `andel`). En bestilling som er betalt helt tilbake, har status `refundert`. Å betale tilbake kan ikke gjøres gjennom API-et, bare fra bondens side i butikken |
| `GET /ordre/{id}` | Én bestilling, med det samme |
| `GET /dropp/{id}/pakkeliste` | To lister. Plukklisten: hver sort med antall totalt, til å hente fra brettene. Pakkelisten: hver bestilling med adresse og det som skal i pakken, sortert på postnummer |
| `?format=csv` på begge listene | Til regneark og etikettskriver, med de samme kolonnene |

**Endring (`ordre:oppdater`):**

| Kall | Gjør |
|---|---|
| `POST /ordre/{id}/pakket` | Status `pakket`. Kunden får ingen e-post |
| `POST /ordre/{id}/sendt` med `sporingsnummer` | Lager en forsendelse i Medusa (fulfillment og shipment). Kunden får e-posten «Pakken er sendt» med sporingen |
| `POST /dropp/{id}/sendt` | Det samme for alle bestillingene som er pakket, i én operasjon. Svarer med hvor mange som ble sendt |

I MCP er `marker_sendt` to steg: verktøyet sier først hvor mange kunder som får e-post, og gjør det bare når bonden svarer ja.

Refusjon, endring av beløp og avbestilling er ikke med. De gjøres i admin, der bonden ser hva som skjer med pengene.

**Personvern:**
- **Bonden er selgeren** og har rett til opplysningene hun trenger for å sende pakken: navn, adresse og telefon. E-postadressen til kunden gis ikke. Kontakten går gjennom oss, slik som «Ta kontakt».
- **Bare bestillinger fra de siste 13 månedene,** så gamle adresser ikke ligger åpent.
- **Hver lesing av ordre logges** med nøkkel eller tilkobling og tidspunkt. Bonden ser loggen i admin.
- **Når bonden kobler til KI, står det tydelig** at KI-tjenesten får se navn, adresse og telefon til kundene hennes, og hun må krysse av for `ordre:les` særskilt. Avtalen med KI-tjenesten er hennes. Det må stå i vilkårene våre.

**Bygging:** koblingen `dropp-ordre` hører til kassen i fase 0. Lesing og CSV er en S når den finnes. `sendt` med e-post er en M, fordi forsendelsen og e-posten med sporing ikke finnes ennå.

## Malens agentgrensesnitt

Butikken har fra startmalen `/ucp/mcp` og `/.well-known/ucp`. Det er et grensesnitt for agenter som handler, uten innlogging, og det har ingenting med bøndene å gjøre. Stengt 2026-12-21: adressene gir 404, og koden ligger i `apps/storefront/src/app/_startmal/`.

## Rekkefølgen

1. **Modellen `api_nokkel`,** middleware og grenser. Så lesing: siden, hendelser, dropp, ordre og pakkeliste, også som CSV. Dette er nok for regnearket og for en KI som bare leser.
2. **Skriving** for siden, hendelser, svar på omtaler, og ordre som pakket og sendt, med logg og Angre.
3. **MCP-tjenesten,** først for Claude Desktop med nøkkel, for å prøve verktøyene.
4. **OAuth og «Koble til KI»,** så det virker i Claude og ChatGPT på nett uten nøkkel.
5. Webhooks.

Trinn 1 og 2 er en M hver. Trinn 3 og 4 er en L til sammen, mest på grunn av OAuth.

## Det som ikke er bestemt

- Om Premium skal ha flere API-nøkler, eller én per bonde.
- Om vi skal ta betalt per bruk over en grense. Forslag: nei, bare grensen per minutt.
