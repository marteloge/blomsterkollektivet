# Stripe Connect: hva vi kan bygge, funksjon for funksjon

**Bygget 2026-12-23, se [betaling-i-kassen.md](betaling-i-kassen.md).** Valgt er oppsett A i [betalingslosning.md](betalingslosning.md): betalingen lages på bondens konto («direct charges»), med Accounts v2 og manuell utbetaling. Bare kort på nett er bygget. Resten av dokumentet står som gjennomgangen ble skrevet.

Status 2026-12-21: gjennomgang mot Stripes dokumentasjon. Ingenting er bygget, og ingenting er prøvd i en testkonto. «Ja» betyr at Stripe dokumenterer det, ikke at vi har sett det virke.

Bestemt av Marte 2026-12-21: vi bygger på Stripe Connect. Andelen vår trekkes fra bonden. Et dropp har én hovedbonde som får pengene. **Faktura holdes utenfor inntil videre** («la oss ikke ta vann over hodet»): ingen betaling på faktura gjennom oss, ingen Billie og ingen e-faktura for bøndene. Det som står om faktura under, er til senere. **Vi bygger for Norge først.** Sverige, Danmark og Finland venter.

Oppsettet, prisene og reglene står i [betalingslosning.md](betalingslosning.md). Prisene vi tar, står i [verdi-og-pris.md](verdi-og-pris.md).

## Det Marte ba om

2026-12-21: «La oss kjøre på med Stripe Connect.» Gå gjennom alle funksjoner og alle muligheter for betaling, og se om vi kan bygge det med Stripe. Alt fra dropp, selvplukk, eventer og salg av stilker, og mer.

## Kort

1. **Alt som selges til privatkunder på nett, går:** dropp, frø, buketter, kurs, selvplukk med bestilt tid, inngang og gavekort hos én bonde. Det er samme betaling hver gang, med andelen vår trukket.
2. **Betaling på stedet går best med en QR-kode, ikke en terminal.** En plakat i boden eller på jordet åpner en side hos oss der kunden betaler bonden med Vipps eller kort. Ingen app og ingen maskin. Vipps virker ikke på Stripes terminaler.
3. **Butikker kan betale på faktura med 30 dager,** gjennom Billie. Bonden får pengene med en gang. Det koster 3,5 % og 2,50 kr. Holdes utenfor inntil videre.
4. **Vanlig faktura med bankbetaling går ikke i Norge.** Stripe tar ikke bankoverføring i kroner. Det jeg skrev om dette tidligere i dag, var feil, og er rettet i [betalingslosning.md](betalingslosning.md).
5. **Fast trekk går bare med kort og Klarna.** Vipps, Swish og MobilePay kan ikke trekkes av seg selv. Et bukettabonnement bør derfor selges som ett forhåndskjøp for sesongen, slik et dropp gjør.
6. **Alt vi tar betalt, kan trekkes uten faktura.** Andelen settes per betaling, og abonnementet legges på andelen til det er dekket.
7. **Fire ting gjør ikke Stripe:** e-faktura (EHF), månedsfakturaen fra oss til bonden, gavekort, og en ferdig kasse-app for plattformer. De tre første løser vi i Medusa og Fiken.
8. **Det eneste som fortsatt kan velte noe, er Vipps og forhåndssalg.** Stripe må svare på om beløpet kan trekkes uker før sending, og om de holder igjen sikkerhet.

## Slik leses tabellene

| Ord | Betyr |
|---|---|
| Ja | Stripe dokumenterer det for vårt oppsett |
| Ja, må prøves | Dokumentert hver for seg, men kombinasjonen er ikke bekreftet |
| Delvis | Går med en begrensning som merkes |
| Nei | Stripe har det ikke. Løses et annet sted, eller ikke |

Grunnoppsettet er det samme overalt: betalingen lages hos oss på bondens vegne, andelen vår trekkes, resten går til bondens saldo hos Stripe, og vi bestemmer når den utbetales.

## Salg på nett til privatkunder

| Funksjon | Går det | Hvordan | Forbehold |
|---|---|---|---|
| **Dropp:** trekk ved bestilling, sending uker senere | Ja med kort. Vipps venter på svar fra Stripe | Grunnoppsettet. Utbetalingen holdes til «Merk som sendt», høyst 90 dager | Stripe kan holde igjen sikkerhet når leveringen er langt fram. Et dropp åpner høyst 12 uker før sending |
| **Felles dropp** med hovedbonde og medbønder | Ja | Som dropp. Hovedbonden er selger | Skal medbonden få sin del rett fra betalingen, se «Flere mottakere» under |
| **Frø** og annet som sendes med en gang | Ja | Vanlig betaling, utbetalt etter sending | Én bonde per handlekurv. Varer fra to bønder er to betalinger |
| **Buketter** for henting eller levering | Ja | Som frø | |
| **Bukettabonnement,** trukket hver uke eller måned | Ja med kort og Klarna | Stripes abonnement på bondens vegne, med andelen som prosent. 0,7 % i tillegg til betalingsgebyret | Ikke Vipps, Swish eller MobilePay |
| **Bukettabonnement,** betalt for hele sesongen på forhånd | Ja | Som et dropp | Leveres det over mer enn 90 dager, utbetales pengene før alt er levert |
| **Sett av nå, betal senere** | Ja med kort | Kortet lagres og trekkes når varen er klar | Ikke Vipps. Noen kort feiler når de trekkes |
| **Depositum nå, resten senere** | Ja med kort | To betalinger. Den andre trekkes på det lagrede kortet | Med Vipps må resten betales med en lenke vi sender |
| **Betal senere eller del opp** | Ja | Klarna, 2,99 % og 4 kr. Bonden får pengene med en gang | Bare privatkunder. Hvilke valg kunden får i Norge, er ikke sjekket |
| **Gavekort hos én bonde** | Ja | Et vanlig salg til bonden. Koden og saldoen holder vi orden på | Stripe har ikke gavekort. Hva Medusa 2.25 har, er ikke sjekket |
| **Gavekort for hele Blomsterkollektivet** | Frarådes nå | Pengene måtte stått hos oss til kortet ble brukt hos en bonde | Kan være e-penger, som krever tillatelse. Spør jurist først |
| **Kjøp fra en widget** på bondens egen nettside | Ja | Widgeten sender kunden til kassen vår | Betaling inne i widgeten krever at domenet hennes registreres hos Stripe for Apple Pay |

## Kurs, selvplukk og åpen hage

Modellen finnes: `hendelse` har typene kurs, åpen hage, selvplukk og marked, med plasser, påmelding og pris. Betalingen mangler.

| Funksjon | Går det | Hvordan | Forbehold |
|---|---|---|---|
| **Kurs med betaling per plass** | Ja | Som dropp, uten frakt. Andelen regnes per plass | Kurs mer enn 90 dager fram: pengene utbetales før kurset |
| **Avlysning** | Ja | Refusjon til alle. Pengene hentes fra bondens saldo, og andelen vår kan gå tilbake i samme kall | Går bare så lenge pengene står på saldoen. Hold derfor utbetalingen til kurset er holdt |
| **Venteliste på kurs** | Ja | Ingen betaling før plassen er ledig. Da får hun en lenke med frist | Vi bygger fristen selv |
| **De som ikke møter** | Ja | Plassen er betalt på forhånd, og regelen for refusjon står i kassen | Gebyr i etterkant krever lagret kort, og går ikke med Vipps |
| **Selvplukk med bestilt tid** | Ja | Som kurs: tiden eller bøtta betales ved bestilling | |
| **Selvplukk betalt på stedet,** etter hva man plukket | Ja | «Betal til bonden», se under | |
| **Sesongkort for selvplukk** | Ja | Et vanlig salg. Kortet og besøkene holder vi orden på | |
| **Åpen hage:** inngang, eller «betal det du vil» | Ja | Samme side, med foreslått beløp og en nedre og øvre grense | |

## På stedet: bod, marked, jorde og gårdsbutikk

**«Betal til bonden» er det som passer best.** En side hos oss, for eksempel `/bonde/<bonde>/betal`, og en QR-kode bonden skriver ut.

- Kunden skanner, skriver beløpet eller velger en vare, og betaler med Vipps, kort, Apple Pay eller Google Pay.
- Bonden kan også lage en kode med beløpet ferdig utfylt.
- Pengene går til bonden som alt annet, i samme oversikt som salget på nett.
- Kvitteringen kan ha «Følg bonden», så kunden fra markedet blir en følger.
- Det virker i en ubetjent bod.
- Vi bygger siden selv, med samme betaling som kassen. Stripe har også ferdige lenker med QR-kode og «velg beløp selv», men de er Stripes side og ikke vår.

| Funksjon | Går det | Hvordan | Forbehold |
|---|---|---|---|
| **QR-kode til en betalingsside** | Ja | Se over | Kunden må ha nett på telefonen |
| **Kortterminal** | Ja | Stripes leser S700 til 2 990 kr virker uten egen app. Den minste leseren til 590 kr trenger en app vi lager. 1,4 % og 1 kr per betaling | Ikke Vipps. Krever nett |
| **Telefonen som terminal** | Delvis | Android virker i Norge. iPhone er en forhåndsversjon her | Krever en app vi lager. Stripes ferdige app virker ikke for plattformer |
| **Kassasystem** | Nei | | Lager vi en kasse-app for bønder som selger for over 3 G i året på marked, kan vi bli leverandør av kassasystem. Det gir egne krav |

Skal salget på markedet koste bonden noe? [betaling.md](betaling.md) sier at vi tar 0 kr av det. Det går: andelen settes til 0, og hun betaler bare betalingsgebyret.

## Butikker og bedrifter: stilker, oppdrag og faste avtaler

Bestemt fra før ([stilker.md](stilker.md)): bonden fakturerer selv, og vi har ikke noe med betaling eller levering å gjøre. Marte 2026-12-21: faktura holdes utenfor inntil videre. Tabellen viser hva som er mulig senere. Ingenting av det bygges nå.

| Funksjon | Går det | Hvordan | Forbehold |
|---|---|---|---|
| **Bonden fakturerer selv** | Trenger ikke Stripe | Vi lager grunnlaget fra den godkjente forespørselen | E-faktura blir påbudt fra 2027 |
| **Butikken betaler med kort** hos oss | Ja | Grunnoppsettet. 2,4 % og 2 kr | Vipps gjelder bare privatkunder |
| **Butikken betaler på faktura,** 30 dager | Ja, må prøves | Billie. Butikken får faktura fra Billie og 30 dager. Bonden får pengene med en gang. 3,5 % og 2,50 kr, opptil 250 000 kr per kjøp | Billie vurderer butikken og kan si nei. Ikke over landegrenser. Ikke prøvd på en bondes vegne |
| **Vanlig faktura med bankbetaling** | Nei i Norge, Sverige og Danmark | Stripe tar bankoverføring bare i euro, pund, dollar, yen og pesos | Går for finske bønder, som selger i euro |
| **E-faktura (EHF)** | Nei | Fra regnskapssystemet til den som fakturerer | |
| **Oppdrag** (bryllup, fest, bedriftsbuketter): tilbud, depositum og rest | Ja | Når tilbudet er godtatt, lages en betaling for depositumet og en for resten. Private kan bruke Klarna, bedrifter Billie | Deles oppdraget på to bønder, er det to betalinger |
| **Faste avtaler,** for eksempel buketter hver mandag | Ja | Stripes abonnement: kortet trekkes av seg selv, eller en faktura sendes for hver periode | 0,7 %. Faktura som betales med bank, går ikke i kroner |
| **Bestilling fra butikkens KI-agent** | Ikke sjekket | Stripe har et eget område for kjøp gjennom agenter. En avtale som betales på faktura, trenger det ikke | |

Hva det betyr for stilker:

- **La det stå som bestemt:** bonden fakturerer selv, og det koster henne ingenting.
- **Tilbud ved siden av:** «Få betalt med en gang». Butikken betaler med kort eller Billie i en kasse hos oss, og bonden slipper å vente og purre. Da kan vi ta en andel, fordi betalingen går gjennom oss.
- **Det løser ikke «prosent lekker»** ([stilker.md](stilker.md)). Bonde og butikk kan fortsatt gjøre opp utenom.

## Det vi tar betalt

| Hva | Går det | Hvordan | Kostnad hos Stripe |
|---|---|---|---|
| **Andelen:** 5, 4 eller 3 % av plantesalget | Ja | Et beløp vi regner ut og sender med hver betaling | Ingenting |
| **Betalingsgebyret** videre til bonden | Ja | Legges i samme beløp | Ingenting |
| **Pro og Premium, trukket fra første salg** | Ja | Andelen økes på de første betalingene til årsprisen er dekket | Ingenting |
| **Pro og Premium når hun ikke selger** | Ja | Faktura fra Fiken, eller kortet hennes hos Stripe | Med kort: 0,7 % og betalingsgebyret |
| **Trekk rett fra saldoen** (fraktetiketter, 149 kr for stilker) | Ja | Trekk fra bondens saldo. Krever at vi har tapsansvaret, og samtykke fra bonden | 1,4 % av beløpet. Gratis hvis det i stedet legges på andelen ved neste salg |
| **Ingen andel** (marked, egne dropp, kampanje) | Ja | Beløpet settes til det betalingen koster | |
| **Raskere utbetaling** | Delvis | Stripe betaler ut med en gang for 1 % | I Norge bare til debetkort, ikke til bankkonto |
| **Gebyr fra kunden** | Ja | En egen linje i kassen som går til oss | Bestemt: vi gjør ikke dette |
| **Felles innkjøp** mellom bønder | Ja | Et dropp der kjøperne er bønder. Kort, eller Billie på faktura | Hvem som er importør, er ikke avklart ([verdi-og-pris.md](verdi-og-pris.md)) |

## Bonden: kobling, utbetaling og oversikt

| Funksjon | Går det | Hvordan | Forbehold |
|---|---|---|---|
| **Koble til fra admin** | Ja | En knapp åpner Stripes skjema. Vi får beskjed når hun er godkjent | Hvor lang tid godkjenningen tar, er ikke oppgitt |
| **Enkeltpersonforetak** | Ja | Registreres som person hos Stripe | |
| **Privatperson uten org.nr.** | Ja hos Stripe | | Om hun kan selge uten foretak, er et skattespørsmål |
| **Utbetaling i to trinn** | Ja | Vi sender en del av saldoen med en gang, og resten ved «Merk som sendt» | Alt må være utbetalt innen 90 dager |
| **Første utbetaling** | Ja | | Kommer vanligvis 7–14 dager etter første betaling |
| **Bondens oversikt** over salg og utbetalinger | Ja | Stripes enkle oversikt, åpnet fra admin | Hun kan ikke styre abonnementer derfra |
| **Fil til regnskapet** | Vi lager | Salg per dag, gebyr og utbetaling | Fiken henter ikke oppgjør fra denne typen konto selv |
| **Månedsfaktura fra oss** | Nei | Lages i Fiken | |
| **Kvittering til kunden** | Vi lager | Finnes alt i kassen | Stripes kvittering er ikke salgsdokumentasjon |
| **Flere mottakere av én betaling** (medbonden får sin del direkte) | Ja, må prøves | Betalingen lages hos oss på hovedbondens vegne, og vi overfører til hver bonde for seg | Da står pengene på vår saldo til de er overført. Hvor lenge det er lov, må Stripe svare på |

## Refusjon, avbestilling og tvist

| Funksjon | Går det | Hvordan | Forbehold |
|---|---|---|---|
| **Full refusjon** | Ja | Pengene hentes tilbake fra bondens saldo. Vi velger om andelen vår også går tilbake | Betalingsgebyret kommer ikke tilbake |
| **Delrefusjon,** for eksempel tre døde plugger | Ja | En tilsvarende del hentes fra bonden | |
| **Refusjon etter at alt er utbetalt** | Delvis | Går bare hvis bonden har penger på saldoen | Ellers stopper refusjonen, eller vi tar tapet til hun har solgt mer |
| **Tvist** med kortselskapet | Ja | Trekkes fra oss først. Vi henter det fra bonden | 200 kr, og 200 kr til hvis vi svarer |
| **Refusjon med Vipps** | Ja | Full og delvis | |

### Hva som skjer med pengene ved en refusjon

Spurt av Marte 2026-12-21: er det stress med refusjon når betalingen er delt, og slippes andelen vår også?

Det er ett kall til Stripe, og vi velger to ting i det: om pengene skal hentes tilbake fra bonden, og om andelen vår skal gå tilbake. Ingenting av det skjer av seg selv. Gjør vi ingen valg, betaler vi hele refusjonen og beholder andelen.

Et brett til 600 kr med 99 kr frakt, betalt med kort, med 5 % andel:

| | Etter salget | Etter full refusjon |
|---|---|---|
| Kunden | −699,00 | 0 |
| Bonden | +650,22 | −18,78 |
| Vi | +30,00 | 0 |
| Stripe | +18,78 | +18,78 |

- **Andelen vår går tilbake.** Forslag: alltid, i samme forhold som refusjonen. Vi skal ikke tjene på et salg som ikke ble noe av.
- **Betalingsgebyret kommer ikke tilbake fra Stripe.** Noen må ta de 18,78 kr. Forslag: bonden, som er selger. Slik er det også med hennes eget Vipps.
- **Delrefusjon regnes på samme måte.** Tre døde plugger til 150 kr: kunden får 150 kr, bonden gir fra seg 142,50 kr, og vi gir tilbake 7,50 kr.
- **Andelen og betalingsgebyret ligger i samme beløp hos Stripe.** For å gi tilbake bare andelen, sender vi den som et eget beløp. Det er ett kall til.

Det som kan bli stress, er ikke delingen, men tidspunktet:

| Når | Pengene |
|---|---|
| Før droppet er sendt | Står på bondens saldo, fordi vi holder utbetalingen. Refusjonen går rett gjennom |
| Etter at alt er utbetalt, for eksempel når plantene dør etter to uker | Bonden har kanskje ingenting på saldoen. Da stopper tilbakehentingen |

Tre måter å løse det siste på:

1. **Vi refunderer kunden og tar det inn igjen fra bondens neste salg.** Enklest for kunden. Vi ligger ute med pengene, og taper dem hvis hun aldri selger mer.
2. **Vi holder igjen en liten del etter sending,** for eksempel 10 % i 14 dager. Dekker de fleste reklamasjoner. Bonden venter litt lenger på det siste.
3. **Bonden gjør opp selv med kunden.** Ingen risiko for oss, men kunden må vente på bonden, og vi ser ikke at det er gjort.

**Retning fra Marte 2026-12-22:** kan den som har fått pengene, ha ansvaret for refusjoner etter sending eller utbetaling? Jeg har lest «kunden» som bonden, som er vår kunde. Svaret er ja, og det er måte 3. Det er også slik loven er: bonden er selger og svarer for reklamasjon uansett.

Regelen blir da:

| Når | Hvem refunderer | Hvordan |
|---|---|---|
| Før droppet er sendt | Vi, av pengene som holdes | Av seg selv ved avbestilling, eller med knappen |
| Etter utbetaling, og bonden har penger på saldoen | Bonden | Knappen «Refunder» i bestillingene hennes. Pengene hentes fra saldoen |
| Etter utbetaling, og saldoen er tom | Bonden | Hun betaler kunden direkte, og merker bestillingen som refundert. Vi legger aldri ut |

- **Andelen vår går tilbake** i alle tre tilfellene. Når hun har gjort opp selv, trekkes den fra andelen på neste salg.
- **Kunden skal vite hvem hun spør.** Kassen og kvitteringen sier alt at bonden er selger. Vilkårene må si at bonden svarer for refusjon etter sending.
- **Vilkårene for bøndene må si det samme,** og at vi kan trekke det vi har lagt ut, fra senere salg.

To ting regelen ikke kan avtale bort:

- **Tvist hos kortselskapet.** Får ikke kunden svar fra bonden, kan hun kreve pengene tilbake gjennom banken. Da trekker Stripe beløpet og 200 kr fra oss først, og vi må hente det fra bonden. Det er prisen for at vi kan holde utbetalingen. Vil vi slippe, må Stripe ha tapsansvaret, og da kan vi trolig ikke holde pengene.
- **Kunden kan ikke få ansvaret.** Risikoen går over på forbrukeren når hun har fått pakken, ikke når den sendes (forbrukerkjøpsloven § 14). Retten til å klage på en mangel gjelder i minst to måneder etter at hun oppdaget den, og loven kan ikke avtales bort til skade for forbrukeren (§ 27 og § 3). Pakker som blir borte eller skadet i posten, er altså bondens.

Stripe kan trekke en negativ saldo fra bondens bankkonto i SEPA-land. Om det gjelder norske kontoer, er ikke sjekket. Da kunne knappen virket også når saldoen er tom.

## Norden

| Funksjon | Går det | Forbehold |
|---|---|---|
| **Svensk, dansk og finsk bonde** på samme plattform | Ja | Betalingen gjøres opp i bondens land og valuta |
| **Swish** | Ja | Bare privatkunder. Kan ikke reserveres eller trekkes fast. 1 % og 3 SEK, høyst 7 SEK |
| **MobilePay** | Ja | Private og bedrifter. Kan ikke trekkes fast. I Danmark 35 DKK i måneden i tillegg |
| **Billie** | Ja | Bedrifter i Norge, Sverige, Danmark og Finland, men ikke over landegrenser |
| **Trekk fra saldoen** hos en svensk bonde | Ja | Norge og EU regnes som samme område |
| **Rapportering av selgerne (DAC7)** | Nei | Stripes verktøy er en forhåndsversjon, og Norge er ikke med |

## Betalingsmåtene

| | Kort, Apple Pay, Google Pay | Vipps | Klarna | Billie | Swish | MobilePay |
|---|---|---|---|---|---|---|
| Pris i Norge | 2,4 % og 2 kr | 2,7 % og 3 kr (*verifiser*) | 2,99 % og 4 kr | 3,5 % og 2,50 kr | Sverige | Danmark og Finland |
| Privatkunder | Ja | Ja | Ja | Nei | Ja | Ja |
| Bedrifter | Ja | Nei | Nei | Ja | Nei | Ja |
| Deles med bonden | Ja | Ja | Ja | Ja | Ja | Ja |
| Lagres og trekkes senere | Ja | Nei | Ja | Nei | Nei | Nei |
| Fast trekk | Ja | Nei | Ja | Nei | Nei | Nei |
| Kan reserveres | 7 dager | 7 dager | Ja | Ja | Nei | Ja |
| På terminal | Ja | Nei | Nei | Nei | Nei | Nei |
| Status hos Stripe | Vanlig | Forhåndsversjon | Vanlig | Vanlig | Vanlig | Vanlig |

BankAxept finnes ikke hos Stripe. Slike kort trekkes som Visa eller Mastercard.

## Det Stripe ikke gjør

| Hva | Hvor det løses |
|---|---|
| E-faktura (EHF) | Fiken, for det vi fakturerer. Bondens eget system for det hun fakturerer |
| Faktura med bankbetaling i kroner | Bonden fakturerer selv, eller Billie |
| Månedsfakturaen fra oss til bonden, med mva | Fiken |
| Gavekort | Medusa |
| Vipps på terminal | QR-kode til betalingssiden |
| Ferdig terminal-app for plattformer | Leseren S700, eller en app vi lager |
| BankAxept | |
| Kvittering som holder som salgsdokumentasjon | Kassen vår |
| Rapportering til skattemyndighetene i Norden | Eksport fra våre egne data |

## Forslag til rekkefølge

Hvert trinn bygger på det forrige, og det første er det eneste store.

| Trinn | Hva | Gir | Størrelse |
|---|---|---|---|
| 1 | Betalingsmodul i Medusa, «Koble til Stripe» i admin, betalingsfilen i kassen, beskjeder fra Stripe, refusjon | Dropp kan betales med kort, Apple Pay og Google Pay | L |
| 2 | Utbetaling i to trinn, koblet til «Merk som sendt» | Forhåndssalg er trygt for kunden | M |
| 3 | Andelen per nivå, og abonnementet trukket fra første salg | Vi får betalt | S |
| 4 | Vipps, når Stripe har svart | Det norske kunder vil betale med | S |
| 5 | Kurs og selvplukk med betaling | Bruker trinn 1 på hendelser | M |
| 6 | «Betal til bonden» med QR-kode | Bod, marked, jorde og åpen hage | M |
| Senere | Swish og svenske bønder, betaling for stilker og oppdrag, faktura gjennom Billie, e-faktura for bøndene, bukettabonnement, terminal, gavekort | | |

**Bilaget for det vi selv tar betalt** er noe annet enn faktura som betalingsmåte. Andelen og abonnementet er salg fra oss til bonden, og de må ha et salgsdokument. Det trenger ikke bygges nå: med få bønder første sesong kan det skrives for hånd i Fiken en gang i måneden, fra en liste vi tar ut av Medusa. Jobben som lager det av seg selv, kan vente til det er mange nok bønder til at det tar tid. Regnskapsfører bør bekrefte at det holder.

**E-faktura (EHF) er lagt til side** (Marte 2026-12-21: «la oss ikke tenke for mye på det enn så lenge»). Det som er verdt å vite til det tas opp igjen:

- **Kravet er ikke langt fram.** Det gjelder fra 1.1.2027, når mottakeren kan ta imot. Bokføringspliktige under 50 000 kr i omsetning som ikke er mva-registrert, er unntatt.
- **Det løses av regnskapssystemene, ikke av oss.** Fiken sender EHF for det vi fakturerer. Bonden som fakturerer en butikk, sender fra sitt eget system. Derfor koster det oss ingenting å vente.
- **Stripe har ikke EHF** i dokumentasjonen jeg har lest. Om det kommer, vet jeg ikke.
- **Å sende faktura på bondens vegne kan være lov.** Bokføringsforskriften § 5-1-6 sier at den som formidler varer og tjenester, kan lage salgsdokument for flere leverandører i ett salgsdokument, med felles nummerserie. Om det dekker én faktura for én bonde, og hva det krever i praksis, er ikke undersøkt. Det er stedet å begynne.

## Det som må prøves i en testkonto

1. En betaling på en bondes vegne med andel, og at bondens navn står på betalingen.
2. Vipps på samme måte, og om kontoer av den nye typen (Accounts v2) kan ha Vipps mens den er en forhåndsversjon.
3. Å holde saldoen, betale ut en del, og betale ut resten.
4. Refusjon mens pengene står på saldoen, og etter at de er utbetalt.
5. Et lagret kort brukt hos to forskjellige bønder.
6. Abonnementet lagt på andelen, også når andelen blir større enn betalingen.
7. Én betaling overført til to bønder.

Senere, når faktura tas inn: Billie på en bondes vegne.

## Spørsmål til Stripe, i tillegg til dem i betalingslosning.md

1. Når betalingen lages hos oss på en bondes vegne og overføres senere: hvor lenge kan pengene stå på vår saldo?
2. Kan et lagret kort hos oss brukes til betalinger på vegne av forskjellige bønder?
3. Hvilke valg får en norsk kunde med Klarna?

Senere, når faktura tas inn: kan enkeltpersonforetak og privatpersoner ta imot Billie?

## Kilder

Lest i Stripes dokumentasjon 2026-12-21, av meg:

- Vipps: forhåndsversjon, engangsbetalinger, virker med deling, betalingslenker og faktura, ikke på terminal, ikke lagring, ikke bedrifter. [docs.stripe.com/payments/vipps](https://docs.stripe.com/payments/vipps)
- Måtene å dele en betaling på, også flere mottakere på én bondes vegne. [docs.stripe.com/connect/charges](https://docs.stripe.com/connect/charges)
- Refusjon som henter pengene tilbake, helt eller delvis, og andelen. [docs.stripe.com/connect/destination-charges](https://docs.stripe.com/connect/destination-charges)
- Abonnement på en selgers vegne, og begrensningene. [docs.stripe.com/connect/subscriptions](https://docs.stripe.com/connect/subscriptions)
- Faktura på en selgers vegne. [docs.stripe.com/connect/invoices](https://docs.stripe.com/connect/invoices)
- Bankoverføring: bare euro, pund, yen, pesos og dollar. [docs.stripe.com/payments/bank-transfers](https://docs.stripe.com/payments/bank-transfers)
- Billie: bedrifter, 30 dager, Norge med, virker med deling, høyst 250 000 kr. [docs.stripe.com/payments/billie](https://docs.stripe.com/payments/billie)
- Prisen på Billie i Norge, 3,5 % og 2,50 kr. [stripe.com/en-no/pricing/local-payment-methods](https://stripe.com/en-no/pricing/local-payment-methods)
- Klarna, Swish og MobilePay: hvem de gjelder for, og hva de kan. [Klarna](https://docs.stripe.com/payments/klarna), [Swish](https://docs.stripe.com/payments/swish), [MobilePay](https://docs.stripe.com/payments/mobilepay)
- Betalingslenker på en selgers vegne, QR-kode og grense for antall. [docs.stripe.com/connect/payment-links](https://docs.stripe.com/connect/payment-links), [docs.stripe.com/payment-links/share](https://docs.stripe.com/payment-links/share)
- «Velg beløp selv». [docs.stripe.com/payments/checkout/pay-what-you-want](https://docs.stripe.com/payments/checkout/pay-what-you-want)
- Terminal for plattformer, og at den ferdige appen ikke virker med Connect. [docs.stripe.com/terminal/payments/ready-made-apps/connect](https://docs.stripe.com/terminal/payments/ready-made-apps/connect)
- Telefonen som terminal: iPhone er en forhåndsversjon i Norge. [docs.stripe.com/terminal/payments/setup-reader/tap-to-pay](https://docs.stripe.com/terminal/payments/setup-reader/tap-to-pay?platform=ios)
- Trekk fra en selgers saldo: krav og områder. [docs.stripe.com/connect/account-debits](https://docs.stripe.com/connect/account-debits)
- Raskere utbetaling: i Norge bare til debetkort. [docs.stripe.com/connect/instant-payouts](https://docs.stripe.com/connect/instant-payouts)
- Holde utbetaling i høyst 90 dager. [docs.stripe.com/connect/manual-payouts](https://docs.stripe.com/connect/manual-payouts)
- Registrering av domene for Apple Pay og Google Pay. [docs.stripe.com/payments/payment-methods/pmd-registration](https://docs.stripe.com/payments/payment-methods/pmd-registration)
- Kjøp gjennom agenter: bare forsiden er lest. [docs.stripe.com/agentic-commerce](https://docs.stripe.com/agentic-commerce)

Fra vedlegget [kilder/2026-12-21-stripe-connect.md](kilder/2026-12-21-stripe-connect.md), ikke lest på nytt: prisene for kort, Klarna, terminal, abonnement (0,7 %), trekk fra saldo (1,4 %), tvist, Swish og MobilePay, lesernes priser, kravene til bonden ved kobling, tidene for utbetaling, og at Stripes verktøy for rapportering ikke har Norge.

Funksjonene våre er hentet fra notatene i dropp-arbeidet (`kasse.md`, `prismodell.md`, `teknisk-plan.md`, `oppdrag.md`, `stilker.md`, `fro.md`, `kart.md`, `design.md`) og fra modellene `hendelse` og `abonnement` i koden der.

Ikke funnet: en side om gavekort hos Stripe. At Klarna kan reserveres, står på Klarna-siden. For Billie står «manual capture» som støttet.
