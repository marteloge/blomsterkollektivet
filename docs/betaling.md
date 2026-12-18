# Betaling ved forhåndsbestilling

Status 2026-12-16: undersøkt, ikke avgjort. Dere vil bruke Vipps og ta betalt ved bestilling. Vipps' vilkår krever skriftlig tillatelse for det. Dette er ikke juridisk rådgivning.

Retning fra Marte 2026-12-11: den bonden som har slippet er selger og får betalingen på sitt eget Vipps-salgssted. For Scoop er det Fjola. Se [blomsterbonder.md](blomsterbonder.md).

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
