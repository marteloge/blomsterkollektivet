# Betaling og utbetaling: løsning for Norge og Norden

**Bygget 2026-12-23, se [betaling-i-kassen.md](betaling-i-kassen.md).** Valgt er oppsett A under «Oppsettet i Stripe»: betalingen lages på bondens konto («direct charges»), ikke forslag B. Det viste seg at A også kan holde pengene til pakken er sendt, med manuell utbetaling. Resten av dokumentet står som undersøkelsen ble skrevet.

Status 2026-12-21: undersøkt, ikke bygget. Ingen leverandør er kontaktet, og ingenting er prøvd i en testkonto. Dette er ikke juridisk eller skattefaglig rådgivning.

Bestemt av Marte 2026-12-21: vi bygger på Stripe Connect. Andelen vår trekkes fra bonden, og legges ikke på hos kunden. Hva som kan bygges med Stripe, funksjon for funksjon, står i [stripe-connect.md](stripe-connect.md). Vi bygger for Norge først, og faktura og e-faktura holdes utenfor inntil videre. Det som står om Norden og om faktura under, er til senere.

Notatet bygger videre på [betaling.md](betaling.md) (forskudd og Vipps) og [blomsterbonder.md](blomsterbonder.md) (bonden er selger). Prisene vi tar, står i [verdi-og-pris.md](verdi-og-pris.md). Frakt står i [frakt-og-levering.md](frakt-og-levering.md).

Dropp-arbeidet har notater fra 2026-12-20 som ikke er flettet inn i denne grenen ennå: `prismodell.md`, `norden.md`, `teknisk-plan.md` og et nytt avsnitt i `betaling.md` som sammenligner Vipps, Stripe og Dintero. Jeg har lest dem der de ligger, og dette notatet går videre fra dem.

## Det Marte ba om

2026-12-21: grundig research på betaling. Alt skal kunne gå gjennom oss, med utbetaling til bøndene. Se på hvordan vi fakturerer tjenestene og gebyrene våre. Løsningen bør dekke Norden fra starten.

Senere samme dag: vi trekker fra bonden. Hun vil finne ut av dette fort og få betalingen på plass, og ba meg se hva som egner seg best ut fra funksjonene våre.

## Kort

1. **Vi skal aldri ha kundens penger på vår egen konto.** Finanstilsynet kalte nettopp det ulovlig betalingstjeneste i Ski-VM-saken i 2025: arrangøren tok imot betaling for lokale matselgere og skulle betale dem videre. En lisensiert betalingstjeneste må ta imot pengene og betale bonden direkte.
2. **Tre løsninger kan dele en betaling mellom bonde og plattform:** Stripe Connect, Dintero Split Payout og Adyen for Platforms. Vipps direkte deler ikke betalinger. Adyen er for stor for oss nå.
3. **Anbefaling: bygg på Stripe Connect, og be Dintero om pris samtidig.** Stripe er den eneste som kan startes i dag uten avtale, har åpne priser og dekker Norge, Sverige, Danmark og Finland. Dintero er norsk, har Vipps i vanlig drift og passer modellen godt, men prisen er ikke offentlig, og Finland mangler.
4. **Bonden må stå som selger i hele løpet:** i kassen, på kvitteringen, på kontoutskriften og i oppsettet hos betalingstjenesten. Selger vi i eget navn, skylder vi mva av hele plantesalget, også for bønder under mva-grensen.
5. **Forhåndssalg avgjør mye.** En reservasjon på kort eller Vipps holder i 7 dager. Skal kunden betale i februar for planter i april, må beløpet trekkes ved bestilling. Da bør utbetalingen til bonden skje i to trinn: en del med en gang til innkjøp, resten når droppet er sendt.
6. **Andelen vår trekkes av seg selv på hver betaling.** Bonden får én faktura i måneden som viser salg, gebyr og utbetaling. Fra 1.1.2027 må den sendes som e-faktura (EHF) når bonden kan ta imot.
7. **Det er 25 % mva på alt vi tar betalt.** De fleste bøndene er under mva-grensen og får ikke fradrag. Prisene til bøndene bør derfor oppgis med mva.
8. **Norden går teknisk, men gir papirarbeid:** mva på gebyrene i hvert land, rapportering av selgerne til skattemyndighetene (DAC7) og en representant i EU. Det må løses før første svenske bonde, ikke før.
9. **Vi har kode å bygge på.** Nordic Lithium har en ferdig Vipps-modul for Medusa og en kobling til Fiken som lager fakturaer.

## Hva løsningen må kunne

| Krav | Hvorfor |
|---|---|
| Bonden er selger, og navnet hennes står i kassen og på kontoutskriften | Mva, forbrukeransvar og kortselskapenes regler. Se «Mva og hvem som er selger» |
| Pengene står hos en lisensiert betalingstjeneste, aldri hos oss | Betalingstjenestereglene. Se «Regler vi må følge» |
| Andelen vår trekkes på hver betaling | Ellers må vi fakturere og purre hver bonde |
| Bonden kommer i gang med et skjema, uten egen avtale med Vipps først | Små bønder, mange enkeltpersonforetak |
| Vipps og kort i Norge. Swish i Sverige. MobilePay i Danmark og Finland | Det kundene betaler med |
| Beløpet kan trekkes ved bestilling, uker før sending | Plantene bestilles inn før de er solgt |
| Utbetalingen kan holdes igjen til droppet er sendt | Kunden skal få pengene tilbake hvis bonden ikke leverer |
| Refusjon uten at bonden må gjøre noe i et annet system | Kundeservice |
| Abonnement (Pro og Premium) og tjenester kan tas betalt i samme system | Én avregning per bonde |

## Slik går pengene

```mermaid
flowchart LR
  K[Kunden] -->|betaler brettet| S[Betalingstjenesten]
  S -->|plantesalg og frakt, minus gebyrer| B[Bondens saldo hos betalingstjenesten]
  S -->|andelen vår| P[Vår saldo hos betalingstjenesten]
  B -->|første del straks, resten når droppet er sendt| BK[Bondens bankkonto]
  P --> VK[Vår bankkonto]
```

Et brett til 600 kr med 99 kr frakt, betalt med kort, og en andel på 5 % av plantesalget med mva:

| | Kroner |
|---|---|
| Kunden betaler | 699,00 |
| Betalingsgebyr til Stripe, 2,4 % og 2 kr | −18,78 |
| Andelen vår, 5 % av 600 kr | −30,00 |
| **Bonden får** | **650,22** |
| Av andelen vår er mva | 6,00 |
| Vi sitter igjen med, før Stripes avgift for utbetaling | 24,00 |

## Løsningene sammenlignet

Prisene er listepriser uten mva, lest 2026-12-21. Hva som er kontrollert av hvem, står under «Kilder».

| | Stripe Connect | Dintero Split Payout | Vipps direkte | Adyen for Platforms |
|---|---|---|---|---|
| Bonden kan være selger | Ja, med riktig oppsett | Ja, i «platform»-modellen. Dintero bestemmer modellen når vi blir kunde | Ja, hver bonde har egen avtale | Ja |
| Hvem holder pengene | Stripe (e-pengeforetak i Irland, gjelder i hele EØS) | Dintero (tillatelse fra Finanstilsynet) | Går rett til bondens konto | Adyen |
| Andelen vår trekkes av seg selv | Ja | Ja | **Nei.** Vi må fakturere bonden | Ja |
| Bønder i | Norge, Sverige, Danmark, Finland | Norge, Sverige, Danmark. **Finland er ikke nevnt** | Norge, Danmark, Finland. **Ikke Sverige** | Alle fire |
| Vipps | Ja, men som forhåndsversjon («public preview»). Bare engangsbetalinger | Ja | Ja | Ja |
| Swish, MobilePay, Klarna | Ja | Ja | Bare MobilePay | Ja |
| BankAxept | Nei, trekkes som Visa eller Mastercard | Ikke oppgitt | Ja, gjennom Vipps | Ikke sjekket |
| Bonden kommer i gang | Skjema fra Stripe gjennom en lenke fra oss. Enkeltpersonforetak registreres som person | Skjema og signering fra Dintero. Tar foretak og privatpersoner | Egen avtale med Vipps, med org.nr. og konto på samme org.nr. | Skjema. Tar foretak, enkeltpersonforetak og privatpersoner |
| Pris per betaling i Norge | Kort 2,4 % og 2 kr. Vipps 2,7 % og 3 kr (*verifiser*, se under) | Bare på tilbud. En eldre prisside sa rundt 1,75 % og 1 kr, pluss månedspris | 2,99 % og 1 kr | På tilbud, med minstefaktura |
| Fast kostnad for oss | 0 kr, eller 15 kr per aktiv bonde per måned og 0,25 % og 5 kr per utbetaling. Avhenger av oppsettet | Ikke oppgitt. Den eldre siden sa 195–995 kr i måneden og 29 kr per selger | 0 kr | Minstefaktura |
| Holde utbetaling til sending | Ja, opptil 90 dager, når vi har tapsansvaret | Utbetaling kan settes til «manuell» per selger. Grensen er ikke oppgitt | Nei | Ja |
| Betaling på marked | Kortleser fra 590 kr, 1,4 % og 1 kr. Ikke Vipps | Terminal i tidlig pilot. Vipps med QR-kode | Vippsnummer, 1,75 % | Ja |
| Abonnement fra bonden | Ja, også trukket fra saldoen hennes | Må spørres | Faste betalinger på vårt eget salgssted | Ja |
| I Medusa | Den ferdige Stripe-modulen har ikke Connect. Vi må skrive en egen, med den som mal | Egen modul fra bunnen | Modulen fra Nordic Lithium kan brukes, med bondens salgssted i stedet for ett fast | Egen modul |
| Kan prøves i dag | Ja, testkonto uten avtale | Testmiljø etter kontakt | Testmiljø finnes | Etter salgsmøte |

De andre som er sjekket:

- **Mollie** har deling, men der blir plattformen eier av betalingen, og Vipps er en betaversjon.
- **Nexi (Nets), Klarna, Svea, Walley og Qliro** har ingen løsning for deling som står offentlig.
- **PayPal** har deling, men ikke Vipps, Swish eller MobilePay.
- **Mangopay og Lemonway** er lommebokløsninger for større plattformer, med pris på tilbud.
- **Swish direkte** krever at hver svenske bonde har avtale med en svensk bank. Det ligner Vipps direkte.

Hva andre bruker: Finn «Fiks ferdig» bruker Adyen. Tradera har egen tillatelse. Tise bruker Stripe (fra søk, ikke kontrollert). REKO-ringene betaler bonden direkte med Vipps.

## Løsningene mot det vi har bygget

Her er hver funksjon som rører penger, slik den er bygget eller planlagt i dropp-arbeidet (`kasse.md`, `prismodell.md` og `teknisk-plan.md` der), mot de tre løsningene.

| Funksjon hos oss | Stripe Connect | Dintero Split Payout | Vipps direkte |
|---|---|---|---|
| **Andelen trekkes fra bonden på hver betaling** (bestemt) | Ja | Ja | **Nei.** Vi må fakturere og purre |
| Kassen: ett brett, én bonde som selger | Ja. Bondens navn står i Vipps-appen og på kontoutskriften | Ja, hvis Dintero setter oss som «platform». Det bestemmer de | Ja |
| Forhåndssalg: trekk ved bestilling, sending uker senere | Ja med kort. Med Vipps må Stripe svare | Dokumentasjonen sier at beløpet ikke skal trekkes før varen er levert. Må spørres | Krever skriftlig tillatelse fra Vipps |
| Utbetalingen holdes til bonden trykker «Merk som sendt» | Ja, opptil 90 dager | Utbetaling kan settes til manuell. Grensen er ikke oppgitt | **Nei.** Pengene går rett til bonden |
| Refusjon fra bondens bestillinger | Ja, pengene hentes tilbake fra saldoen hennes | Ja | Ja |
| Gratis, Pro og Premium: 5, 4 og 3 % (`andel_dropp` på abonnementet) | Ja, beløpet settes per betaling | Ja, beløpet settes per betaling | Bare på fakturaen etterpå |
| Abonnementet trekkes fra første salg | Ja | Trolig, med overføring mellom saldoer. Må spørres | Nei, egen faktura |
| Kurs og hendelser med betaling per plass | Som dropp | Som dropp | Som dropp, og andelen faktureres |
| Fraktetiketter og tjenester trukket fra saldoen | Ja | Trolig. Må spørres | Nei |
| Butikken på norsk, svensk, dansk og engelsk | Bønder i alle fire landene | Ikke Finland | Ikke Sverige |
| Vipps for norske kunder | Forhåndsversjon. Slås på i kontoen uten søknad | Vanlig drift | Vanlig drift |
| Stilker og oppdrag til butikker, på faktura | Faktura med 30 dager gjennom Billie, 3,5 % og 2,50 kr. Ikke bankbetaling i kroner, og ikke Vipps mellom bedrifter | Faktura gjennom partnere | Nei |
| Bonden kobler til fra admin | Skjema hos Stripe, åpnet med en lenke fra oss | Skjema og signering hos Dintero | Egen avtale med Vipps for hver bonde |
| Modul i Medusa | Egen, med Medusas Stripe-modul som mal. Den har ikke deling | Egen, fra bunnen | Egen, med modulen fra Nordic Lithium som mal |
| Prisen er kjent | Ja | Nei, bare på tilbud | Ja |
| Vi kan begynne å bygge | I dag, med en testkonto | Når konto, avtale om utbetaling og tilbud er på plass | Når Vipps har godkjent oss som partner |

Hva det betyr:

- **Vipps direkte faller ut som hovedløsning.** Når andelen skal trekkes fra bonden, må løsningen kunne dele betalingen. Det kan ikke Vipps.
- **Stripe og Dintero kan begge det vi trenger.** Forskjellen er ikke funksjoner, men hva som er kjent og hva som kan startes nå.
- **Stripe passer best når det skal gå fort.** Alt i tabellen er dokumentert, prisen er åpen, Finland er med, og vi trenger ingen avtale for å begynne. Det som er åpent, er Vipps: forhåndsversjon, og om forskudd er greit.
- **Dintero er best på Vipps og på faktura til butikker,** og trolig billigere på kort. Men pris, modell og forhåndssalg avhenger alle av svar vi ikke har.
- **Kassen er bygget slik at leverandøren kan byttes.** Den spør Medusa hvilke betalingsmåter som finnes, og hver leverandør er én fil i butikken og én modul i Medusa. Stripe nå stenger ikke for Dintero senere.

**Forslag: bygg på Stripe Connect nå.** Åpne med kort, Apple Pay og Google Pay. Slå på Vipps når Stripe har svart på om beløpet kan trekkes ved bestilling. Send spørsmålene til Dintero samme dag, så svaret ligger klart hvis Stripe sier nei.

Det bare Marte kan gjøre:

1. Lage en Stripe-konto. Testmodus trenger bare en e-postadresse. Ekte betalinger krever foretaket som skal eie plattformen, med org.nr. og bankkonto. Hvilket foretak det er, står ikke i notatene.
2. Legge testnøkkelen i nøkkelringen, så den ikke havner i en fil: `security add-generic-password -a "$USER" -s stripe-test-secret-key -w 'NØKKELEN' -U`
3. Sende spørsmålene til Stripe og Dintero. De står under «Spørsmål å sende». Spørsmål 2 og 3 til Stripe avgjør mest.

## Anbefaling

**Stripe Connect som hovedspor. Dintero som reelt alternativ. Vipps direkte som reserve.**

Hvorfor Stripe først:

1. **Norden.** Stripe er den eneste av de aktuelle som har bønder og betalingsmåter i alle fire landene. Sverige er det neste markedet (`norden.md`), og Finland følger med uten ny leverandør.
2. **Vi kan begynne i dag.** Testkonto uten avtale, åpne priser og dokumentasjon for alt vi trenger.
3. **Alt i ett system:** andelen vår, abonnementet, betaling på marked og refusjoner.

Det som taler imot:

- **Vipps hos Stripe er en forhåndsversjon.** Den kan endres, den kan ikke lagre betalingsmåten, og en reservasjon holder bare i 7 dager.
- **Vipps-prisen er uklar.** Prislisten sier 2,7 % og 3 kr. Dokumentasjonen sier kortpris pluss et tillegg som trekkes hver dag. Prissiden har en skjult merkelapp for Vipps som sier «0,3 % og 1 kr», og kortprisen pluss det gir akkurat 2,7 % og 3 kr. Det tyder på at 2,7 % og 3 kr er hele prisen. Stripe må bekrefte.
- **Kort er dyrere i Norge** enn hos Dintero, hvis den eldre Dintero-prisen fortsatt gjelder.
- **Stripe ser lang tid til levering som risiko.** De kan holde igjen en del av pengene som sikkerhet. Hvor mye er ikke oppgitt.

Regel for valget:

| Hvis | Så |
|---|---|
| Stripe bekrefter Vipps-prisen, og at forhåndssalg med utbetaling i to trinn er greit | Stripe |
| Stripe krever stor sikkerhet for forhåndssalg, eller Vipps via Stripe ikke kan trekkes ved bestilling | Dintero, hvis tilbudet er under rundt 500 kr i måneden i faste kostnader |
| Dintero er klart billigere per betaling, og Finland ikke haster | Dintero i Norge. Stripe kan fortsatt brukes i Finland senere |
| Ingen av dem godtar forhåndssalg slik vi vil ha det | Vipps direkte med tillatelse til forskudd, eller «bestill nå, betal ved sending», se under |

Bygg slik at det er lett å bytte: resten av koden kjenner bare «bondens betalingskonto», «andelen vår» og «utbetaling», ikke Stripe.

## Oppsettet i Stripe

Stripe har flere måter å dele en betaling på. To av dem gjør bonden til selger. Valget gjøres når bondens konto lages, og kan ikke endres på den kontoen etterpå.

| | A. Betalingen lages på bondens konto | B. Betalingen lages hos oss og sendes til bonden, på hennes vegne |
|---|---|---|
| Stripe kaller det | Direct charges | Destination charges med `on_behalf_of` |
| Hvem er selger | Bonden | Bonden |
| Navn på kundens kontoutskrift | Bondens | Bondens |
| Hvem tar tapet ved refusjon som ikke dekkes, eller tvist | Stripe, når Stripe også tar gebyret rett fra bonden | Vi |
| Hva koster det oss | Ingenting | 15 kr per bonde per måned hun får utbetalt, 0,25 % av utbetalt beløp og 5 kr per utbetaling. Rundt 80 kr for et dropp på 20 000 kr |
| Kan vi holde utbetalingen til droppet er sendt | Trolig ikke (*verifiser* med Stripe) | Ja, opptil 90 dager |
| Hvem refunderer kunden | Bonden, fra sin saldo | Vi, og vi henter pengene tilbake fra bondens saldo |
| Passer når | Bonden skal ha pengene med en gang, og vi ikke vil ha tapsansvar | Vi lover kunden pengene tilbake hvis bonden ikke leverer |

**Forslag: B.** Forhåndssalg måneder før levering er selve produktet, og da er det avgjørende at pengene står trygt til plantene er sendt. Det koster oss rundt 0,4 % av salget og et tapsansvar som er lite så lenge utbetalingen holdes.

To forbehold:

- **Mva på betalingsgebyret.** I B betaler vi Stripe og tar gebyret inn igjen fra bonden. Hvis det regnes som en del av tjenesten vår, blir det 25 % mva på betalingsgebyret også. I A får bonden gebyret rett fra Stripe uten mva. Spørsmål til regnskapsfører.
- **Går ikke B, er A godt nok for første sesong.** De første droppene er deres egne, og da er det ingen å beskytte kunden mot.

**Flere bønder i én betaling** (spurt av Marte 2026-12-21, fordi Dintero har deling mellom flere selgere): Stripe har det også. Det heter «separate charges and transfers»: betalingen lages hos oss, og vi overfører hver bondes del til kontoen hennes. Men da er vi selger overfor kortselskapet, og vårt navn står på kontoutskriften, fordi en betaling bare kan gjøres på vegne av én konto. Dintero har samme skille: i «platform»-modellen har hver betaling én selger, og i «marketplace»-modellen er markedsplassen selger. Vi trenger det ikke nå. Kassen har ett brett fra én bonde, og en kunde som handler fra to dropp, betaler to ganger. Blir felles handlekurv aktuelt, må spørsmålet om hvem som er selger tas opp på nytt, se «Mva og hvem som er selger».

**Hovedbonde og medbønder** (Marte 2026-12-21): et dropp har én hovedbonde med betaling. Andre bønder kan stå som medbønder, men det er hovedbonden som får pengene. Det er samme regel som i [blomsterbonder.md](blomsterbonder.md), «Et slipp har én ansvarlig», og den passer oppsettet over uten endringer:

- **Én betalingskonto per dropp:** hovedbondens. Hun er selger i kassen, på kvitteringen og på kontoutskriften.
- **Medbønder trenger ingen konto hos Stripe.** De er synlige på droppet, og ikke mer i betalingen.
- **Andelen vår følger hovedbondens nivå.**
- **Refusjon og reklamasjon er hovedbondens,** også for plugger en medbonde har dyrket.
- **Oppgjøret mellom dem skjer utenfor oss.** Vi kan lage grunnlaget: salg per sort og fordelingen, slik [batch-og-fordeling.md](batch-og-fordeling.md) beskriver. Den modulen er ikke bygget.
- **Hele salget teller som hovedbondens.** Et felles dropp kan derfor løfte henne over mva-grensen på 50 000 kr, selv om hver av dem alene er under. Det er min lesning, og det står som åpent spørsmål i [blomsterbonder.md](blomsterbonder.md). Spør regnskapsfører.
- **Det medbonden leverer til hovedbonden, er et salg mellom to bønder.** Om det trenger faktura, og hva det betyr for mva, er det samme åpne spørsmålet.

Skal medbonden senere få sin del rett fra betalingen, er det «flere bønder i én betaling» over, med det samme spørsmålet om hvem som er selger.

Kontoen settes opp slik (Stripes «Accounts v2»): bonden kan selge, kan motta overføringer fra oss og kan være kunde hos oss for abonnementet. Hun får Stripes enkle oversikt («Express»), der hun ser salg og utbetalinger. Stripe henter inn og sjekker opplysningene om henne.

## Forhåndssalg: når trekkes kunden, og når får bonden pengene

**En reservasjon holder ikke.** Kort og Vipps kan reserveres i 7 dager hos Stripe. Swish kan ikke reserveres i det hele tatt. Lengre reservasjon på kort finnes, men bare med en prisavtale vi ikke har.

| Måte | Hvordan | Fordel | Ulempe |
|---|---|---|---|
| **1. Trekk hele beløpet ved bestilling** | Vanlig betaling. Utbetalingen til bonden holdes | Det dere ønsker. Ingen som uteblir i april | Er forskudd. Krever klar beskjed i kassen. Vipps' vilkår kan stå i veien, se under |
| 2. Depositum nå, resten ved sending | For eksempel 30 % nå og 70 % trukket fra lagret kort uken før sending | Mindre forskudd, og det dekker innkjøpet | Vipps kan ikke lagres hos Stripe. Resten må da betales på nytt med en lenke |
| 3. Bestill nå, betal ved sending | Kortet lagres og trekkes uken før sending | Innenfor alle regler uten å spørre noen | Noen kort feiler i april. Virker ikke med Vipps hos Stripe |

**Forslag: måte 1, med kort, Apple Pay og Google Pay fra første dag, og Vipps så snart det er avklart.**

- **Vipps og forskudd er fortsatt åpent.** Vipps' egne vilkår sier at beløpet ikke skal trekkes før varen er klar til sending, uten skriftlig tillatelse ([betaling.md](betaling.md)). Stripes side om Vipps viser til Vipps' vilkår. Om regelen gjelder når betalingen går gjennom Stripe, må Stripe svare på.
- **Forbrukerreglene tillater forskudd når det er avtalt og kunden får klar beskjed.** Men kunden kan avbestille før levering, og bonden kan da bare kreve dekket det hun faktisk taper (forbrukerkjøpsloven § 41). Kunden kan også holde tilbake betaling hvis leveringen blir forsinket (§ 38). Det kan ikke avtales bort.
- **Utbetaling i to trinn.** Bonden trenger penger til innkjøpet før hun sender. I regnestykket for Scoop er importkostnaden rundt en firedel av salget ([import-scoop.md](import-scoop.md)). Forslag: 30 % utbetales fortløpende, 70 % når hun har merket droppet som sendt. Tallet er et utgangspunkt.
- **90 dager er taket.** Stripe krever at pengene er utbetalt innen 90 dager. Et dropp bør derfor ikke åpne for bestilling mer enn 12 uker før sending. Åpner det tidligere, utbetales de eldste ordrene før sending.
- **Refusjon** går fra vår saldo, og vi henter pengene tilbake fra bondens saldo. Så lenge 70 % holdes igjen, er pengene der.

Kassen må si det rett ved betalingsknappen: beløpet trekkes nå, plantene sendes i uke X, hvem som er selger, og hva som skjer hvis kunden avbestiller eller plantene ikke kommer.

## Hva det koster

**Betalingsgebyret per ordre** (planter og 99 kr frakt, Norge):

| Ordre | Stripe, kort | Stripe, Vipps (*verifiser*) | Vipps direkte |
|---|---|---|---|
| 300 kr + frakt | 11,58 kr (2,9 %) | 13,77 kr (3,5 %) | 12,93 kr (3,2 %) |
| 600 kr + frakt | 18,78 kr (2,7 %) | 21,87 kr (3,1 %) | 21,90 kr (3,1 %) |
| 900 kr + frakt | 25,98 kr (2,6 %) | 29,97 kr (3,0 %) | 30,87 kr (3,1 %) |

Vipps gjennom Stripe koster altså omtrent det samme som Vipps direkte. Kort er billigst.

**Et helt dropp**, betalt med kort, snittordre 600 kr, og 5 % andel med mva:

| Plantesalg i droppet | Ordre | Betalingsgebyr | Andelen vår, med mva | Bonden betaler i alt | Vi får, uten mva | Stripes avgift til oss (oppsett B) |
|---|---|---|---|---|---|---|
| 5 000 kr | 8 | 156 kr | 250 kr | 406 kr (8,1 %) | 200 kr | 39 kr |
| 20 000 kr | 33 | 626 kr | 1 000 kr | 1 626 kr (8,1 %) | 800 kr | 82 kr |
| 50 000 kr | 83 | 1 565 kr | 2 500 kr | 4 065 kr (8,1 %) | 2 000 kr | 167 kr |
| 100 000 kr | 167 | 3 129 kr | 5 000 kr | 8 129 kr (8,1 %) | 4 000 kr | 308 kr |

Andre kostnader hos Stripe: en tvist koster 200 kr, og 200 kr til hvis vi svarer. Kort fra land utenfor EØS koster 3,25 % og 2 kr. Refusjon er gratis, men gebyret for den første betalingen kommer ikke tilbake.

## Slik tar vi betalt og fakturerer

Alt vi tar betalt, bør trekkes av seg selv og dokumenteres etterpå. Da er det ingen fakturaer å purre på.

| Hva vi tar betalt for | Hvordan pengene kommer inn | Bilag |
|---|---|---|
| Andelen av et dropp | Trekkes på hver betaling (Stripe: `application_fee_amount`) | Én faktura per bonde per måned, merket betalt |
| Abonnement, Pro og Premium | Trekkes fra det første salget i sesongen. Selger hun ikke, sendes vanlig faktura | Årsfaktura. Abonnement kan forskuddsfaktureres for opptil ett år |
| Kurs med betaling | Som dropp | På månedsfakturaen |
| Stilker til butikker, fast månedspris | Trekkes fra saldoen hvis hun har salg, ellers faktura | På månedsfakturaen |
| Fraktetiketter og tjenester | Trekkes fra saldoen, eller legges på andelen | På månedsfakturaen |
| Gebyr fra kunden, hvis vi innfører det ([verdi-og-pris.md](verdi-og-pris.md)) | Egen linje i kassen, går til oss | Kvittering til kunden fra oss, med mva |

**Månedsfakturaen** viser for hver bonde: salget hennes, betalingsgebyrene, hver ting vi har tatt betalt for med mva, og hva som er utbetalt. Bokføringsforskriften tillater én faktura i måneden for løpende leveranser, sendt innen 15 virkedager i måneden etter (§ 5-2-3). Etsy gjør det på samme måte.

**E-faktura blir påbudt.** Fra 1.1.2027 skal bokføringspliktige sende e-faktura (EHF) til andre bokføringspliktige som kan ta imot. PDF holder da ikke. Fra 2028 skal fakturaen alltid sendes, og fra 2030 må alle kunne ta imot. De minste (under 50 000 kr i omsetning og ikke mva-registrert) har et unntak for det de selv sender.

**Stripe lager ikke disse fakturaene.** Stripe viser hva som er trukket, men lager ikke en norsk faktura med mva fra oss til bonden. Den må komme fra regnskapssystemet.

Forslag:

- **Fiken** til regnskap og faktura: 219 kr i måneden, og 99 kr for API. EHF er med.
- En jobb i Medusa summerer hver bonde ved månedsskiftet og lager fakturaen i Fiken gjennom API-et.
- **Nordic Lithium har koden.** `apps/medusa/apps/backend/src/lib/fiken.ts` der lager fakturaer i Fiken fra ordre. Den kan brukes som mal.
- Bonden bør i tillegg få en fil hun kan gi regnskapsføreren sin: salg per dag, gebyr og utbetaling. Fiken henter ikke oppgjør automatisk fra Stripe-kontoer av den enkle typen («Express»).

## Mva og hvem som er selger

**Vi formidler, bonden selger.** Det er forskjellen på to utfall:

| | Vi selger i bondens navn (formidling) | Vi selger i eget navn (kommisjon) |
|---|---|---|
| Mva på plantesalget | Bare hvis bonden er mva-registrert | **Vi skylder 25 % av hele salget**, også når bonden er under grensen |
| Mva på andelen vår | 25 % | 25 % |

Det som må til for at vi er formidler:

1. Bondens navn og org.nr. står som selger i kassen, i ordrebekreftelsen og på kvitteringen.
2. Bonden setter prisen, eier plantene og har ansvaret for reklamasjon.
3. Vilkårene våre sier at vi formidler, og ikke kjøper eller selger plantene.
4. Betalingen tas imot av betalingstjenesten på bondens vegne.
5. **Frakten må bestemmes.** Selger bonden frakten, følger den plantesalget. Selger vi den, er det vårt salg med 25 % mva.

**Mva på det vi tar betalt:**

- Vi må registreres i Merverdiavgiftsregisteret når vi har tatt inn 50 000 kr på tolv måneder. Før det kan vi ikke legge på mva.
- Etter det er det 25 % på andelen, abonnementet og tjenestene.
- En bonde under 50 000 kr i omsetning får ikke fradrag. For henne er «4 % uten mva» i virkeligheten 5 %.
- **Forslag: oppgi alle priser til bøndene med mva.** Da er tallet hun ser, det hun betaler. Hele notatet [verdi-og-pris.md](verdi-og-pris.md) regner slik.

## Regler vi må følge

| Tema | Hva som gjelder | Følge for oss |
|---|---|---|
| Betalingstjenester | Å ta imot penger for andre og betale dem videre krever tillatelse. Unntaket for handelsagenter er smalt, og EUs nye betalingsregler (vedtatt i desember 2026) gjør det smalere | Bruk en lisensiert tjeneste der bonden selv er kunde. Ikke bygg på unntaket |
| Hvem kunden handler av | Angrerettloven § 9 a: en markedsplass skal si fra om selgeren er næringsdrivende, og hvem som har ansvar for hva | Egen linje i kassen: «Selger: navn, org.nr.» og hvem som svarer for hva |
| Forskudd og avbestilling | Se «Forhåndssalg» | Klar beskjed i kassen, og en skrevet regel for avbestilling |
| Angrerett | Unntaket for varer som forringes raskt gjelder sikkert for avskårne blomster. For levende pluggplanter er det usikkert. Kurs med fast dato er unntatt | Ikke skriv at pluggplanter aldri har angrerett før det er avklart |
| Rapportering av selgere i Norge | Gjelder fra 2026 for utleie og personlige tjenester, **ikke for salg av varer**. Kurs etter fast timeplan er unntatt | Ingenting å rapportere for plantesalg i Norge |
| Kasse på marked | Kassasystem kreves ikke når salget på marked er under 3 G (409 647 kr) i året | De fleste bøndene trenger ikke kassasystem |

## Norden

Bonde og kunde er i samme land, så betalingen går i landets valuta til en bonde i samme land. Det støtter Stripe med en norsk plattform.

| | Norge | Sverige | Danmark | Finland |
|---|---|---|---|---|
| Det kundene betaler med | Vipps, kort | Swish, kort, Klarna | MobilePay, kort | MobilePay, kort, nettbank |
| Stripe: kort fra EØS | 2,4 % og 2 kr | 1,5 % og 1,80 SEK | 1,5 % og 1,80 DKK | 1,5 % og 0,25 euro |
| Stripe: lokal betalingsmåte | Vipps 2,7 % og 3 kr | Swish 1 % og 3 SEK, høyst 7 SEK | MobilePay 1,5 % og 2,80 DKK, og 35 DKK i måneden | MobilePay 1,5 % og 0,36 euro |
| Dintero | Ja | Ja | Ja | Ikke nevnt |
| Mva på planter | 25 % | 25 % | 25 % | 25,5 % |
| Bonden må mva-registreres over | 50 000 NOK | 120 000 SEK | 50 000 DKK | 20 000 euro |
| Rapportering av selgerne (DAC7) | Nei, ikke for varer | Ja | Ja | Ja |

- **Swish kan ikke reserveres, bare trekkes.** Det passer med trekk ved bestilling.
- **MobilePay skifter navn til Vipps** i Danmark og Finland 12. januar 2027.
- **Kort er mye billigere utenfor Norge.** Andelen vår kan være den samme, og bonden sitter igjen med mer.

Det som følger med hvert nytt land:

1. **Mva på gebyrene våre.** Til en bonde med mva-nummer: ingen norsk mva, hun regner mva selv. Til en småbonde uten mva-nummer: enten krever vi inn landets mva gjennom EUs ordning for selgere utenfor EU (OSS), eller hun må registrere seg selv. Det er ikke avklart hva som er riktig, og begge deler koster henne rundt 25 %.
2. **Rapportering (DAC7).** Plattformer skal hvert år rapportere selgere med 30 salg eller mer, eller over 2 000 euro. Det er nesten alle bøndene våre. En plattform utenfor EU må registrere seg i ett EU-land. Opplysningene som trengs: navn, adresse, fødselsdato eller org.nr., skattenummer, konto, salg og gebyr per kvartal.
3. **Representant i EU.** EUs regler for nettplattformer (DSA) krever en juridisk representant i et EU-land når vi tilbyr tjenesten der.
4. **Plantepass.** Bønder i EU som selger planter på nett, må ha plantepass. Se [frakt-og-levering.md](frakt-og-levering.md).

Et datterselskap i Sverige kan være enklere enn å gjøre alt fra Norge når det først er mange svenske bønder. Spørsmål til en rådgiver som kan nordisk mva.

**Det vi bør gjøre nå, så Norden blir en eksport og ikke en ombygging:** lagre land, org.nr. eller fødselsnummer, skattenummer, mva-nummer og konto på bonden, og salg og gebyr per kvartal. Stripe henter inn det meste av dette når bonden registrerer seg.

## Betaling på marked og i gårdsbutikken

- **Enklest i dag:** bondens eget Vippsnummer, 1,75 %. Ingenting å bygge.
- **Stripe:** kortleser fra 590 kr, og 1,4 % og 1 kr per betaling. Telefonen som terminal virker på Android i Norge. På iPhone er det en forhåndsversjon. Vipps virker ikke på Stripes terminaler.
- **Dintero:** terminal i tidlig pilot, og Vipps med QR-kode på kundens telefon.
- **Gevinsten er ikke pengene.** Går markedssalget gjennom oss, kan kvitteringen ha «Følg bonden», og salget står i samme oversikt.
- **Vent med dette.** Lager vi en app som bønder over 3 G-grensen bruker som kasse, kan vi bli regnet som leverandør av kassasystem. Det gir egne krav.

## Stilker til butikker

Betalingen skjer i dag utenfor oss, med faktura fra bonden ([stilker.md](stilker.md)). To ting er nye:

- **Bonden må sende e-faktura fra 2027** til butikker som kan ta imot, hvis hun er mva-registrert eller over 50 000 kr. Kan vi lage EHF-fakturaen for henne av en godkjent forespørsel, er det en tjeneste mange vil ha bruk for.
- **Kortbetaling passer dårlig mellom bedrifter.** Vipps og Swish hos Stripe gjelder ikke salg til bedrifter. Dintero har faktura gjennom en partner (Kravia).
- **Rettet 2026-12-21:** her sto det at Stripe har fakturaer med bankbetaling til 0,4 %. Det gjelder ikke i kroner. Stripe tar bankoverføring bare i euro, pund, dollar, yen og pesos. Det Stripe har for bedrifter i Norge, er Billie: faktura med 30 dager til butikken, og pengene med en gang til bonden, for 3,5 % og 2,50 kr. Se [stripe-connect.md](stripe-connect.md).

Marte 2026-12-21: faktura holdes utenfor inntil videre. Verken fakturagrunnlag, EHF eller betaling på faktura bygges nå. Bonden fakturerer butikkene selv, som i dag.

## Det som må bygges

| Del | Hva | Størrelse |
|---|---|---|
| Betalingsmodul i Medusa | Egen modul med Medusas Stripe-modul som mal: betaling på bondens vegne, andelen vår, refusjon som henter pengene tilbake, og varsler fra Stripe | L |
| Bonden kobler til | Knapp i Bakrommet som åpner Stripes skjema. Status på bonden: ikke startet, venter, klar. Et dropp kan ikke legges ut før hun er klar | M |
| Andelen | Regnes ut fra nivået hennes på ordretidspunktet og lagres på ordren (`teknisk-plan.md` sier det samme) | S |
| Utbetaling | Jobb som utbetaler første del fortløpende, og resten når droppet er merket sendt. Varsel når en ordre nærmer seg 90 dager | M |
| Kassen | Selger, org.nr., «trekkes nå, sendes uke X», avbestilling, og hvem som har ansvar for hva | M |
| Månedsfaktura | Jobb som summerer per bonde og lager faktura i Fiken. Fil til bondens regnskap | M |
| Opplysninger på bonden | Land, org.nr., mva-registrert eller ikke, og betalingskontoens ID | S |
| Tester | Andel per nivå, avregning, refusjon, og at en bonde ikke kan se en annens penger | M |

Den ferdige Stripe-modulen i Medusa (`@medusajs/payment-stripe`, vi har Medusa 2.25) sender ikke med bondens konto eller andelen vår, og refusjonen henter ikke pengene tilbake fra bonden. Markedsplassløsningen Mercur har Stripe Connect, men der er plattformen selger. Den kan brukes som mal for jobbene, ikke for betalingen.

## Spørsmål å sende

**Til Stripe:**

1. Er 2,7 % og 3 kr hele prisen for Vipps i Norge? Når er Vipps ute av forhåndsversjon?
2. Kan vi trekke hele beløpet ved bestilling med Vipps når varen sendes 4–12 uker senere, eller gjelder Vipps' krav om skriftlig tillatelse?
3. Vi selger forhåndsbestilte planter med 4–12 ukers levering og holder 70 % av utbetalingen til sending. Vil dere kreve sikkerhet fra oss eller bøndene, og hvor mye?
4. Kan vi holde utbetalinger når dere har tapsansvaret (oppsett A)?
5. Hvor lang tid tar det å godkjenne et norsk enkeltpersonforetak, og kreves ID-dokument fra start?
6. Kan abonnementet og en engangsavgift trekkes fra bondens saldo, og hva koster det?
7. Hvilket lands avgifter gjelder for bønder i Sverige, Danmark og Finland når plattformen er norsk?
8. Felles kurv med varer fra flere bønder, lagret kort kopiert til hver konto og én betaling per konto: se [sending.md](sending.md), «Spørsmål».

**Til Dintero:**

1. Pris for Split Payout for en plattform med 20–200 små selgere: per måned, per selger, per utbetaling og per betalingsmåte.
2. Blir vi «platform», så bonden er selger? Hva kreves da av et enkeltpersonforetak uten mva og av en privatperson?
3. Virker Vipps, Swish, MobilePay og Klarna med deling?
4. Kan vi trekke ved bestilling og holde utbetalingen til sending, og hvor lenge?
5. Finland: støttes finske selgere, og når?
6. Kan abonnement og faste avgifter trekkes fra selgerens saldo?
7. Faktura mellom bedrifter (Kravia) for stilker: pris, og kan bonden være avsender?
8. Pris og krav for betaling på marked for små selgere.

**Til Vipps**, hvis vi ender der: det som står i [betaling.md](betaling.md), og i tillegg om en liten markedsplass kan bli partner, og hva partnerpris er for små bønder.

**Til regnskapsfører eller jurist**, det som stopper lansering først:

1. Er løpet vårt (lisensiert tjeneste, bonden som egen kunde, andelen trukket av tjenesten, utbetaling rett til bonden, og at vi styrer når det utbetales) fritt for konsesjonsplikt? Bør vi be Finanstilsynet om en uttalelse?
2. Hva må stå i avtale, kasse og kvittering for at vi er formidler og ikke kommisjonær? Hvem selger frakten?
3. Er det mva på betalingsgebyret når vi betaler Stripe og tar det inn igjen fra bonden?
4. Hvilken regel for avbestilling er lovlig for planter som er bestilt inn til et bestemt dropp?
5. Har kjøpere av levende pluggplanter angrerett? Frø og knoller?
6. Holder en månedsfaktura for alt vi tar betalt, og hvordan skal bonden føre salget når hun får utbetalt nettobeløpet?
7. Når må vi mva-registreres, og bør vi forhåndsregistrere?
8. Før Sverige: mva på gebyrene til småbønder uten mva-nummer, DAC7-registrering og representant i EU. Datterselskap eller norsk AS?
9. Felles dropp med hovedbonde og medbønder: teller hele salget som hovedbondens omsetning mot mva-grensen? Må medbonden fakturere hovedbonden for pluggene hun leverer?

## Neste steg

1. **Lag en prøve i Stripes testmodus:** to bønder, ett dropp hver, én betaling, andel trukket, utbetaling holdt, og en refusjon. Det koster ingenting og svarer på det meste av «virker det».
2. **Send spørsmålene til Stripe og Dintero** samme uke.
3. **Ta punkt 1–3 til regnskapsfører** før kassen tegnes ferdig, fordi de styrer hva som står i kassen.
4. **Velg leverandør** når svarene er inne, og bygg modulen.

## Kilder

Hele researchen ligger i fire vedlegg, med lenke ved hver påstand og merking av hva som er lest i kilden og hva som er fra søk:

- [kilder/2026-12-21-stripe-connect.md](kilder/2026-12-21-stripe-connect.md)
- [kilder/2026-12-21-betaling-alternativer.md](kilder/2026-12-21-betaling-alternativer.md)
- [kilder/2026-12-21-regler-skatt-faktura.md](kilder/2026-12-21-regler-skatt-faktura.md)
- [kilder/2026-12-21-pris-og-marked.md](kilder/2026-12-21-pris-og-marked.md)

Vedleggene er skrevet av fire hjelpeagenter jeg satte i gang. Dette har jeg selv åpnet og lest 2026-12-21:

- Stripe om Vipps: forhåndsversjon, Connect støttet, ingen forlenget reservasjon, ikke BankAxept. [docs.stripe.com/payments/vipps](https://docs.stripe.com/payments/vipps)
- Stripes priser i Norge: kort 2,4 % og 2 kr, Connect 15 kr per aktiv konto, 0,25 % og 5 kr per utbetaling, terminal 1,4 % og 1 kr. [stripe.com/en-no/pricing](https://stripe.com/en-no/pricing)
- Merkelappen «0.3% + NOK1» for Vipps i kildekoden til [stripe.com/en-no/pricing/local-payment-methods](https://stripe.com/en-no/pricing/local-payment-methods)
- Finanstilsynet om Ski-VM: [finanstilsynet.no](https://www.finanstilsynet.no/nyhetsarkiv/nyheter/2025/betalingstjenester-under-ski-vm-i-trondheim-2025). Brevet med begrunnelsen har jeg ikke lest selv.
- Skattedirektoratet om e-faktura fra 2027: [skatteetaten.no](https://www.skatteetaten.no/rettskilder/type/uttalelser/uttalelser/forskrifter-til-lovendringer-om-digital-bokforing-og-e-fakturering/)
- Dintero: selgere i Norge, Sverige og Danmark. [dintero.com/faq](https://dintero.com/faq)
- Koden i Nordic Lithium: Vipps-modulen (`src/modules/vipps`) og Fiken-koblingen (`src/lib/fiken.ts`) finnes. Jeg har ikke kjørt dem.
- Stripe om Vipps med Connect, lest på nytt for «Løsningene mot det vi har bygget»: deling på alle tre måtene, bondens navn vises i Vipps-appen, betalingsmåten slås på med en gang («subject to review»), ikke salg mellom bedrifter. [docs.stripe.com/payments/vipps](https://docs.stripe.com/payments/vipps)
- Medusas Stripe-modul, versjon 2.25.0 slik den er installert i dropp-arbeidet: ingen av feltene for deling (`on_behalf_of`, `transfer_data`, `application_fee_amount`) finnes i koden.
- Dintero: delingen krever at vi sender inn opplysninger om foretaket og signerer en avtale om utbetaling først. [docs.dintero.com](https://docs.dintero.com/docs/checkout/split-payment/split-overview)

Resten står for vedleggenes regning. Lovtolkningene der er merket som tolkninger og må bekreftes. Vipps' prisside viste ingen tall da jeg åpnet den, så 2,99 % og 1 kr er fra vedlegget.

Regnestykkene i dette notatet er mine, med prisene over.
