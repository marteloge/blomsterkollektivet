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

Skriptet bygger de to bildene på Mac-en, sender dem bare hvis de er nye, og starter tjenestene. Første gang tok det tre minutter. Medusa migrerer databasen selv ved oppstart. Skriptet forutsetter verten `bk-1` i `~/.ssh/config`, og at Docker kjører på Mac-en.

Nå tjenestene utenom Cloudflare:

```
ssh -N -L 18000:127.0.0.1:8000 -L 19000:127.0.0.1:9000 bk-1
```

Da er butikken på http://localhost:18000 og Medusa på http://localhost:19000. Innlogging i admin virker ikke rett gjennom tunnelen: Medusa setter bare innloggingskaken når forbindelsen er HTTPS.

Logger: `ssh bk-1 journalctl CONTAINER_NAME=bk-medusa-1 -n 100`.

## Veien til hoveddomenet

1. **Passordet til admin.** Gjort 2026-12-20: Marte har hentet det, og filen på tjeneren er slettet.
2. **Brannmuren.** Gjort 2026-12-20: `bk` hos Hetzner, fra `deploy/brannmur.json`. Ping og SSH fra alle, 80 og 443 bare fra Cloudflare. Endrer Cloudflare adressene sine, oppdateres filen og legges på med `hcloud --context blomsterkollektivet firewall replace-rules bk --rules-file deploy/brannmur.json`.
3. **Cloudflare**, for `blomsterkollektivet.no`. Gjort 2026-12-20:
   - To A-poster med proxy på (oransje sky) til adressen til `bk-1`: `api` og `ny`. De går foran jokerposten (`*`), som peker til Vercel.
   - SSL/TLS: «Full (strict)».
   - «Always Use HTTPS» er av og må forbli av. Ellers får ikke Caddy fornyet sertifikatet.
   - «Bot Fight Mode» er av og må forbli av. Ellers kan varsler fra Vipps bli stoppet senere.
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
| Innboks for `hei@` | Cloudflare sender adressen videre til én innboks utenfor domenet. Svar fra kunder havner der | Når Marte har sagt hvem som skal lese den |
| Egen side for «fant ikke» | Next sin egen, på engelsk | Sammen med kassen |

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

## Stengt før noe er offentlig

Marte har valgt at hele butikken skal ut slik den er. Dette kunne misbrukes av hvem som helst, og er stengt 2026-12-20:

- **En handlekurv kunne bli en ordre uten betaling.** `POST /store/carts/:id/complete` svarer nå 403 (`src/api/middlewares.ts`).
- **Startmalens sider, `/buy` og agentgrensesnittet `/ucp`.** Alt annet enn våre egne sider svarer 404 (`middleware.ts` i butikken).
