# Betaling ved forhåndsbestilling

**Stripe Connect er valgt** (Marte 2026-12-21), og kortbetalingen er bygget 2026-12-23, se [betaling-i-kassen.md](betaling-i-kassen.md). Sammenligningen under står som den ble skrevet.

Status 2026-12-16: undersøkt, ikke avgjort. Dere vil bruke Vipps og ta betalt ved bestilling. Vipps' vilkår krever skriftlig tillatelse for det. Dette er ikke juridisk rådgivning.

**Avgjort 2026-12-23 (Marte):** vi tar betalt med en gang kunden bestiller. Vipps snakker vi med når de kan levere noe til oss. Kassen må si tydelig at beløpet trekkes nå, og når plantene sendes.

**Avgjort 2026-12-28 (Marte):** Vipps legges bort inntil videre, fordi det tar for lang tid. Vi går med Stripe og kort. Se [betaling-i-kassen.md](betaling-i-kassen.md).

Retning fra Marte 2026-12-11: den bonden som har slippet er selger og får betalingen på sitt eget Vipps-salgssted. For Scoop er det Fjola. Se [blomsterbonder.md](blomsterbonder.md).

Valg av betalingsløsning, utbetaling til bøndene og Norden er undersøkt 2026-12-21 i [betalingslosning.md](betalingslosning.md).

## Kort

- **Butikkene gjør det ulikt.** Noen trekker beløpet ved bestilling og sier det rett ut. Andre bruker standardvilkårene, der betalingen kreves når varen sendes.
- **Vipps sier nei som utgangspunkt.** Beløpet skal ikke trekkes før varen er klar til sending, og forskudd krever skriftlig tillatelse fra Vipps.
- **En reservasjon holder ikke til april.** Bankene slipper den etter 5 til 30 dager.
- **Forbrukerreglene åpner for forskudd** når selgeren har et særskilt behov og kunden får klar beskjed. Likviditet er ikke nok.
- **Anbefaling:** spør Vipps om tillatelse til forskudd for forhåndsbestilte planter. Får dere nei, sender dere betalingsforespørsel når pluggene er på vei, eller tar kort ved siden av Vipps.

## Ønske

Trekke beløpet med en gang kunden bestiller. Grunn: plantene bestilles inn fra Nederland før de er solgt, de kan ikke lagres, og de kan ikke selges til andre hvis kunden ikke betaler i april.

## Hvordan andre gjør det

Lest 2026-12-16. De tre første har jeg kontrollert selv. De tre siste er fra et eget søk og ikke kontrollert av meg.

| Butikk | Plattform | Når trekkes beløpet | Hva vilkårene sier |
|---|---|---|---|
| Syverud Gaard | Mystore | Ikke oppgitt | Standardvilkårene: «Selgeren kan kreve betaling for varen fra det tidspunkt den blir sendt». Kort kan reserveres i inntil 4 dager. Forhåndsbestilling av knoller og løk, utsending fra uke 13 |
| Fearless Flower Farmers, Sverige | Wix | Ved bestilling | «När du gör ett förköp betalar du för din beställning i förväg, innan varorna levereras till dig.» De selger Scoop-plugger slik |
| Plukkselv | Shopify | Ved bestilling med Vipps og kort, ved sending med Klarna-faktura | Ved forhåndsordre trekkes beløpet «alltid før utsending» med Vipps eller kort |
| Florea Garden | Shopify | Ved bestilling | «Du bestiller og betaler nå, og vi sender varen så snart den er på lager.» |
| Hageglede | Egen butikk | Ved sending | «Beløpet reserveres når du legger inn bestillingen, men du belastes først når varene sendes» |
| Botanisk Verden | Mystore | Ikke oppgitt | Standardvilkårene. Pluggplanter forhåndsselges fra februar og leveres etter påske |

Syverud Gaard har Vipps- og Klarna-logo i bunnteksten. Når Vipps faktisk trekker beløpet hos dem, står ikke noe sted, og jeg har ikke gjort et testkjøp. Vilkårene deres sier altså betaling ved sending, selv om varene bestilles måneder før.

Alle de norske butikkene skriver at planter, løk og knoller ikke har angrerett.

## Hva Vipps sier

Kontrollert 2026-12-16.

| Tema | Hva som står | Kilde |
|---|---|---|
| Når beløpet kan trekkes | «you must not capture a payment until the product or service is ready to be delivered to the customer» | Utviklerdokumentasjonen, «Reserve and capture» |
| Forskudd | Selgeren kan bare ta betalt for varer som leveres «before or immediately after the payment», med mindre Vipps har gitt skriftlig tillatelse | Vilkår for bedrifter |
| Reservasjon | Fristene er yttergrenser, ikke garantier. Banken kan slippe reservasjonen tidligere | «Reserve and capture» |
| Direkte trekk | Ment for varer som leveres med en gang, for eksempel digitale tjenester. Krever egen godkjenning | «Reserve and capture» |

Fra søket, ikke kontrollert av meg:

- Visa slipper reservasjonen etter 5 til 7 dager, BankAxept etter 7 og Mastercard etter 30.
- Vipps i Shopify og WooCommerce trekker beløpet først når ordren settes til fullført, eller når butikken trekker manuelt.
- Sent trekk for varer som leveres senere finnes som ordning i Danmark og Finland, ikke i Norge.

## Hva forbrukerreglene sier

- **Forskudd.** Forbrukertilsynets veileder til standardvilkårene, punkt 5: trekkes beløpet før varen sendes, er det forskuddsbetaling. Selgeren må ha et særskilt behov, for eksempel ved tilvirkningskjøp. Likviditetsbehov regnes ikke. Kunden må få klar beskjed i bestillingsprosessen. Veilederen er merket som ikke oppdatert.
- **Når kunden må betale.** Forbrukerkjøpsloven § 38: kunden har ikke plikt til å betale før varen er levert, hvis ikke noe annet er avtalt.
- **Avbestilling.** Forbrukerkjøpsloven § 41: kunden kan avbestille før levering. Selgeren kan da kreve erstatning for tapet, ikke hele beløpet.
- **Angrerett.** Angrerettloven § 22 b unntar varer som forringes raskt. Butikkene bruker det for planter. Jeg fant ingen norsk myndighet som sier at levende planter er dekket. Forbrukertilsynet nevner ferske matvarer og avskårne blomster. Danske myndigheter mener planter ikke generelt kan unntas.

§ 38 og § 41 er fra søket og ikke lest av meg.

## Alternativer

| Alternativ | Fordel | Ulempe |
|---|---|---|
| A. Vipps med tillatelse til forskudd | Det dere ønsker. Sikre bestillinger og enkelt for kunden | Krever skriftlig ja fra Vipps. Ukjent om de gir det |
| B. Bestilling nå, Vipps-forespørsel ved sending | Innenfor reglene uten tillatelse | Noen betaler ikke i april. Da står dere med plugger som ikke kan selges videre |
| C. Kort ved siden av Vipps, trukket ved bestilling | Svenskene gjør det slik | En betalingsløsning til. Forbrukerreglene om forskudd gjelder like fullt |
| D. Trekk med Vipps ved bestilling uten å spørre | Slik flere butikker ser ut til å gjøre | Brudd på Vipps' vilkår. Risiko for at avtalen stenges midt i salget |

Min anbefaling er A, med B som reserve. D fraråder jeg: hele salget går gjennom én Vipps-avtale, og den er Fjolas.

## Flere bønder i samme butikk: Vipps, Stripe eller Dintero

Marte 2026-12-20: er det lettere med Stripe eller en annen løsning, så hver bonde har sin egen konto og salget er adskilt? Vipps tar vi etterpå. Undersøkt 2026-12-20 i kildene under. Ikke prøvd.

| | Vipps direkte | Stripe Connect | Dintero Split Payout |
|---|---|---|---|
| Pengene går til bonden | Ja, til hennes eget Vipps-salgssted | Ja, til hennes egen Stripe-konto | Ja, utbetalt til henne |
| Vår andel trekkes av seg selv | **Nei.** Vipps deler ikke en betaling, så vi må fakturere bonden etterpå | **Ja,** som et gebyr på hver betaling (`application_fee_amount`) | **Ja,** med regler for deling |
| Det bonden må gjøre | Ha foretak, inngå egen avtale med Vipps, og gi oss tilgang | Fylle ut Stripes skjema gjennom en lenke fra oss. Stripe sjekker hvem hun er | Fylle ut Dinteros skjema gjennom en invitasjon fra oss. Dintero sjekker hvem hun er |
| Vipps for kunden | Ja | Ja, men som forhåndsversjon («public preview»), og bare engangsbetalinger | Ja |
| Kort, Apple Pay og Google Pay | Kort via Vipps | Ja | Ja |
| Pris for bonden per betaling | Rundt 2,5–3 % og 1 kr | Kort: 2,4 % og 2 kr. Vipps: kortprisen og et Vipps-tillegg som ikke er oppgitt | Ikke oppgitt. Må spørres |
| Kostnad for oss | Ingen | Ingen, når Stripe tar betalt direkte fra bøndene | Ikke oppgitt |
| Bygging i Medusa | En egen betalingsleverandør, skrevet fra bunnen | Medusa har en Stripe-leverandør. Den må utvides med bondens konto og gebyret vårt | En egen betalingsleverandør |
| Forskudd og trekk ved sending | Krever skriftlig tillatelse fra Vipps | Vipps i Stripe har ikke forlenget reservasjon. Et kort kan bare holdes noen dager før trekket. Om forskudd er lov, må spørres | Må spørres |

**Norden** (Marte 2026-12-20): skal vi til Sverige og Danmark, må betalingen ha Swish og MobilePay. Stripe og Dintero har begge, Vipps direkte bare Vipps. Se [norden.md](norden.md).

**Det som er lettest:** Stripe Connect, av tre grunner.

1. **Andelen vår trekkes av seg selv.** Vi slipper å fakturere hver bonde hver måned. Det fjerner den største jobben i regnskapet, og risikoen for at en bonde ikke betaler.
2. **Bonden registrerer seg med et skjema fra Stripe.** Hun trenger ingen egen avtale med Vipps først. Det gjør det lettere for små bønder å komme i gang. Om et enkeltpersonforetak eller en privatperson kan være med, er ikke sjekket.
3. **Medusa har allerede Stripe.** Det vi bygger, er en utvidelse og ikke en ny leverandør.

**Det som taler imot:**
- Vipps i Stripe er en forhåndsversjon.
- Kortprisen er litt høyere enn hos Vipps, og Vipps-tillegget er ikke oppgitt.
- Stripe tar ikke BankAxept. Slike kort trekkes som Visa eller Mastercard.

**Dintero** er norsk, er laget for markedsplasser med Vipps, og deler betalingen. Prisene er ikke offentlige, så den må vi spørre.

**Betaling på marked og i gårdsbutikken** (Marte 2026-12-20: Dintero har betaling ved oppmøte, perfekt for marked?). Lest på [Dintero: in-person payments](https://www.dintero.com/no/produkter/ipp) 2026-12-20:
- **To måter å betale på.** Kort på en terminal som leies fra Dintero. Eller Vipps, MobilePay og Klarna på kundens egen telefon, ved at hun skanner en QR-kode eller trykker på en lenke på SMS. Den andre måten trenger ingen terminal, bare bondens telefon.
- **Salget går til riktig selger.** API-et har et felt for hvem utbetalingen skal til (`payout_destination_id`). Salget på markedet havner da hos bonden, i samme oversikt som salget på nett.
- **Men det er tidlig.** Dintero skriver at produktet er i en tidlig fase, og at de kobler på pilotkunder. Prisene og leien for terminalen avtales, og er ikke oppgitt.
- **Det endrer et løfte.** I dag står det at vi tar 0 kr av det bonden selger på markedet. Går markedet gjennom oss, er det fortsatt mulig å ta 0 kr. Gevinsten er da noe annet enn penger:
  - Bonden får salget på nett og på markedet i én oversikt.
  - Kvitteringen på telefonen kan ha «Følg Blomster i Byen». Da blir kunden fra markedet en følger, og det er det vi har mest bruk for.
- **Hva bøndene bruker i dag** er ikke undersøkt. Det er trolig Vippsnummer med QR, SumUp eller Zettle. Det må vi spørre dem om før vi bygger noe.

Det er et godt argument for å spørre Dintero om pris på begge delene samtidig: nett med deling, og salg på marked.

**Slik det bygges med Stripe Connect:**
- Hver bonde får en tilkoblet konto. Kontoen lagres på bonden (`stripe_konto_id`).
- Betalingen lages direkte på bondens konto. Da er det hun som selger, og navnet hennes står i Vipps og på kontoutskriften. Gebyret vårt er andelen for nivået hennes (4, 3 eller 2 %). Med Gratis kommer 200 kr per dropp i tillegg, trukket fra de første salgene i droppet.
- Et dropp har én bonde og én handlekurv (koblingen `dropp-brett`), så det blir aldri én betaling til flere bønder.
- Refusjon går fra bondens konto. Gebyret vårt kan tas tilbake samtidig.

**Neste steg:** Lage en prøve i Stripe sin testmodus, med to bønder og ett dropp hver, før vi snakker med Vipps. Og be Dintero om pris. Begge koster ingenting.

Kilder:
- [Stripe: Vipps](https://docs.stripe.com/payments/vipps): Connect er støttet, men ikke forlenget reservasjon.
- [Stripe: priser i Norge](https://stripe.com/en-no/pricing): 2,4 % og 2 kr for norske og EU-kort. Connect er gratis for plattformen når Stripe tar betalt fra bøndene.
- [Stripe: gebyr på direkte betalinger](https://docs.stripe.com/connect/direct-charges).
- [Vipps: kan ikke dele betalinger](https://vippsas.github.io/vipps-developer-docs/docs/faqs/users-and-payments-faq).
- [Dintero Split Payout](https://www.dintero.com/no/produkter/split-payout).

## Hva dere bør skrive til Vipps

- Vi selger pluggplanter som forhåndsbestilles i januar til mars og sendes i april.
- Plantene bestilles inn fra gartneriet i Nederland før de er solgt. De kan ikke lagres og ikke selges til andre hvis kunden uteblir.
- Vi ønsker å trekke beløpet ved bestilling. Kunden får klar beskjed om det før hun betaler, og pengene tilbake hvis vi ikke kan levere.
- Gir dere skriftlig tillatelse til det, og hva krever dere av oss?

## Hvis beløpet trekkes ved bestilling

- Si det rett ved betalingsknappen: at beløpet trekkes nå, og at plantene sendes i april.
- Full refusjon hvis en sort ikke kan leveres.
- Skriv i vilkårene hva som skjer hvis kunden avbestiller før sending.

## Må avklares

- Vipps: gir de tillatelse til forskudd?
- Regnskapsfører eller jurist: holder begrunnelsen som særskilt behov?
- Angrerett: gjelder unntaket for levende pluggplanter? Skriver dere at det ikke er angrerett, bør dere ha spurt Forbrukertilsynet først.

## Kilder

Lest 2026-12-16.

- Vipps, «Reserve and capture»: `developer.vippsmobilepay.com/docs/knowledge-base/reserve-and-capture`
- Vipps, vilkår for bedrifter: `vippsmobilepay.com/en-NO/terms-and-conditions`
- Forbrukertilsynet, veiledning til standard salgsbetingelser: `forbrukertilsynet.no/lov-og-rett/veiledninger-og-retningslinjer/veiledning-standard-salgsbetingelser-forbrukerkjop-varer-internett`
- Syverud Gaard, vilkår og informasjon: `syverudgaard.no/pages/conditions`, `syverudgaard.no/pages/info`
- Fearless Flower Farmers, köpvillkor: `fearlessflowerfarmers.com/shipping-returns`
- Fra søket, ikke kontrollert av meg: `plukkselv.no/policies/terms-of-service`, `floreagarden.com`, `hageglede.no/payments`, `botaniskverden.no/pages/conditions`, forbrukerkjøpsloven § 38 og § 41 på `lovdata.no`
