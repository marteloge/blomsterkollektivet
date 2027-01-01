# Drift

Status 2026-12-20. Butikken og Medusa kjører på tjeneren `bk-1` hos Hetzner, i Martes eget prosjekt `blomsterkollektivet`. Butikken ligger på `https://blomsterkollektivet.no` og admin på `https://api.blomsterkollektivet.no/app`. `www` sender videre til adressen uten.

## Slik står det nå

`bk-1` har Ubuntu 26.04 på Arm, 2 kjerner, 3,8 GB minne og 38 GB disk. Hetzner tar daglig kopi av disken, og sikkerhetsoppdateringer går av seg selv.

| Tjeneste | Hva | Minne målt |
|---|---|---|
| `postgres` | Databasen | 47 MB |
| `redis` | Hendelser, arbeidsflyt og admin-økter | 6 MB |
| `medusa` | Medusa med admin, én prosess | 240 MB |
| `butikk` | Butikken (Next) | 60 MB |
| `mcp` | MCP-tjenesten for Claude og ChatGPT (`apps/mcp`), på `https://api.blomsterkollektivet.no/mcp` | 28 MB |
| `caddy` | Sertifikat fra Let's Encrypt og innkommende trafikk | ikke målt |

Til sammen brukte tjeneren 940 MB av 3 796 MB rett etter oppstart uten Caddy, og 1 191 MB med Caddy etter ni timer, uten besøkende.

- **Filene** ligger i `deploy/`. På tjeneren ligger de i `/opt/bk`, sammen med `.env`.
- **Hemmelighetene** (passordet til databasen og nøklene til Medusa) ble laget på tjeneren av `deploy/oppsett.sh`. De finnes bare der og er aldri skrevet ut.
- **Databasen** startet tom. Den har regionen Norge, butikken og plantebiblioteket med de 13 Scoop-sortene. Ingen dropp, ingen bønder, ingen kunder.
- **Administrator:** Marte. Passordet ble laget på tjeneren, og bare hun har det. Mister hun det, virker «glemt passord» på innloggingssiden til admin.
- **E-post** går gjennom Resend, fra `Blomsterkollektivet <hei@blomsterkollektivet.no>`. Nøkkelen ligger i `.env` på tjeneren, kan bare sende, og bare fra dette domenet. I Resend heter den «Blomsterkollektivet bk-1».
- **Nattlig kopi** kl. 02.30 av databasen og bildene til `/opt/bk/backup`, sju dager tilbake (`deploy/backup.sh`). Gjenoppretting er prøvd én gang i en kastedatabase.
- **Etter omstart** av tjeneren kommer alt opp av seg selv. Prøvd.

## Legge ut en ny utgave

```
deploy/legg-ut.sh
```

Skriptet bygger de tre bildene (`bk-medusa`, `bk-butikk`, `bk-mcp`) på Mac-en, sender dem bare hvis de er nye, og starter tjenestene. Første gang tok det tre minutter. Medusa migrerer databasen selv ved oppstart. Skriptet forutsetter verten `bk-1` i `~/.ssh/config`, og at Docker kjører på Mac-en.

Sjekk butikken etter hver utlegging: `curl -s -o /dev/null -w '%{http_code}\n' https://blomsterkollektivet.no/`. 2026-12-23 svarte butikken 502 i omtrent 35 sekunder: `public/landing` var sjekket ut med rettigheter bare for eieren (umask 077 i skallet), og brukeren `node` i bildet fikk ikke lese mappen. `butikk` hadde ingen helsesjekk, så `docker compose up --wait` sa «Healthy» selv om Next stoppet ved oppstart. Etter det setter bildet `node` som eier av filene, og `butikk` har en helsesjekk i `compose.yml` som krever at forsiden svarer.

**Bilder til å rulle tilbake med.** Før et utlegg merkes bildene som kjører, med et navn som begynner på `for-`: `ssh bk-1 'docker tag bk-medusa:latest bk-medusa:for-<navn> && docker tag bk-butikk:latest bk-butikk:for-<navn>'`. Et bilde uten merkelapp slettes av skriptet når det nye er startet. Til slutt kjører skriptet `deploy/rydd-bilder.sh` på tjeneren: de tre nyeste `for…`-bildene per tjeneste blir stående, og eldre slettes. 2026-12-30 var disken 91 % full fordi ingenting ryddet: 51 slike bilder lå igjen etter åtte dager, og hvert Medusa-bilde har sitt eget lag med `node_modules` på 852 MB. Et bilde fra før en migrering passer ikke til databasen uten at en gammel kopi av den legges tilbake også.

**To utlegg samtidig ødelegger hverandre.** 2026-12-29 la to økter ut i samme minutt, fra hver sin arbeidskopi. Begge bygger bildet `bk-medusa:latest` på samme Mac, så det siste bygget vant: tjeneren fikk et bilde uten «Hent selv», mens databasen alt var migrert av det første. Butikken svarte 200 hele veien, så det syntes ikke på helsesjekken. Det ble oppdaget fordi filene manglet i containeren (`docker compose exec -T medusa ls src/workflows/dropp`). Tre regler:

- Legg ut fra en ren kopi av `origin/main`, ikke fra en arbeidskopi der agenter jobber: `git archive origin/main | tar -x -C /tmp/bk-utlegg && bash /tmp/bk-utlegg/deploy/legg-ut.sh`.
- Sjekk at ingen andre legger ut: `ps aux | grep legg-ut`.
- Sjekk etterpå at det som skulle ut, faktisk ligger i containeren, ikke bare at siden svarer.

Skriptet har ingen lås og skriver ikke ned hvilken commit som ligger ute. Marte sa nei til en lås 2026-12-29.

Det skjedde igjen samme dag kl. 11.53: en annen økt kjørte `docker compose up` på tjeneren seks sekunder etter mitt utlegg. Skriptet mitt stoppet med «No such container», fordi containeren det ventet på, var byttet ut. Tjenestene kom opp. Feiler skriptet slik, sjekk `docker compose ps` og innholdet i containerne før du legger ut på nytt.

**Det gikk ikke bra likevel** (skrevet av den andre økten, som la ut `85e0447`): Medusa-bildet på tjeneren var fra `85e0447`, men butikkbildet var fra `479bdc7`, bygget sist på samme Mac under samme navn (`bk-butikk:latest`) og sendt av mitt skript. Begge skriptene endte med «Healthy» og exit 0, og alle sider svarte 200. Tjeneren hadde altså ruten for refusjon i Medusa, men ikke knappen i butikken. Det ble oppdaget ved å lete etter den nye koden i containeren (`find .next -type f -exec grep -l ordre-tilbake {} +` i `butikk`), og rettet med et nytt utlegg fra `1a1330f` kl. 12.00, fra en egen mappe (`/tmp/bk-utlegg-ingen-andel`). Jeg hadde ikke kjørt `ps aux | grep legg-ut` først. To ting å ta med:

- En egen mappe per utlegg hjelper ikke mot dette: bildene har samme navn på Mac-en uansett.
- Sjekken etterpå må gjøres i **alle tre** containerne (`medusa`, `butikk`, `mcp`), med noe som bare finnes i den nye utgaven.

**Bygget henger på «load metadata for docker.io/library/node».** 2026-12-30 sto `docker build` slik i 13 minutter. Docker Desktop var startet fra en agentøkt (`open -a Docker`). `curl` mot `registry-1.docker.io` svarte med en gang, men `docker manifest inspect node:22-bookworm-slim` hang også, så lenge `~/.docker/config.json` med `credsStore: desktop` var i bruk. Med en tom konfigurasjon svarte den på sju sekunder. Trolig ventet `docker-credential-desktop` på nøkkelringen. Bildene som trengs, er offentlige, så utlegget kan kjøres uten innlogging:

```
mkdir -p /tmp/docker-anon && echo '{}' > /tmp/docker-anon/config.json && ln -sfn ~/.docker/cli-plugins /tmp/docker-anon/cli-plugins
DOCKER_CONFIG=/tmp/docker-anon DOCKER_HOST=unix://$HOME/.docker/run/docker.sock bash deploy/legg-ut.sh
```

Da tok utlegget tre minutter. Stopp et utlegg som henger, før du starter et nytt (`pkill -f deploy/legg-ut.sh`), og sjekk `docker compose ps` på tjeneren.

**Prøvebønder.** `BK_PROVEBONDER` i `.env` på tjeneren er handlene til bøndene som bare finnes for å prøve butikken, skilt med komma (i dag `testgarden`). `compose.yml` sender den til butikken, som leser den når den starter. En endring krever `docker compose up -d butikk`.

Nå tjenestene utenom Cloudflare:

```
ssh -N -L 18000:127.0.0.1:8000 -L 19000:127.0.0.1:9000 -L 19200:127.0.0.1:9200 bk-1
```

Da er butikken på http://localhost:18000, Medusa på http://localhost:19000 og MCP-tjenesten på http://localhost:19200. Innlogging i admin virker ikke rett gjennom tunnelen: Medusa setter bare innloggingskaken når forbindelsen er HTTPS.

Logger: `ssh bk-1 journalctl CONTAINER_NAME=bk-medusa-1 -n 100`.

### Engangsskript i Medusa

Skriptene i `apps/backend/src/scripts/` kjøres med `medusa exec`. Lokalt, fra `apps/backend`:

```
pnpm exec medusa exec ./src/scripts/oversettbar-farge.ts
```

På tjeneren ligger den bygde utgaven i bildet `bk-medusa` (`/app`, se `deploy/medusa.Dockerfile`), med skriptene som `.js`:

```
ssh bk-1 'cd /opt/bk && docker compose exec -T medusa npx medusa exec ./src/scripts/oversettbar-farge.js'
```

- **`oversettbar-farge`** legger `farge` til blant feltene for `plantesort` i oversettelsesinnstillingene (`translation_settings`). Uten det leverer ikke Medusa oversatte farger, og butikken viser fargegruppen. Kjøres én gang etter utleggingen som gjorde fargen oversettbar. Trygt å kjøre flere ganger. Det rører ikke om oversettelsene er slått på (`is_active`), men sier hvordan det står.
- **`fyll-kortfarger`** og **`fyll-frilagt`** fyller inn kortfargen på dropp og `frilagt` på bilder som ble lagt inn før feltene fantes.

## Koble til KI (MCP)

Lagt ut 2026-12-23. MCP-tjenesten har ikke egen adresse. Caddy sender `/mcp` og `/.well-known/oauth-protected-resource/mcp` på `api.blomsterkollektivet.no` til tjenesten `mcp`, og alt annet til Medusa. `/.well-known/oauth-authorization-server` og `/oauth/*` er Medusas, for Medusa er autorisasjonsserveren.

| Variabel i `.env` | Hvem bruker den | Hva |
|---|---|---|
| `MCP_URL` | `medusa` og `mcp` | `https://api.blomsterkollektivet.no/mcp`. Tokenene utstedes bare for denne adressen, og den vises for bonden på `/admin/ki` |
| `MCP_TJENESTE_NOKKEL` | `medusa` og `mcp` | Hemmeligheten MCP-tjenesten viser fram til Medusa. Laget på tjeneren med `openssl rand -hex 32` |

`compose.yml` setter i tillegg `BACKEND_URL` for begge: Medusa får `MEDUSA_BACKEND_URL`, som blir utstederen i OAuth, og `mcp` får `http://medusa:9000`, så tokenene sjekkes rett over Docker-nettet.

For å koble til må bonden være registrert og ha Premium. Nivået settes i admin på bonden.

Logger: `ssh bk-1 journalctl CONTAINER_NAME=bk-mcp-1 -n 100`.

## Veien til hoveddomenet

1. **Passordet til admin.** Gjort 2026-12-20: Marte har hentet det, og filen på tjeneren er slettet.
2. **Brannmuren.** Gjort 2026-12-20: `bk` hos Hetzner, fra `deploy/brannmur.json`. Ping og SSH fra alle, 80 og 443 bare fra Cloudflare. Endrer Cloudflare adressene sine, oppdateres filen og legges på med `hcloud --context blomsterkollektivet firewall replace-rules bk --rules-file deploy/brannmur.json`.
3. **Cloudflare**, for `blomsterkollektivet.no`. Gjort 2026-12-20:
   - To A-poster med proxy på (oransje sky) til adressen til `bk-1`: `api` og `ny`. De går foran jokerposten (`*`), som peker til Vercel.
   - SSL/TLS: «Full (strict)».
   - «Always Use HTTPS» er av og må forbli av. Ellers får ikke Caddy fornyet sertifikatet.
   - «Bot Fight Mode» er av og må forbli av. Ellers kan varsler fra Vipps bli stoppet senere.
   - Egen regel under Security rules, «Filtersider og språkbytte: utfordring utenfor Norden» (lagt inn 2027-01-01, etter at en skraper tok ned siden): «Managed Challenge» på `/blomst…` med noe etter `?` og på `/sprak`, når besøket kommer fra et land utenfor Norge, Sverige, Danmark, Finland og Island, og ikke er et kall fra Next (`RSC`-hodet). Filtrene i `/blomst` bytter adresse i nettleseren uten å spørre tjeneren, så kunder som filtrerer, merker den ikke. Uttrykket: `((starts_with(http.request.uri.path, "/blomst") and http.request.uri.query ne "") or http.request.uri.path eq "/sprak") and not len(http.request.headers["rsc"]) > 0 and not ip.src.country in {"NO" "SE" "DK" "FI" "IS"}`.
4. **Caddy.** Gjort 2026-12-20: startet med `COMPOSE_PROFILES=ute` i `.env` på tjeneren, og sertifikatene for `api` og `ny` kom på første forsøk.
5. **Bytte til hoveddomenet.** Gjort 2026-12-20: rotdomenet og `www` peker til `bk-1`, og prøveadressen `ny` er fjernet. Skissen ligger fortsatt hos Vercel, men ingen adresse viser den. Vil vi tilbake, settes A-postene for rotdomenet og `www` til `216.198.79.1` og `216.198.79.65` igjen.

Bytter butikken adresse senere, må tre ting følge med: `deploy/Caddyfile`, `STOREFRONT_URL` i `.env` på tjeneren, og en ny utlegging, for adressen bygges inn i butikken. Pek DNS til tjeneren rett før Caddy startes på nytt. Caddy får ikke sertifikat før adressen peker hit, og gir seg en stund etter noen mislykkede forsøk.

## Utsatt med vilje

Marte ba om at ingenting skulle være overkill. Dette er kuttet nå, med når det bør inn:

| Hva | Taket i dag | Tas inn når |
|---|---|---|
| Kopi av backupen utenfor Hetzner (Cloudflare R2) | Kopiene ligger på samme disk og samme konto som tjeneren | Før første ordre |
| Varsel når backupen feiler | Ingen får beskjed | Sammen med R2 |
| Egen arbeiderprosess for Medusa | Én prosess gjør alt. En tung jobb kan gjøre butikken treg | Når det finnes tunge jobber, for eksempel utsending av e-post til mange |
| Turnstile på nyhetsbrevet og grense for antall forsøk | Bare et skjult felt mot roboter | Når det kommer søppel, eller før kassen |
| Cloudflare Access foran admin | Innloggingen til admin er åpen for alle som finner adressen | Når det finnes ordre og kundedata |
| Felles innboks for `hei@` | `hei@` går til Martes egen Gmail (se «Innboksen for `hei@`»). Fjola kan ikke lese den | Når Fjola skal svare kunder. Google godtok ikke Martes telefonnummer for en ny konto |
| Egen side for «fant ikke» | Next sin egen, på engelsk | Sammen med kassen |
| Testside med egen database og testnøkler (`test.` og `test-api.`) | Testbetaling prøves bare lokalt når butikken har ekte nøkler. Fjola kan ikke prøve uten ekte penger | Når Marte kjøper en egen tjener `bk-test`, eller vil ha den på `bk-1` (2026-12-29: plass til den, men disken må ryddes først) |

Jokerposten `*` i Cloudflare peker fortsatt til Vercel. Adresser som ikke finnes, svarer derfor med en feilside fra Cloudflare (526). Den kan slettes når Vercel-prosjektet ikke skal brukes mer.

## Hva vi tok fra Håkons oppsett

Marte ba meg sette meg inn i hvordan Håkon har satt opp sine to prosjekter, og vurdere hva vi også vil ha. Hun eier begge sammen med ham, så vi kan bruke koden derfra. Det ene er en nettbutikk på Medusa, altså samme grunnmur som vår. Det andre er et større system med egne krav. Notatet sier hva vi tar med, hva vi lar ligge, og hvorfor. Detaljer om hans tjenere står ikke her, for dette repoet er offentlig.

## Det vi tar fra nettbutikken hans

Den kjører Medusa på en tjener av samme type som vår minste (2 kjerner, 4 GB), sammen med database, Redis og en agent. Det er det beste beviset vi har på at størrelsen holder.

| Del | Slik gjør han det | Hvorfor | Hos oss |
|---|---|---|---|
| Bygging | Bildene bygges på Mac-en, som har samme prosessortype som tjeneren, og sendes over. Tjeneren bygger ingenting | Byggingen er det som trenger minne | Samme. Da holder 4 GB |
| Tjenester | Docker Compose: Postgres, Redis, en engangsjobb som migrerer, Medusa som server, Medusa som arbeider, og Caddy | Hendelser og jobber går i arbeideren, så en tung jobb ikke stopper kassen | Samme, pluss butikken (Next) som egen tjeneste. Uten egen arbeider foreløpig |
| Medusa i drift | Hendelser, arbeidsflyt og låser i Redis. Server og arbeider er skilt med `MEDUSA_WORKER_MODE` | Uten Redis ligger hendelsene i minnet og går tapt ved omstart | Gjort: hendelser, arbeidsflyt og admin-økter ligger i Redis på tjeneren. Lokalt ligger de fortsatt i minnet |
| Opplastede filer | Eget volum for `static`, og adressen til filene settes fra adressen til Medusa | Første gang forsvant bildene ved neste oppstart, og adressene pekte på `localhost` | Samme. Gjelder bildene bøndene laster opp |
| Sertifikat og innkommende trafikk | Caddy henter sertifikat selv. Cloudflare står foran med proxy. Brannmuren hos Hetzner slipper bare Cloudflare inn på 80 og 443 | Ingen når tjeneren utenom Cloudflare | Samme |
| Innstillinger i Cloudflare | SSL «Full (strict)». «Always Use HTTPS» av, ellers får ikke Caddy fornyet sertifikatet. «Bot Fight Mode» av, ellers kan varsler fra betalingstjenester bli stoppet | Lært i drift | Samme |
| Backup | Hetzners daglige kopi av disken, og i tillegg hver natt en dump av databasen og filene til Cloudflare R2, med 30 dagers oppbevaring og en nøkkel som bare kan skrive. Gjenoppretting er prøvd og skrevet ned | Dekker også at tjeneren eller kontoen hos Hetzner forsvinner | Hetzners kopi og nattlig kopi på tjeneren er på plass. R2 er utsatt |
| Varsel når backup feiler | Skriptet sier fra når det feiler | Ellers ser ingen det | Samme, på e-post. Kjører skriptet ikke i det hele tatt, kommer det ingen melding: kjent hull også hos ham |
| Hemmeligheter | Tjenerens `.env` finnes bare på tjeneren. Nøkler til utvikling ligger i passordbehandleren. SSH-nøkler er personlige og deles aldri | Én hemmelighet, ett hjem | Samme |
| Minne | 2 GB vekselminne | En topp skal ikke drepe databasen | Samme |
| Logger | Containerne logger til journald | Loggene overlever en ny utgave | Samme |
| Skjemaer | Cloudflare Turnstile på skjemaene som lagrer en adresse eller sender e-post | Stopper roboter | Bør inn på nyhetsbrevet. I dag har det bare et skjult felt |
| E-post | Resend, med domenet verifisert | Enkel tjeneste med godt API | Samme valg som vi alt har gjort |
| Vipps | Han har skrevet en egen betalingsmodul for Vipps i Medusa, med tester | Det fantes ingen ferdig | Den største gevinsten for kassen, og vi kan bruke den. Vår forskjell: hver bonde har egne nøkler |

## Det vi tar fra det andre prosjektet

- **Egen tjener.** Han la det ikke på butikktjeneren, fordi den har en agent med terminal, en offentlig Medusa og delt innlogging. Samme grunn gjelder oss.
- **Herding av SSH ved første oppstart:** navngitte brukere, ingen innlogging med passord, og automatiske sikkerhetsoppdateringer. Han krever i tillegg maskinvarenøkler. Det kan vi ta senere.
- **Reglene for brannmuren ligger som fil i repoet**, så tjeneren kan bygges på nytt fra det som står der.
- **Cloudflare Tunnel** er hans nyere valg for web: ingen åpne porter, ingen liste over Cloudflares adresser og ikke noe sertifikat å fornye. Et alternativ for oss senere.
- **Cloudflare Access foran interne verktøy.** Kan stå foran Medusa-admin, så bare Marte kommer til innloggingen.
- **En vakt utenfor tjeneren** som sier fra når tjeneren blir stille. Tetter hullet i backupvarselet.

## Det vi lar ligge

- **Kubernetes, Pulumi, egen loggplattform.** Bygget for et system som skal vokse i mange år med mange enheter. Vi har én tjener.
- **Butikken som ferdigbygde sider hos Cloudflare.** Det passer en butikk der alle ser det samme. Vår har innlogging, brett og bondens sider, så den må kjøre som en tjeneste.
- **Agenten som drifter butikken hans.**

## Det som er annerledes hos oss

- **Butikken må kjøre på tjeneren**, ved siden av Medusa. Det er én tjeneste mer enn han har.
- **Flere selgere.** Hver bonde har sine egne Vipps-nøkler, og de må lagres kryptert i databasen, ikke i `.env`.
- **Bøndene laster opp bilder.** Filene vokser med bruken og må være med i backupen.

## Innboksen for `hei@`

Satt opp 2026-12-28. Adressene står ikke her, for repoet er offentlig.

- **Inn:** Cloudflare Email Routing sender `hei@blomsterkollektivet.no` og alt annet til domenet (`*@`) til Martes egen Gmail. Fram til 2026-12-28 gikk begge til Håkons adresse, fra en regel laget i mars. Håkons adresse står fortsatt som godkjent mottaker i Cloudflare, men ingen regel bruker den.
- **Ut:** i Gmail står «Send e-post som» med `Blomsterkollektivet <hei@blomsterkollektivet.no>`. Gmail sender gjennom Resend: `smtp.resend.com`, port 587 med TLS, brukernavn `resend`, og en egen nøkkel som passord. Nøkkelen heter «Gmail hei@blomsterkollektivet.no» i Resend, kan bare sende, og bare fra dette domenet. Den finnes bare i Gmail-innstillingene. Mistes den, lages en ny i Resend og legges inn under «endre info».
- **Svar:** Gmail svarer fra den adressen kunden skrev til. Det var slått på fra før.
- **Samlet:** etiketten «Blomsterkollektivet» i Gmail får alt som er sendt til eller fra domenet. Filteret sender aldri slik e-post til søppelpost.
- **Senere:** en egen postkasse på domenet (for eksempel Google Workspace) kan erstatte dette. Da flyttes mottaket fra Cloudflare til den, og kundene merker ingenting.

## E-post med Resend

Følgerne får e-post om dropp, frister og hendelser (docs/folg-og-varsler.md). For at det skal virke i drift:

- **Nøkkelen og avsenderen** i `.env`: `RESEND_API_KEY` og `EPOST_FRA` (som `Blomsterkollektivet <varsler@blomsterkollektivet.no>`). Uten dem skrives e-postene bare i loggen lokalt, og sendes ikke i drift.
- **Domenet** verifisert i Resend, med SPF, DKIM og DMARC. Ellers havner e-postene i søppelposten.
- **Webhooken.** I Resend, under Webhooks: legg til `https://<adressen til Medusa>/hooks/resend` med hendelsene `email.bounced` og `email.complained`. Resend viser en hemmelighet som begynner med `whsec_`. Den settes som `RESEND_WEBHOOK_SECRET` i `.env`. Uten den svarer ruten 503 og gjør ingenting. Med den sperres en adresse som ikke finnes (hard bounce), og en som merker e-posten som søppel, sperres og får «Stopp all e-post». Signaturen kontrolleres (Svix), meldinger eldre enn fem minutter avvises, og samme melding to ganger gjør ingenting. Byttes hemmeligheten i Resend, må `.env` byttes samtidig.
- **Grensene** på påmeldinger (ti i timen per besøkende) og sendingen (én runde om gangen) ligger i minnet til prosessen. Med flere prosesser må de over i Redis.

## Måling med PostHog

Satt opp 2026-12-27. Butikken måler besøk med PostHog i EU (`eu.posthog.com`), i organisasjonen «Blomsterkollektivet», prosjektet «Blomsterkollektivet» (421514). Nordic Lithium har sin egen organisasjon på samme innlogging, og de to deler ingenting.

- **Spørsmålet om informasjonskapsler** (`apps/storefront/src/modules/bk/felles/kapselvalg.tsx`) står nederst til kunden har svart. Før svaret sendes og lagres ingenting. Ja: PostHog lagrer en informasjonskapsel i ett år. Nei: besøket måles ikke, og ingenting sendes (Marte 2026-12-28, den strengeste lesningen av loven). Nettleseren husker bare svaret. Svaret kan endres med «Informasjonskapsler» i bunnen av siden.
- **Det som sendes:** sidevisninger, og hendelsen `nyhetsbrev_pameldt` med `hvem` (jobb eller hobby). Nye hendelser sendes med `hendelse()` i `apps/storefront/src/lib/bk/maling.ts`. Aldri e-postadresser, navn eller fritekst.
- **Det som aldri sendes** (`apps/storefront/src/lib/bk/maling-rens.ts`): admin og sider med en nøkkel i adressen måles ikke, leddet som peker på en bestilling, en samtale eller et brett byttes ut med `skjult`, og spørringen i adressen fjernes. En ny side med en nøkkel i adressen må inn i listen der.
- **Av i koden:** klikk, opptak, varmekart, undersøkelser, feilfangst og personprofiler. De kan ikke slås på i PostHog alene.
- **I PostHog:** tidssonen er Oslo, og uken starter mandag. IP-adressen lagres ikke (standardvalget «Discard client IP data»). «Cookieless tracking» (Settings, Web analytics) ble slått på 2026-12-27 og brukes ikke lenger, fordi butikken ikke sender noe fra dem som sier nei. Den kan stå.
- **Nøkkelen** er `POSTHOG_KEY` i `.env` på tjeneren. Den er offentlig, og `deploy/legg-ut.sh` bygger den inn i butikken. Uten den bygges butikken uten måling og uten spørsmålet. Lokalt er den ikke satt.
- **Roboter telles ikke.** PostHog sender ingenting fra en nettleser som kaller seg `HeadlessChrome`. En prøve med Puppeteer må derfor sette en vanlig `User-Agent`.
- **Personvernerklæringen** (`#maling`, `#behandlere`, `#informasjonskapsler`) sier det samme som koden. Endres det ene, må det andre endres.
- **Kjent tak:** tallene er lavere enn virkeligheten. De som sier nei eller ikke svarer, telles ikke, og reklameblokkere stopper kall til `eu.i.posthog.com`. Kallene kan sendes gjennom vårt eget domene (PostHogs «reverse proxy»), men det hjelper bare mot blokkerne.
- **Gratisnivået** har én million hendelser i måneden og lagrer dem i ett år.

## Innlogging med Google

Satt opp 2026-12-28. Kunden kan lage konto og logge inn med «Fortsett med Google» på `/logg-inn` og `/ny-konto`.

- **Hos Google:** prosjektet `blomsterkollektivet` i Google Cloud, på Martes egen konto (`marte.loge@gmail.com`).
  Under «Google Auth Platform» ligger appen «Blomsterkollektivet» (ekstern, publisert, uten logo) og klienten
  «Butikken» av typen «Web application». Appen ber bare om navn, e-postadresse og profilbilde, så Google krever ingen
  godkjenning.
- **Kunden ser** «Fortsett til Blomsterkollektivet» hos Google, med lenke til personvernerklæringen og vilkårene våre.
  E-postadressen for brukerstøtte som Google viser, er Martes Gmail. Den kan bare byttes til en adresse kontoen eier.
- **Nøklene** ligger i `/opt/bk/.env` som `GOOGLE_CLIENT_ID` og `GOOGLE_CLIENT_SECRET`. Uten dem er knappen borte, og
  alt annet virker som før. Ny nøkkel lages under klienten hos Google («Add secret»). Slå av og slett den gamle etterpå.
- **Har adressen en konto fra før,** kobles Google til den kontoen. Første gang gjøres passordet på kontoen ubrukelig,
  så den som først registrerte adressen med passord, ikke kommer inn på kontoen til den som eier adressen hos Google.
  Bevis som ble laget med det gamle passordet, avvises etterpå: Medusa sjekker økter og `/auth/token/refresh` selv, og
  `apps/backend/src/lib/innloggingsvakt.ts` sjekker bearer-bevis mot `/store`, som Medusa ikke gjør. «Glemt passord»
  virker etterpå. Det samme gjelder innlogging med lenke på e-post (`README.md` i roten).
- **Slå av:** ta de to linjene ut av `.env` og kjør `docker compose up -d medusa`.

## Search Console

`blomsterkollektivet.no` er lagt til som domeneeiendom i Google Search Console av Marte, og bekreftet. Nettstedskartet `https://blomsterkollektivet.no/sitemap.xml` ble sendt inn 2026-12-27 og lest med 25 adresser. Google trenger noen dager før rapportene har tall.

## Stripe

Kortbetalingen er beskrevet i [betaling-i-kassen.md](betaling-i-kassen.md). For å slå på ekte betaling: følg «Slå på ekte betaling» der.

- **Miljøet, bare for Medusa** (`deploy/compose.yml`, fra `.env` på tjeneren): `STRIPE_API_KEY`, `STRIPE_PUBLISHABLE_KEY` og `STRIPE_WEBHOOK_SECRET`. Alle er valgfrie. Uten `STRIPE_API_KEY` er kortbetalingen av, og ingen kan betale. Butikken har ingen Stripe-nøkler: Medusa gir den publiserbare nøkkelen til kassen.
- **Webhooken:** `POST /hooks/stripe` (`apps/backend/src/api/hooks/stripe/route.ts`). Endepunktet hos Stripe lages for hendelser fra tilkoblede kontoer («Connect»), til `https://api.blomsterkollektivet.no/hooks/stripe`. Hemmeligheten er `STRIPE_WEBHOOK_SECRET`, og uten den avvises alle hendelser. Hendelsene (`apps/backend/src/workflows/kasse/stripe-hendelse.ts`): `payment_intent.amount_capturable_updated` (kortet er reservert, og bestillingen fullføres hvis kunden lukket fanen), `payment_intent.payment_failed`, `account.updated` (bonden er godkjent hos Stripe), `payout.failed` og `payout.canceled` (utbetalingen kom ikke fram), `charge.dispute.created` (tvist) og `refund.failed`. Listen over hendelser som skal velges hos Stripe, står i [betaling-i-kassen.md](betaling-i-kassen.md), «Drift».
- **Jobbene** (`apps/backend/src/jobs/`):
  - `trekk-kortbetalinger.ts`, hver time (minutt 23): rydder opp i kjøp som stoppet midt i de siste sju dagene. Trekker betalinger som ikke er trukket, reparerer ordre som ikke ble lenket til droppet, og kansellerer reservasjoner eldre enn en time som aldri ble en ordre, med e-post til kunden. Det den ikke klarer, får Marte varsel om.
  - `utbetal-alle.ts`, hver morgen kl. 06.23 (tjenerens klokke, UTC, fordi containeren ikke setter `TZ`): betaler ut til hver bonde med konto hos Stripe det som er sendt og tilgjengelig, og det som er 85 dager gammelt. Gjør ingenting når Stripe er av.
- **Regionen får leverandøren** (`pp_bk-stripe_kort`) av migreringsskriptet `apps/backend/src/migration-scripts/stripe-pa-regionen.ts`, som `medusa db:migrate` kjører én gang. På tjeneren kjører `db:migrate` hver gang Medusa starter (`deploy/medusa.Dockerfile`), men et migreringsskript kjøres bare første gang. Er Stripe av da, gjør skriptet ingenting, og slås Stripe på senere, må det kjøres for hånd med `medusa exec` (se kommentaren øverst i skriptet). Det tåler å kjøres flere ganger. Hvordan det gjøres i containeren på tjeneren, er ikke prøvd.
- **`BETALING_MANUELL`** skal aldri settes på tjeneren.

## Prøvedroppet på tjeneren

Lagt inn 2026-12-28, for å prøve Apple Pay og Google Pay på en ekte telefon mens Stripe står i testmodus: bonden «Testgården» og droppet `https://blomsterkollektivet.no/d/provedropp`, med én sort. Alle kan se dem så lenge de står der. Ingen penger trekkes, og ingenting sendes.

- **Lagt inn med** `apps/backend/src/scripts/legg-inn-provedropp.ts`, kjørt i containeren: `docker compose exec -T -e PROVE_KONTO=acct_… medusa npx medusa exec ./src/scripts/legg-inn-provedropp.js`. Kontoen er en testbonde i Stripes sandbox. Skriptet nekter å kjøre med ekte nøkler.
- **Tas bort med** `docker compose exec -T -e PROVE_FJERN=1 medusa npx medusa exec ./src/scripts/legg-inn-provedropp.js`. Prøvd lokalt: droppsiden svarer 404 etterpå. Medusa logger en feil fra sin egen lytter når produktet slettes, og fjerningen går gjennom likevel.
- **Bestillingene blir stående.** Bestilling nr. 1 på tjeneren er min prøve med testkort (`delivered@resend.dev`), og e-posten til bonden gikk til `hei@`.
- **Må tas bort før ekte nøkler,** og helst så snart telefonprøven er gjort.
- **«Hent selv» er prøvd her 2026-12-29.** Testgården har hentestedet «Prøveveien 1, 4014 Stavanger». Bestilling nr. 2 og 3 er prøvekjøp med henting (`delivered+hent@resend.dev`, `delivered+hent2@resend.dev`). Nr. 2 er merket hentet, og nr. 3 er klar til henting.
- **Testgården har en innlogging:** `delivered+provegard@resend.dev`, med passordet i Keychain på Martes Mac under `bk-provegard-passord`. Kunden ble laget gjennom API-et og lenket til bonden med et engangsskript i containeren, som er slettet. Kontoen blir stående når droppet tas bort, og må slettes for seg (`cus_01MB0K3ZEM95BG89ZFS3Z8EJ3M`).

## Stengt før noe er offentlig

Marte har valgt at hele butikken skal ut slik den er. Dette kunne misbrukes av hvem som helst, og er stengt 2026-12-20:

- **En handlekurv kunne bli en ordre uten betaling.** `POST /store/carts/:id/complete` svarer nå 403 (`src/api/middlewares.ts`). Kassen for dropp nekter i tillegg Medusas manuelle betaling uten `BETALING_MANUELL=1`, og den variabelen skal ikke settes i drift.
- **Startmalens sider, `/buy` og agentgrensesnittet `/ucp`.** Koden ligger i `apps/storefront/src/app/_startmal/`, som Next ikke lager sider av, så de svarer 404.

## Adressen til den besøkende

Grensene per besøkende (påmelding, kontakt, forespørsler, Følg) teller adressen hennes. Butikken kaller Medusa fra sin egen tjener, så den sender adressen i `x-bk-klient-ip` sammen med hemmeligheten `BUTIKK_INTERN_NOKKEL` i `x-bk-intern`. Medusa stoler bare på adressen når hemmeligheten stemmer, ellers teller den adressen kallet kom fra.

Butikken leser adressen fra det proxyen har satt, i denne rekkefølgen: `CF-Connecting-IP`, `X-Real-IP`, den siste adressen i `X-Forwarded-For`. Derfor må proxyen sette dem, og ikke slippe gjennom det den besøkende sender:

- **Cloudflare** setter `CF-Connecting-IP` selv. Det holder når brannmuren bare slipper Cloudflare inn, så ingen kan nå Caddy direkte og sende sin egen.
- **Caddy** foran butikken: `trusted_proxies` med Cloudflares adresser, og `header_up X-Real-IP {client_ip}` i `reverse_proxy`. Uten Cloudflare foran må Caddy også fjerne en innkommende `CF-Connecting-IP` (`header_up -CF-Connecting-IP`).
- **Medusa** skal ikke kunne nås utenfra utenom Caddy. Står den bak Caddy, er `req.ip` Caddys adresse for kall som ikke kommer fra butikken, så Caddy må sette `X-Forwarded-For` og Medusa stole på det (`trust proxy` for Caddys adresse).
