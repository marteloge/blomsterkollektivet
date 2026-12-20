# Drift

Status 2026-12-20. Ingenting er satt i drift. Marte har laget tjeneren `bk-1` hos Hetzner i et eget prosjekt, `blomsterkollektivet`, med daglig backup. Jeg har ikke vært inne på den ennå.

Marte ba meg sette meg inn i hvordan Håkon har satt opp sine to prosjekter, og vurdere hva vi også vil ha. Det ene er en nettbutikk på Medusa, altså samme grunnmur som vår. Det andre er et større system med egne krav. Notatet sier hva vi tar med, hva vi lar ligge, og hvorfor. Detaljer om hans tjenere står ikke her, for dette repoet er offentlig.

## Det vi tar fra nettbutikken hans

Den kjører Medusa på en tjener av samme type som vår minste (2 kjerner, 4 GB), sammen med database, Redis og en agent. Det er det beste beviset vi har på at størrelsen holder.

| Del | Slik gjør han det | Hvorfor | Hos oss |
|---|---|---|---|
| Bygging | Bildene bygges på Mac-en, som har samme prosessortype som tjeneren, og sendes over. Tjeneren bygger ingenting | Byggingen er det som trenger minne | Samme. Da holder 4 GB |
| Tjenester | Docker Compose: Postgres, Redis, en engangsjobb som migrerer, Medusa som server, Medusa som arbeider, og Caddy | Hendelser og jobber går i arbeideren, så en tung jobb ikke stopper kassen | Samme, pluss butikken (Next) som egen tjeneste |
| Medusa i drift | Hendelser, arbeidsflyt og låser i Redis. Server og arbeider er skilt med `MEDUSA_WORKER_MODE` | Uten Redis ligger hendelsene i minnet og går tapt ved omstart | Må inn i `medusa-config.ts`. I dag ligger alt i minnet |
| Opplastede filer | Eget volum for `static`, og adressen til filene settes fra adressen til Medusa | Første gang forsvant bildene ved neste oppstart, og adressene pekte på `localhost` | Samme. Gjelder bildene bøndene laster opp |
| Sertifikat og innkommende trafikk | Caddy henter sertifikat selv. Cloudflare står foran med proxy. Brannmuren hos Hetzner slipper bare Cloudflare inn på 80 og 443 | Ingen når tjeneren utenom Cloudflare | Samme |
| Innstillinger i Cloudflare | SSL «Full (strict)». «Always Use HTTPS» av, ellers får ikke Caddy fornyet sertifikatet. «Bot Fight Mode» av, ellers kan varsler fra betalingstjenester bli stoppet | Lært i drift | Samme |
| Backup | Hetzners daglige kopi av disken, og i tillegg hver natt en dump av databasen og filene til Cloudflare R2, med 30 dagers oppbevaring og en nøkkel som bare kan skrive. Gjenoppretting er prøvd og skrevet ned | Dekker også at tjeneren eller kontoen hos Hetzner forsvinner | Samme. Krever en bøtte i R2 |
| Varsel når backup feiler | Skriptet sier fra når det feiler | Ellers ser ingen det | Samme, på e-post. Kjører skriptet ikke i det hele tatt, kommer det ingen melding: kjent hull også hos ham |
| Hemmeligheter | Tjenerens `.env` finnes bare på tjeneren. Nøkler til utvikling ligger i passordbehandleren. SSH-nøkler er personlige og deles aldri | Én hemmelighet, ett hjem | Samme |
| Minne | 2 GB vekselminne | En topp skal ikke drepe databasen | Samme |
| Logger | Containerne logger til journald | Loggene overlever en ny utgave | Samme |
| Skjemaer | Cloudflare Turnstile på skjemaene som lagrer en adresse eller sender e-post | Stopper roboter | Bør inn på nyhetsbrevet. I dag har det bare et skjult felt |
| E-post | Resend, med domenet verifisert | Enkel tjeneste med godt API | Samme valg som vi alt har gjort |
| Vipps | Han har skrevet en egen betalingsmodul for Vipps i Medusa, med tester | Det fantes ingen ferdig | Den største gevinsten for kassen. Koden er hans, så Marte må spørre. Vår forskjell: hver bonde har egne nøkler |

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

## Før noe er offentlig

Marte har valgt at hele butikken skal ut slik den er. Disse må likevel stenges først, for de kan misbrukes av hvem som helst:

- En handlekurv kan fullføres gjennom API-et uten betaling.
- Startmalens sider (`/no/store`, `/no/cart`, `/no/account`) og agentgrensesnittet (`/ucp/v1`) svarer.
- Innlogging og nyhetsbrev har ingen grense for antall forsøk.

## Rekkefølge

1. Jeg logger inn på `bk-1` og ser, uten å endre noe.
2. Grunnoppsett: vekselminne, Docker, SSH uten passord.
3. I repoet: Dockerfile for Medusa og butikken, tjenestene i Compose, Caddy, skript for utlegging og backup, og Redis i `medusa-config.ts`.
4. Stenge det som står under «Før noe er offentlig».
5. Prøve alt på tjeneren under en midlertidig adresse.
6. Marte i Cloudflare: peke domenet, sette innstillingene over, lage bøtten i R2 og nøklene til Turnstile.
7. Brannmuren hos Hetzner.
8. Gjenoppretting fra backup prøvd én gang.

## Ikke bestemt

- **Databasen på tjeneren:** tom med plantebiblioteket lagt inn, eller en kopi av den lokale. Den lokale har et testdropp og en bonde med prøvetekst.
- **Adressene:** butikken på `blomsterkollektivet.no` og Medusa på `api.blomsterkollektivet.no` er forslaget.
- **Om Marte spør Håkon** om å få bruke Vipps-modulen.
