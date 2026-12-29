# Betaling i kassen: Stripe, frister og rabattkode

Bygget 2026-12-23 mens Marte var borte. Valgene er tatt av meg, og der det gjelder penger, er det valgt det forsiktigste. Dette dokumentet sier hvordan det er bygget. Undersøkelsene som ledet hit, står i [betalingslosning.md](betalingslosning.md), [stripe-connect.md](stripe-connect.md) og [betaling.md](betaling.md). Planen i [stripe-del7-plan.md](stripe-del7-plan.md) er erstattet av dette.

**Status:** virker i Stripes testmodus. Ekte betaling venter på Marte, se «Slå på ekte betaling».

## Kort

- **Bonden er selgeren og får betalingen rett på sin egen konto hos Stripe.** Vi er aldri innom pengene.
- **Stripe tar gebyret sitt fra bonden, og vi tar andelen vår av plantesalget.** Det koster oss ingenting hos Stripe.
- **Kortet trekkes når kunden bestiller.** Pengene står hos Stripe til pakken er merket sendt, høyst 85 dager.
- **Refusjoner og tvister trekkes fra bondens saldo,** ikke fra vår. Andelen vår går tilbake i samme forhold.
- **Et dropp har to frister:** bestillingsfristen, og «Lukker for pakking». Mellom dem er det sluttsalg.
- **Bonden kan lage én rabattkode per dropp. Den virker bare i sluttsalget.**
- **Kort, Apple Pay og Google Pay.** Vipps og Klarna er ikke med. Apple Pay og Google Pay er bygget 2026-12-28 og ikke sett på en telefon ennå, se «Apple Pay og Google Pay».

## Pengene

Et brett til 111 kr med 99 kr frakt, betalt med norsk kort, bonde på Gratis. Målt i Stripes sandbox 2026-12-23:

| | Kroner |
|---|---|
| Kunden betaler | 210,00 |
| Stripe: 2,4 % og 2 kr | −7,04 |
| Stripe: 25 % mva på gebyret | −1,76 |
| Andelen vår: 4 % av plantesalget (111 kr) | −4,44 |
| Bonden får | 196,76 |

- **Andelen** er `andel_dropp` for bondens nivå (`andeler()` i `apps/backend/src/lib/niva.ts`: 4, 3 eller 2 %), av plantesalget etter all rabatt, med mva, uten frakt. Den faste avgiften på 200 kr per dropp på Gratis trekkes ikke her.
- **Kort utenfor EØS** koster bonden 3,25 % og 2 kr hos Stripe.
- **Mva på Stripes gebyr** kan bonden trekke fra hvis hun er registrert for merverdiavgift.
- **Ved refusjon** får kunden pengene, bonden gir dem fra seg, og andelen vår går tilbake i samme forhold. Stripes gebyr kommer ikke tilbake, og bonden bærer det.

## Hvorfor betalingen lages hos bonden, og ikke hos oss

Stripe har to måter. Den første planen valgte betaling hos plattformen på bondens vegne. Jeg valgte betaling rett på bondens konto («direct charges»), etter Stripes egne sider og en prøve i sandboxen.

| | Hos plattformen | Hos bonden (valgt) |
|---|---|---|
| Refusjon og tvist | Trekkes fra oss først. Vi må hente det fra bonden | Trekkes fra bondens saldo |
| Stripes gebyr | Vi betaler, og må anslå det og kreve det inn | Stripe trekker det nøyaktige gebyret fra bonden |
| Mva på Stripes gebyr | Faller på Løge Consulting, som ikke er mva-registrert | Faller på bonden |
| Kostnad for oss | Per aktiv konto i måneden, og per utbetaling | Ingen |
| Holde pengene til pakken er sendt | Ja | Ja |
| Hvem som står på kundens kontoutskrift | Bonden | Bonden |

Det passer med regelen Marte satte 2026-12-22: vi legger aldri ut. Kildene: [charges](https://docs.stripe.com/connect/charges), [integration-recommendations](https://docs.stripe.com/connect/integration-recommendations), [connected-account-configuration](https://docs.stripe.com/connect/accounts-v2/connected-account-configuration), [manual-payouts](https://docs.stripe.com/connect/manual-payouts).

## Slik går et kjøp

```mermaid
sequenceDiagram
  participant K as Kunden
  participant B as Butikken og backend
  participant S as Stripe (bondens konto)
  K->>B: Trykker «Bestill og betal»
  B->>B: Kontrollerer brettet, regner andelen
  B->>S: Lager betalingen (reserveres, trekkes ikke)
  K->>S: Bekrefter kortet, og bankens kontroll hvis banken krever det
  S-->>B: Kortet er reservert (også som hendelse, hvis fanen lukkes)
  B->>B: Lager ordren under låsene (lager, frist, rabatt, én bestilling per dropp)
  B->>S: Trekker beløpet
  B-->>K: Kvittering
```

- **Kortfeltet vises med en gang.** Betalingen hos Stripe lages først når kunden trykker, med summen hun så. Er summen endret, lages ingenting, og kassen viser den nye.
- **Serveren bestemmer kontoen, beløpet og andelen.** Medusas egne ruter for betalingsøkter er sperret for denne leverandøren, og den siste kontrollen før ordren lages, sjekker betalingen hos Stripe mot en ny utregning.
- **Stopper bestillingen** (utsolgt i siste sekund, droppet stengte, feil rabatt), kanselleres reservasjonen, og ingenting er trukket.
- **Lukker kunden fanen etter bankens kontroll,** fullfører hendelsen fra Stripe bestillingen (`POST /hooks/stripe`).
- **Feiler trekket etter at ordren er laget,** står ordren. En jobb prøver igjen hver time, og varsler Marte etter et døgn. En reservasjon varer i sju dager.
- **Et tillegg til en bestilling** går gjennom samme løp, som en egen betaling uten ny frakt.

## Apple Pay og Google Pay

Bygget 2026-12-28, etter at Vipps ble lagt bort. Bakgrunnen står i [sending.md](sending.md).

- **De er kort hos Stripe.** Kunden velger dem i kortfeltet, og resten er som for et kort som tastes inn: reservasjon, ordre, trekk, andel, refusjon og utbetaling.
- **De vises bare når telefonen eller nettleseren har dem.** Apple Pay i Safari på en Apple-enhet med kort i Wallet. Google Pay når kunden har et kort i Google-kontoen sin.
- **Domenet registreres på bondens konto av seg selv.** Betalingen lages på bondens konto, og Stripe viser bare Apple Pay og Google Pay på et domene som er registrert der. Når kontoen kan ta imot kort, registrerer `oppdaterKontostatusWorkflow` butikkens domene (`STOREFRONT_URL`) på den. Kontoer som var klare fra før, får det neste gang bonden åpner `/admin/utbetaling`, eller neste gang Stripe sender `account.updated`. Stripe ordner godkjenningen hos Apple.
- **Feiler registreringen, virker kortfeltet likevel.** Feilen står i loggen, og den prøves igjen neste gang statusen leses. Står domenet der uten at Apple eller Google har godtatt det, ber vi Stripe prøve på nytt, og loggen sier hva som mangler. Et domene noen har slått av i Stripes kontrollpanel, blir stående av.
- **Lokalt registreres ingenting,** for butikken er `http://localhost`, og Stripe krever https.
- **Hvilke betalingsmåter bøndene tar imot, bestemmer Marte ett sted:** i Stripes kontrollpanel under Settings, Connect, Payment methods, og oppsettet for tilkoblede kontoer. Bøndene arver det og kan ikke endre det. Apple Pay sto på. Google Pay ble slått på i sandboxen 2026-12-28. Det må gjøres én gang til med ekte nøkler.
- **Link er av i kortfeltet,** for den lagrer kortet hos Stripe.
- **Kvitteringen sier «Betalt med Apple Pay»** eller Google Pay, på skjermen og i e-posten, og e-posten om refusjon sier det samme. Sifrene vises ikke: Stripe oppgir både kortets og telefonens, og jeg har ikke sett hvilke som kommer.

Slik prøves det: på et registrert domene med https, i testmodus, med et ekte kort i Wallet eller i Google-kontoen. Stripe trekker ikke kortet i testmodus.

**Prøvd 2026-12-28,** lokalt mot Stripes sandbox, sett av hovedagenten:

| Prøvd | Sett |
|---|---|
| Statusen lest for en testbonde uten domene, med butikken satt til `https://blomsterkollektivet.no` | Domenet registrert på kontoen hennes. Hos Stripe: på, Apple Pay og Google Pay «active». Loggen sier det |
| Det samme én gang til | Ingenting nytt registrert, fortsatt ett domene |
| Kjøp med testkort etter at Apple Pay og Google Pay ble sluppet fram | Kvittering «Betalt med Visa som slutter på 4242». Hos Stripe: 304 kr trukket på bondens konto, andel 9 kr, bare kort, ingen e-postadresse |
| Avvist kort, og så et kort som virker, på samme side | «Kortet ble avvist, og ingenting er trukket.» Knappen kom tilbake, og det andre forsøket ga kvittering |
| Kvitteringen når betalingen er merket som Apple Pay (merket satt for hånd i databasen, så satt tilbake) | «Betalt med Apple Pay» på norsk, svensk, dansk og engelsk. Kvitteringen på e-post sier «med Apple Pay» og ingen sifre, og refusjonen «Til kortet: Apple Pay» |
| Google Pay slått på for bøndenes kontoer i Stripes kontrollpanel (sandbox) | En testbonde som ikke var rørt, fikk Google Pay tilgjengelig |
| Lagt ut, og kjøp med testkort på `blomsterkollektivet.no` i prøvedroppet ([drift.md](drift.md), «Prøvedroppet på tjeneren») | Kvittering «Betalt med Visa som slutter på 4242». Hos Stripe: 304 kr, andel 9 kr. Hendelsen fra Stripe svarte 200, og kvitteringen og bondens e-post ble sendt |

En agent som ikke hadde bygget noe, leste endringen etter feil med penger og tillit, og fant ingen. Den fant at et domene som alt sto der, aldri ble sjekket igjen, at «Venter på banken» kunne stå på knappen mens arket til Apple Pay var åpent, og at «Sjekk tallene» ikke passer når kunden ikke har tastet noe. Alle tre er rettet. Kortflyten og den nye teksten er prøvd på nytt i nettleseren. Arket til Apple Pay, og et domene Apple ikke godtar, kan ikke prøves her.

**Ikke prøvd:**

- **En betaling med Apple Pay eller Google Pay.** Marte sendte 2026-12-29 et skjermbilde fra iPhone: Apple Pay står som eget valg ved siden av kort i kassen på `blomsterkollektivet.no`. Betalingen var ikke gjennomført da jeg så etter hos Stripe. Google Pay er ikke sett på noen telefon.
- **Om lommeboken sender kundens e-post til bondens konto hos Stripe.** Personvernteksten lover at bonden ikke får den. Sjekkes på den første betalingen med Apple Pay og Google Pay (`billing_details.email` hos Stripe).
- **Registreringen med ekte nøkler.** Sandboxen godtok også et domene som ikke finnes, så den sier lite om hva Apple krever i ekte modus.
- **Bønder som var klare før dette.** Det finnes ingen i drift. De får domenet neste gang statusen leses.

## Bonden kobler til og får utbetalt

- **Koble til** på `/admin/utbetaling`. Vi lager kontoen hos Stripe (Accounts v2, med Stripes enkle oversikt, der Stripe tar gebyret og bærer tapsansvaret), setter utbetalingen til manuell, og sender henne til Stripes skjema. Hun trenger foretaket, kontonummeret og legitimasjon. Navnet hennes settes som tekst på kundens kontoutskrift.
- **Kassen tar ikke imot betaling** før Stripe har godkjent kontoen (`betaling_klar` på bonden).
- **Utbetaling:** når en bestilling er merket sendt, betales det bonden sitter igjen med for den, ut til bankkontoen hennes. Tallene hentes fra Stripe. Én utbetaling per bonde per kjøring, aldri mer enn det som er tilgjengelig, og en daglig jobb tar det som ikke gikk. Pengene fra et kortkjøp er ikke tilgjengelige før etter noen dager.
- **Etter 85 dager** betales pengene ut selv om pakken ikke er sendt, fordi Stripe ikke kan holde dem lenger enn 90 dager. Marte får varsel.
- **Et krasj midt i en utbetaling** gir aldri to utbetalinger: ordrene merkes med en nøkkel før utbetalingen lages, og samme nøkkel sendes til Stripe.
- **Refusjon** gjøres av bonden fra bestillingene i droppet («Betal tilbake», hel eller delvis, fra 2026-12-29), eller av Marte i Medusa-admin. Begge går samme vei (Medusas refusjonsflyt og `refundPayment` i leverandøren) rett til Stripe, også etter at pengene er utbetalt. Har bonden ikke nok på saldoen, venter refusjonen hos Stripe, og feiler den, får Marte varsel. Kunden kan ikke avbestille selv ennå.
  - **Bare bondens egne kortbetalinger:** droppet må være hennes og betalingen må ligge på hennes konto hos Stripe. Andre får «fant ikke bestillingen». Ruten er `POST /store/bonde/ordre/:id/refusjon` (`apps/backend/src/workflows/ordre/refusjon.ts`, reglene i `src/lib/refusjon.ts`).
  - **To trykk gir én refusjon:** skjemaet lager en nøkkel per trykk, og den er refusjonens nøkkel i Medusa og hos Stripe. Vet vi ikke om pengene gikk (ikke noe svar), låses beløpet i skjemaet, og neste trykk er det samme trykket.
  - **Sperre mot Stripe:** før en ny refusjon leses betalingen hos Stripe. Har Stripe betalt tilbake mer enn Medusa har ført (noen har refundert rett hos Stripe, eller et forsøk gikk uten at vi fikk svaret), stoppes refusjonen, og det står i loggen («Må ryddes for hånd»). Derfor skal refusjon ikke gjøres i Stripes eget dashbord.
  - **Betalt helt tilbake er «refundert»:** bestillingen går ut av plukk- og pakkelisten, og kunden ser «Refundert». Medusa lar betalingen stå som `completed`, så statusen regnes av beløpene (`statusFor` i `src/lib/ordre.ts`). Pluggene legges ikke ut for salg igjen: det gjør bare en avbestilling.
- **Ingen andel («Ingen andel» i Medusa-admin, fra 2026-12-29):** administrator kan frita en bonde på kortet hennes under Bønder. Da er andelen vår 0 % og 0 kr uansett nivå, til krysset tas bort (`abonnement.uten_andel`, `andeler` i `src/lib/niva.ts`). Stripes eget gebyr trekkes fra bonden som før. En betaling uten andel refunderes uten `refund_application_fee`, for Stripe avviser refusjonen når feltet er med og det ikke finnes en andel (målt i sandkassen).

## Frister

| Felt | Navn | Betyr |
|---|---|---|
| `frist_at` | Bestillingsfrist | Fram til den er avbestilling gratis. Etter den er bestillinger bindende |
| `stenger_at` | Lukker for pakking | Siste tidspunkt det går an å bestille. Valgfri. Tom betyr at droppet stenger på bestillingsfristen |

- Mellom de to er droppet i **sluttsalg**: det som er igjen selges, og bestillingen er bindende med en gang.
- Ingen ny status. Regelen står ett sted: `kanBestilles` og `fase` i `apps/backend/src/lib/fase.ts`.
- Bestillingsfristen kan bare flyttes senere. «Lukker for pakking» kan flyttes begge veier, men aldri før fristen.
- Bonden kan fortsatt stenge selv med knappen.

## Rabattkoden

Mål: bonden blir kvitt rester, uten at noen kan avbestille og kjøpe det samme billigere.

- **Koden virker bare i sluttsalget.** Da kan ingen avbestille, så hullet er tettet uten særregler.
- Én aktiv kode per dropp, 5 til 70 %. En kode kan ikke endres, bare stoppes og erstattes.
- Bonden velger om den gjelder **alle**, eller **bare dem som alt har bestilt** (da som tillegg til bestillingen, uten ny frakt, og bestillingen må være lagt inn før koden ble laget).
- **Rabatten er på pluggene** som er med i mengderabatten. Ferdige pakker og frakt er ikke med.
- **Mengderabatten kommer i tillegg.** Medusa ganger prosentene: 300 kr med 10 % mengderabatt og 20 % kode blir 216 kr. Bondens kort viser det kunden ender på.
- **Rabatten ligger i Medusa,** som en kampanje ved siden av rabattrinnets. Stripe får sluttbeløpet. Stripes egne kuponger gjelder Stripes kasse og abonnementer, og brukes ikke.
- Koden kontrolleres hver gang brettet regnes ut, og til slutt før ordren lages. Stopper bonden koden, mister brettene den.

## Drift

- **Miljø, bare i backend:** `STRIPE_API_KEY`, `STRIPE_PUBLISHABLE_KEY` og `STRIPE_WEBHOOK_SECRET`. Uten den første er Stripe av. Butikken har ingen Stripe-nøkler: backend gir den publiserbare nøkkelen til kassen.
- **Webhook hos Stripe:** ett endepunkt for hendelser fra tilkoblede kontoer («Connect»), til `https://api.blomsterkollektivet.no/hooks/stripe`, med hendelsene `payment_intent.amount_capturable_updated`, `payment_intent.payment_failed`, `account.updated`, `payout.failed`, `payout.canceled`, `charge.dispute.created` og `refund.failed`. Feiler behandlingen av en annen grunn enn reglene i droppet, svarer vi 500, og Stripe sender hendelsen på nytt.
- **Jobber:** `trekk-kortbetalinger` går hver time. Den trekker det som er reservert, reparerer kjøp som stoppet midt i (ordre uten lenke til droppet eller uten betaling), kansellerer reservasjoner som er eldre enn en time og aldri ble en ordre, og varsler Marte om det den ikke klarer. `utbetal-alle` går hver morgen og betaler ut for sendte bestillinger.
- **Grenser mot misbruk:** `/betaling` tar 30 forsøk i timen per avsender og 15 per brett, `/kasse` 60 og 30, og `/rabattkode` 20 og 10. Etter fem avviste kort på samme betaling kanselleres den. Tellerne ligger i minnet og nullstilles når backend starter på nytt.
- **På `bk-1` siden 2026-12-23:** Stripes testnøkler, og et endepunkt hos Stripe i testmodus med hendelsene over. Ingen penger kan trekkes der før nøklene byttes.
- **Testmodus:** nøkler som begynner med `sk_test_` og `pk_test_`. Kassen, kvitteringen, e-postene og `/admin/utbetaling` sier «Testbetaling. Ingen penger trekkes.» Ekte kort blir avvist.
- **Lokalt:** `stripe listen --all-snapshot --forward-connect-to localhost:9000/hooks/stripe` gir hemmeligheten og sender hendelsene.
- **Lokalt med testnøklene:** nøklene ligger i Keychain (`stripe-test-secret-key` og `stripe-test-publishable-key`), ikke i `.env`. Backend startes med `STRIPE_API_KEY="$(security find-generic-password -a "$USER" -s stripe-test-secret-key -w)"` og den publiserbare på samme måte. Første gang må regionen få leverandøren: `pnpm exec medusa exec ./src/migration-scripts/stripe-pa-regionen.ts`.
- **Den manuelle betalingen** (`BETALING_MANUELL=1`) er bare for lokal prøving uten Stripe, aldri i drift.

## Slå på ekte betaling

Dette kan bare Marte gjøre:

1. Bekreft foretaket (Løge Consulting AS) i Stripe-kontoen «Blomsterkollektivet», og slå på Connect i ekte modus.
2. Lag de ekte nøklene, og et webhook-endepunkt for Connect som over.
3. Bytt de tre verdiene i `/opt/bk/.env` på tjeneren, og start Medusa på nytt (`docker compose up -d medusa`). Regionen har alt leverandøren.
4. Hver bonde kobler til på nytt i ekte modus. Kontoene fra testmodus følger ikke med.
5. Slå på Google Pay for tilkoblede kontoer i ekte modus: Settings, Connect, Payment methods, oppsettet for tilkoblede kontoer, Google Pay «On by default», og «Review changes». **Gjort 2026-12-29** i den ekte kontoen, på Martes ønske, og lest tilbake: Google Pay og Apple Pay står «On by default».

**Slik sto den ekte kontoen 2026-12-29** (sett i Stripes kontrollpanel, ingenting annet er endret):

- **Fylt ut av agenten samme dag, på Martes ønske:** «Business information» (bransje «Other merchandise», og en beskrivelse på engelsk som sier at det er en markedsplass, at bøndene er selgere med direkte betaling, at kunden betaler ved forhåndsbestilling og at plantene sendes i sesongen, og at vi tar 2–4 %), og «Statement descriptor» (`BLOMSTERKOLLEKTIVET`). Begge kan rettes under Settings, Business.
- **«Public details» er lagret** etter at Marte ga telefonnummeret: adressen fra Brønnøysund (Eilert Sundts gate 17, 4010 Stavanger), `hei@blomsterkollektivet.no`, og lenker til `/om-oss`, `/personvern` og `/vilkar`. Nummeret vises ikke på kvitteringer og fakturaer (krysset er tatt bort, kan slås på igjen). Stripe sier at det alltid står på kundens kontoutskrift.
- **Står igjen for Marte i punkt 1:** «Account representative» (navn som i legitimasjonen, e-post, fødselsdato, hjemmeadresse, telefon, og så legitimasjon) og bankkonto. Bare «Account representative» står som «Incomplete» under Settings, Business.
- **Punkt 2 er låst:** Connect-oppsettet i ekte modus åpner først når kontoen er aktivert («You can use this feature in your live account after you activate your products»).
- Det finnes en publiserbar nøkkel, men ingen hemmelig nøkkel og ingen webhook. Å lage en hemmelig nøkkel krever Touch ID eller sikkerhetsnøkkel, så det må Marte gjøre. Butikken trenger «Full access»: den oppretter bøndenes kontoer og betaler ut, og det er unntatt i «Full access, except sensitive operations».
- Nøklene på tjeneren er fortsatt sandkassens, og prøvedroppet på domenet bruker dem. De byttes ikke før Marte sier fra.
- Marte lager den hemmelige nøkkelen selv (Touch ID) og legger den i nøkkelringen som `bk-stripe-live-secret`. Webhooken lages så med API-et, så hemmeligheten går rett i nøkkelringen uten å vises. En agent som henter en hemmelighet gjennom nettleseren, må skjule dialogen først: verktøyet skriver ellers ut teksten i dialoger som åpner seg.

Før det bør en jurist eller regnskapsfører lese kjøpsvilkårene og kvitteringen (se [vilkar.md](vilkar.md) og [epost.md](epost.md)).

## Gjennomgangen før dette ble lagt ut

To agenter som ikke hadde bygget noe, leste hele endringen 2026-12-23: én etter feil med penger, én etter sikkerhetshull. Ingen av dem fant en vei der kunden styrer kontoen, beløpet eller andelen. Dette fant de, og alt er rettet og prøvd på nytt:

| Funn | Rettet slik |
|---|---|
| Kunden kunne skrive opplysninger på brettet gjennom en av Medusas egne ruter, og de fulgte med til ordren. En ordre kunne slik merkes som alt utbetalt, eller få feil frist og selger på kvitteringen | Ruten nekter å skrive på et brett, og ordren arver bare en fast liste med felt. Selger, fase, frist og nøkkelen til kvitteringen settes alltid av serveren |
| Utbetalingen kunne gå ut to ganger hvis én kjøring varte lenger enn låsen | En kjøring tar høyst 100 ordre, merker dem før tallene leses hos Stripe, og fjerner bare sin egen merking |
| Et kjøp som stoppet etter at ordren var laget, ble aldri reparert | Hendelsen fra Stripe og jobben hver time fullfører det: lenker ordren til droppet, godkjenner og trekker |
| Hendelsen fra Stripe svarte «ok» også når fullføringen feilet, så Stripe ikke prøvde igjen | Bare brudd på reglene i droppet gir «ok». Alt annet gir 500. En feil mot Stripe blir ikke lenger tolket som «betalingen stemmer ikke» |
| En ordre med tvist ble aldri betalt ut, heller ikke etter at tvisten var vunnet | Holdes mens tvisten er åpen, betales ut når den er vunnet, og aldri når den er tapt |
| En stoppet rabattkode ga gammel sum og samme feil om igjen i kassen | Kassen retter kodene når den leses og før betalingen startes. Kunden får «Summen er endret» med ny sum |
| Rapporten til bøndene regnet andelen med dagens nivå, ikke det Stripe faktisk tok | Rapporten bruker andelen som fulgte hver betaling, minus det som gikk tilbake ved refusjon |
| Endringer i brettet tok ikke låsen kassen holder | De tar samme lås, og et kjøpt brett kan ikke endres |
| Kundens e-post ble sendt til bondens konto hos Stripe, mens personvernteksten lover at bonden ikke får den | E-posten sendes ikke lenger. Stripe får navn og adresse, som bonden uansett får på pakkelisten |
| Vilkårene sa at betalingsløsning ikke var valgt | Kjøpsvilkårene, personvernerklæringen og vilkårene for bønder sier det som er bygget ([vilkar.md](vilkar.md)) |
| Ingen grense på forsøk i betalingen og på rabattkoden | Grensene under «Drift» |
| Bondens konto kunne bli klar for betaling før manuell utbetaling var bekreftet | Kontoen er først klar når Stripe bekrefter at utbetalingen er manuell |

Ikke prøvd mot Stripe, bare i enhetstester: tvist, en utbetalingskjøring som varer lenger enn fem minutter, og at en reservasjon blir stående når Stripe ikke svarer.

## Ikke bygget

- Avbestillingsknapp for kunden.
- Refusjoner gjort rett hos Stripe føres ikke i Medusa. Butikken lytter ikke på dem, men stopper nye refusjoner på bestillingen til det er ryddet.
- En grense for hvor mange refusjoner en bonde kan gjøre på én bestilling. Hver refusjon sender e-post til kunden.
- En bestilling som er betalt helt tilbake, regnes fortsatt som betalt for vurderinger og for «Tre dager igjen» (`src/lib/vurdering.ts`, `src/lib/folging.ts`).
- «Ingen andel» for en medbonde i en annen bondes dropp. Andelen følger hovedbonden.
- Betaling for kurs, selvplukk og hendelser. Retningen står i [kassedesign.md](kassedesign.md).
- Vipps og Klarna.
- Én betaling per bonde når kurven har varer fra flere, og «Hent selv» ([sending.md](sending.md)).
- Utbetaling i to trinn (en del med en gang til innkjøp).
- Medbondens del rett fra Stripe. Hovedbonden får alt, og de gjør opp seg imellom ([forste-dropp-betaling.md](forste-dropp-betaling.md)).
- Den faste avgiften på 200 kr per dropp på Gratis, og abonnementet trukket fra salget.
- Faktura og e-faktura.

## Prøvd

Lokalt mot Stripes sandbox 2026-12-23. Det som står her, er sett av hovedagenten selv i nettleser eller hos Stripe. Det byggerne har prøvd i tillegg, står i loggen ([README.md](README.md)).

| Prøvd | Sett |
|---|---|
| Kjøp med norsk testkort | Kvittering «Betalt med Visa som slutter på 0007». Hos Stripe: 506,50 kr trukket på bondens konto, andel 17,10 kr, bare kort tillatt |
| Brettet endret etter et første forsøk | Den gamle betalingen ble kansellert hos Stripe, og en ny laget med riktig sum |
| Avvist kort | «Kortet ble avvist, og ingenting er trukket.» Ingen ordre |
| Bankens kontroll (3D Secure) | Hele veien til kvitteringen, som et tillegg til bestillingen |
| Fanen lukket rett etter bankens kontroll | Ordren laget av hendelsen fra Stripe, og beløpet trukket |
| Kjøp på svensk på 390 px | Kortfeltet og kvitteringen på svensk, ingen vannrett rulling |
| Kjøp i sluttsalget med rabattkode (etter rettingene) | Bonden laget koden i kortet sitt. Kunden fikk den fra lenken, 9 plugger: 675 kr, 5 % mengderabatt og 15 % kode, 624,06 kr med frakt. Hos Stripe: 624,06 kr trukket, andel 21,80 kr (4 % av 545,06 kr), koden fulgte med, ingen e-postadresse |
| Kode «bare dem som alt har bestilt» | En gjest ble avvist med forklaring. Kunden med bestilling fikk 10 % på tillegget, 0 kr frakt og mengderabatt for 12 plugger. Andel 7,29 kr av 182,25 kr |
| Kvittering med to ulike koder (bestilling og tillegg) | Hver kode på sin linje, og mengderabatten for seg. Dette var feil først: den første koden ble vist som mengderabatt. Rettet av hovedagenten |
| Skrive på brettet utenom kassen | 400 fra Medusas rute. Medusas egen fullføring 403, og egen betalingsøkt 400 |
| Hendelse uten gyldig signatur | 400 |
| Bonden kobler til | Blom i Vase gjennom Stripes skjema, godkjent. Manuell utbetaling og eget navn på kontoutskriften (sett av byggeren) |
| Utbetaling | Én utbetaling per sendt ordre, ingen ny ved neste kjøring, og begge krasjprøvene (sett av byggeren, med konstruerte ordre) |
