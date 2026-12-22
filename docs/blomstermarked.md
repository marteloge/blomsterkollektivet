# Blomstermarked

2026-12-22. Skisse i ren HTML, ikke bygget i butikken. Marte ba om et nytt produkt: et marked der flere blomsterbønder står sammen, med en arrangør, søknad og invitasjon, QR-betaling på standen, og en liste over hva hver bonde tar med, så folk kan planlegge hvem de skal gå til. «Her kan en gå bananas.»

Skissen ligger i `design/runde13/blomstermarked/`. Se den på `http://127.0.0.1:4180/runde13/blomstermarked/` (tjenesten fra `design/`, se [landingsside.md](landingsside.md)).

![Toppen på markedets side](bilder/blomstermarked-publikum-topp.png)

## Hvorfor

Sett på Instagram-profilen @blomivase (Fjola, «Blom i vase», Jæren, 5 805 følgere) 2026-12-22:

- Fjola arrangerer plantemarkeder selv og bruker mye tid på å reklamere for dem: «plantemarked på @ullandhaugokogard den 18. april», «plantemarked i Egersund på laurdag mellom 10.00 og 13.00», «det neste store plantemarkedet vårt er på Bryne torg laurdag 16. mai frå 10.00 til 13.00».
- Det kommer mange: «det ryktes at over 1000 personer tok turen [til Egersund]».
- Fjola vil ha flere bønder med: «om du har lyst til å bli med med eigen stand neste gong så vil eg veldig gjerne at du tek kontakt!»
- Påmelding til nyhetsbrevet går på melding: «send meg ei melding med mailen din så skriv eg deg på».
- Fjola forteller hva som blir med: stauder som er «potta opp», georginer, buketter.

Alt går altså gjennom innlegg og meldinger i dag. Produktet skal ta over det: en side for markedet, invitasjoner og søknader, en pakke med plakat og innlegg, e-post til følgerne, og betaling på standen.

Poenget er markedsføring. Én bonde når sine egne følgere. Seks bønder på samme torg når alle sine. I skissen er det 15 395 følgere til sammen mot Fjolas 5 805 alene. Det tallet er det største på arrangørens side.

## Rollene

| Rolle | Hvem | Gjør |
|---|---|---|
| **Arrangør** | En bonde på Blomsterkollektivet. I skissen Fjola | Oppretter markedet, inviterer, svarer på søknader, lager standplanen, deler pakken og ser tallene |
| **Bonde** | Bønder på plattformen. I skissen Marte | Svarer på invitasjon eller søker, legger ut hva som tas med, skriver ut QR-plakaten, pakker det som er holdt av, og ser salget |
| **Publikum** | Alle | Sier «Jeg kommer», planlegger runden, holder av, betaler på standen og følger bøndene |

## Flatene

Fem sider, lenket sammen med en svart fane øverst (den er et verktøy i skissen, ikke en del av designet). «Begynn på nytt» i fanen tømmer det skissen husker.

| Flate | Adresse | Innhold |
|---|---|---|
| 1. Markedet | `index.html`, `?tilstand=etter` | Navn, tid, sted, arrangør, «Jeg kommer», deling, bøndene som fliser med «Dette tar jeg med», «Min runde» med torgplan, praktisk informasjon, «Få beskjed om neste marked». Etter markedet: takk, tall, bilder og neste dato |
| 2. På markedet | `pa-markedet.html` | Telefonen på bred skjerm, hele siden på mobil. Skann, standen, kurven, betal, «Betalt», min runde og kjøpene |
| 3. Arrangøren | `arrangor.html` | Markedet, inviter bønder, søknader, standplan, markedsføring, hvem som kommer, og tallene etter |
| 4. Bonden | `bonde.html` | Invitasjonen, søk om plass, «Dette tar jeg med», QR-plakaten, det som er holdt av, og salget i dag |
| 5. Andre steder | `ellers.html` | Forsiden («Det skjer»), bondens side («Møt meg på marked») og kartet over bøndene |

Flatene henger sammen gjennom det skissen husker i nettleseren (nøkkelen `bk-runde13-marked`). Runden fra markedets side står på telefonen. Et kjøp på telefonen kommer i bondens salg. «Utsolgt» fra bonden står på telefonen. En vare bonden legger på bordet, står på markedets side. En søknad arrangøren godkjenner, gir en ny bonde på markedets side og i torgplanen. Ingenting sendes noe sted.

## Uttrykket

Blåtrykk fra runde 12 og anbefalingen fra runde 13, urørt: `blaatrykk.css` og `anbefalt/stil.css` ligger under, og `marked.css` har bare det som er nytt.

- **Plakaten i toppen** er en flis med bølgekant og en bukett av blomsterhoder fra alle bøndene, de største i midten. Datoen er et stempel som snurrer. Trykker man på et hode, legges varen i runden.
- **«Jeg kommer» slår et stempel ned** på plakaten, i trykkblått, og telleren går opp med én.
- **Hver bonde er en flis** med bølgekant og et stempel med plassnummeret. Flisen løfter og vrir seg når man holder over. «Dette tar jeg med» er et bord i bunnfargen med varene som en klynge, og en liste med pris, omtrent antall og et pluss.
- **Min runde er et brett som fylles.** Åtte groper, én per plass på torget. Det man merker, legger seg i gropen til bonden, og veien tegnes på torgplanen i rekkefølge fra inngangen.
- **Varer uten bilde får en av Martes tegninger** i trykkblått (georgine, revebjelle, tulipan, peon). Det skiller dem fra sorter med bilde, og bonden slipper å fotografere alt.
- **Rekkevidden står på trykkblått**, med det største tallet på siden.
- **«Betalt» fyller hele telefonen** i trykkblått, med ordet stort nok til å leses fra den andre siden av bordet.

![Bøndene og runden](bilder/blomstermarked-publikum-runde.png)

![Markedets side på mobil, toppen og runden](bilder/blomstermarked-publikum-mobil.png)

![Runden på mobil](bilder/blomstermarked-publikum-mobil-runde.png)

![Etter markedet](bilder/blomstermarked-etter.png)

## Flytene

**Publikum, før:** finner markedet (forsiden, bondens side, kartet, Instagram, plakaten) → ser bøndene og hva de tar med → merker varer og bønder → runden sorteres etter plass → «Jeg kommer» med e-post, og runden kommer kvelden før → kan holde av noe til henting.

**Publikum, på torget:** åpner runden eller skanner QR-koden på standen → standens side med det som ligger på bordet (det som er holdt av, ligger i kurven, det man merket står som forslag) → legger i kurven → betaler → viser «Betalt» → krysser av i runden.

![Telefonen: skann, standen, betal, «Betalt», runden, uten dekning](bilder/blomstermarked-telefon-flyt.png)

![Siden for telefonen på bred skjerm](bilder/blomstermarked-telefon-side.png)

![Telefonen er hele siden på mobil](bilder/blomstermarked-telefon-mobil.png)

**Arrangøren:** oppretter markedet (forhåndsvisning av kortet på forsiden mens man skriver) → inviterer bønder, nærmest først → godkjenner eller avslår søknader, med det bonden vil selge synlig → setter standplanen → deler pakken: plakat, innlegg, story, tekst, e-post → følger med på hvor mange som kommer → etter markedet: tall, anslag over besøkende, takk med neste dato.

![Arrangøren](bilder/blomstermarked-arrangor-topp.png)

![Inviter bønder](bilder/blomstermarked-arrangor-inviter.png)

![En søknad med det bonden vil ta med](bilder/blomstermarked-arrangor-soknad.png)

![Standplanen](bilder/blomstermarked-arrangor-standplan.png)

![Rekkevidden](bilder/blomstermarked-arrangor-rekkevidde.png)

![Pakken: plakat, innlegg og story](bilder/blomstermarked-arrangor-pakken.png)

![Tekst til deling og e-posten til følgerne](bilder/blomstermarked-arrangor-epost.png)

![Hvem kommer, og tallene etter](bilder/blomstermarked-arrangor-kommer.png)

![Arrangøren på mobil](bilder/blomstermarked-arrangor-mobil.png)

**Bonden:** får invitasjonen (eller søker på et annet marked) → svarer → legger ut hva som tas med, fra plantebiblioteket eller som egen vare, med pris, antall og om det kan holdes av → skriver ut QR-plakaten → pakker det som er holdt av → ser salget telle opp og merker det som er utsolgt.

![Invitasjonen](bilder/blomstermarked-bonde-invitasjon.png)

![Etter «Bli med»](bilder/blomstermarked-bonde-med.png)

![Dette tar jeg med](bilder/blomstermarked-bonde-tarmed.png)

![QR-plakaten til standen](bilder/blomstermarked-bonde-qr.png)

![Holdt av](bilder/blomstermarked-bonde-holdt.png)

![Salget i dag](bilder/blomstermarked-bonde-salg.png)

![Bonden på mobil](bilder/blomstermarked-bonde-mobil.png)

**Andre steder:** kortet for et marked skiller seg fra det én bonde arrangerer ved flere ansikter, blomster fra flere bønder og hvor mange som kommer.

![På forsiden, under «Det skjer»](bilder/blomstermarked-ellers-forsiden.png)

![På bondens side](bilder/blomstermarked-ellers-bondeside.png)

![På kartet over bøndene](bilder/blomstermarked-ellers-kart.png)

![Forsiden på mobil](bilder/blomstermarked-ellers-mobil.png)

## Valgene og hvorfor

**Én kurv og én betaling per stand.** Kunden betaler for det som er i hånda, til den som står bak bordet. Bonden ser «Betalt» for sine egne varer før de går fra bordet, og pengene går rett til bonden, som i droppene ([betaling.md](betaling.md)). Én kurv for hele markedet ville betydd å betale for planter man ennå ikke har fått, vise kvitteringen på seks stander, og dele én betaling på flere bønder. Ulempen er flere betalinger, men den neste er ett trykk, og alle kjøpene står samlet under «Kjøp» på telefonen.

**Vipps passer på markedet.** Varen leveres med en gang, så Vipps' regel om forskudd ([betaling.md](betaling.md)) gjelder ikke. Det som er holdt av, betales når det hentes, av samme grunn.

**Holde av, ikke forhåndsbetale.** Bonden velger hvilke varer som kan holdes av. Det ligger klart til kl. 11, og kunden betaler med QR-koden ved henting. Det som ikke er hentet, går tilbake på bordet. Ingen refusjoner, ingen forskudd, men noen kommer ikke. Se spørsmålene.

**Ingen app.** QR-koden åpner standens side i nettleseren. Hele markedet lagres på telefonen når siden åpnes, så stander, priser og runden virker uten dekning. Betalingen venter og prøver igjen. Står det stille, kan bonden ta kort eller kontant.

**Kø og jord på hendene.** Plakaten henger ved enden av køen, så man fyller kurven mens man venter. Bonden rører ikke telefonen: kunden skanner, betaler og viser skjermen, bonden får et pling, og salget telles av seg selv.

**«Betalt» som ikke kan være et skjermbilde.** Klokka går med sekunder, blomsten snurrer, og kjøpet har en kode som står i bondens liste.

**Standleie velger arrangøren:** gratis, fast pris per stand eller en andel av salget med QR-koden. Standardvalget er fast pris, trukket fra salget, så ingen må betale på forhånd og arrangøren slipper å kreve inn. Det krever at betalingen kan deles (Stripe Connect eller Dintero, se [betaling.md](betaling.md)). Med Vipps direkte må standleien faktureres.

**Hvem kan arrangere:** først bare bønder med side på Blomsterkollektivet. Da er arrangøren noen publikum kan følge, og pakken har en avsender. Senere kan steder og lag (en gård, et hagelag, et torg) være vertskap uten å selge selv. Arrangøren velger om alle bønder kan søke, eller bare de som er invitert.

**Rekkevidden er summen av følgerne.** På Instagram er det summen av følgerne til alle som er med, og innlegget lages som samarbeid så det står hos alle. På e-post er det de som følger en av bøndene her. Noen følger flere, så adressene telles bare én gang. Hver får e-posten fra bonden de følger.

**Runden følger plassene.** Torgplanen er en tegning arrangøren lager, ikke et kart. Plassene står i to rader, nummerert som en sløyfe fra inngangen, så runden sortert etter nummer er også veien man går.

**Tidspunkt i skissen.** Klokka på telefonen går fra 10.41 på markedsdagen, i takt med den ekte klokka, så tidene ser ut som på torget.

## Datamodell i Medusa (forslag)

En egen modul, `src/modules/marked`, koblet til `bonde`, `plantebibliotek` og Medusas egne modeller med lenker, slik `dropp` er bygget ([medusa.md](medusa.md)).

```mermaid
erDiagram
  BONDE ||--o{ MARKED : "arrangerer"
  MARKED ||--o{ MARKEDSPLASS : "har"
  MARKED ||--o{ MARKEDSDELTAKER : "har"
  BONDE ||--o{ MARKEDSDELTAKER : "er"
  MARKEDSDELTAKER |o--o| MARKEDSPLASS : "står på"
  MARKED ||--o{ MARKEDSSOKNAD : "får"
  MARKEDSDELTAKER ||--o{ MARKEDSVARE : "tar med"
  MARKEDSVARE ||--|| PRODUKTVARIANT : "er"
  PLANTESORT |o--o{ MARKEDSVARE : "selges som"
  MARKED ||--o{ MARKEDSBESOK : "«Jeg kommer»"
  MARKEDSVARE ||--o{ MARKEDSRESERVASJON : "holdt av"
  MARKEDSPLASS ||--o{ ORDRE : "solgt på"
```

| Modell | Felter | Hva |
|---|---|---|
| `marked` | `navn`, `handle`, `dato`, `fra`, `til`, `sted`, `adresse`, `lat`, `lng`, `antall_plasser`, `standleie_type` (`gratis`, `fast`, `andel`), `standleie_belop`, `standleie_prosent`, `trekk_fra_salg`, `soknadsfrist`, `hvem_kan_soke` (`alle`, `inviterte`), `om`, `status` (`utkast`, `publisert`, `avlyst`, `ferdig`), `anslag_besokende`, `torgplan` (json) | Markedet. Arrangøren er en lenke til `bonde` |
| `markedsplass` | `nummer`, `x`, `y`, `merknad` | En plass på torgplanen. Nummeret gir rekkefølgen i runden |
| `markedsdeltaker` | `status` (`invitert`, `ja`, `nei`, `godkjent`, `trukket`), `invitert_at`, `svart_at` | En bonde på et marked, invitert eller godkjent fra en søknad. Har en plass |
| `markedssoknad` | `hilsen`, `trenger_strom`, `status` (`ny`, `godkjent`, `avslatt`, `trukket`), `svar` | Søknaden, med varene bonden vil ta med (`markedsvare` med status søkt) |
| `markedsvare` | `navn`, `type` (`plugg`, `staude`, `knoll`, `bukett`, `fro`), `pris`, `antall_ca`, `kan_holdes_av`, `utsolgt`, `tegning` | «Dette tar jeg med». Selve varen er en produktvariant i Medusa, i en egen salgskanal for markeder, så kurv og ordre virker som ellers. Valgfri lenke til sorten i plantebiblioteket |
| `markedsbesok` | `epost`, `kunde_id`, `send_runde`, `kilde` (`instagram`, `epost`, `plakat`, `forside`, `kart`), `runde` (json med vare-id-er) | «Jeg kommer», og runden hvis den skal sendes kvelden før |
| `markedsreservasjon` | `antall`, `status` (`holdt`, `hentet`, `utlopt`), `hentes_for` | Det som er holdt av. Blir en ordrelinje når det betales på standen |

Lenker: `marked` ↔ `bonde` (arrangør), `markedsdeltaker` ↔ `bonde`, `markedsvare` ↔ `product_variant`, `markedsvare` ↔ `plantesort`, ordre ↔ `markedsplass` (hvor det ble solgt). Én ordre per kjøp på en stand. Kjøpskoden («3-047») er plassnummeret og et løpenummer.

Arbeidsflyter: `opprett-marked`, `inviter-bonde`, `svar-pa-invitasjon`, `sok-om-plass`, `behandle-soknad`, `sett-standplan`, `legg-ut-markedsvare`, `jeg-kommer`, `hold-av`, `betal-pa-standen`, `merk-utsolgt`, `avslutt-marked` (tallene og takken). Jobber: påminnelse dagen før, frigjøre det som er holdt av kl. 11.

## Funnet på i skissen

- Markedet: navnet, datoen (lørdag 15. mai 2027), plassene, torgplanen, standleien på 250 kr, 412 som kommer og alle tallene etter. Det ekte markedet på Bryne var 16. mai 2026.
- Fire av de seks bøndene (Søra hagen, Lyngbakken, Strå og stilk, Hagen på Hå), de fem andre på plattformen (Engen på Nærbø, Ruskeblom, Sjøbris blomster, Stille stilk, Kvisten) og alle navnene på folk utenom Fjola og Marte. Kontonavnene på Instagram utenom @blomivase.
- Følgertallene, utenom Fjolas 5 805.
- Alle varene, prisene og antallene. At Marte selger Scoop på markedet.
- Hilsenene, søknadene, kundene som har holdt av, kjøpene og kodene.
- De andre markedene (Ullandhaug 17. april og Egersund 8. mai 2027) og høstmarkedet.
- Tegningen av området rundt torget og kartet over Jæren. Bøndenes plassering på kartet.
- Bildene fra markedet er plassholdere fra Unsplash ([KILDER.md](../design/runde13/assets/KILDER.md)).
- QR-kodene er ekte og peker til `blomsterkollektivet.no/m/bryne27` og `/m/bryne27/s1` til `/s8`. Adressene finnes ikke. De er laget én gang med pakken `qrcode` (nivå H) og lagret som tall i `qr.js`. Ingen bibliotek lastes i skissen.

Hver side har et skissemerke nede til venstre som sier det viktigste.

## Sjekket

I Chromium (hodeløs) 2026-12-22, etter siste endring:

| Sjekk | Resultat |
|---|---|
| Alle fem flatene og `?tilstand=etter` på 1440 × 900, 1024 × 768 og 390 × 844 | Ingen feil i konsollen, ingen forespørsler som feiler, ingen rulling sidelengs (`scrollWidth` = `innerWidth`), og ingen synlige elementer utenfor kanten |
| Like id-er, bilder uten alt-tekst, skjemafelt uten ledetekst, knapper uten navn, antall `h1` | Ingen, og én `h1` per side |
| Markedets side | Plusset legger varen i runden, hodet flyr til gropen, veien tegnes. «Hold av» teller opp og ned. «Jeg kommer» stopper tom og ugyldig e-post, slår stempelet ned og teller 413. Filteret skjuler varer og bønder. Runden står igjen etter ny lasting |
| Tastatur | Tab når plussene i rekkefølge, Enter legger varen i runden, fokus er synlig |
| Telefonen | Skann → standen → «Legg i kurven» fra runden → betal → «Betalt» → runden er krysset av. Uten dekning stopper første forsøk med «Ingen dekning», og andre forsøk går |
| Mellom flatene | «Utsolgt» fra bonden står på telefonen. Kjøpet på telefonen står i bondens salg som «fra telefonen din». Godkjent søknad gir plass 7 på markedets side |
| Plakaten og storyen | Alt innhold får plass innenfor arket på alle tre bredder |
| Mindre bevegelse | Ingen animasjoner går på noen av sidene |
| Klassenavn | Sjekket mot `blaatrykk.css` og `anbefalt/stil.css`. Det som er felles, er brukt med vilje (knapper, meny, stempel, tegningene, «Det skjer»-feltet, e-postkortet) |

Egen kritikk underveis og rettet: buketten i toppen sto som et rutenett og er lagt som en bukett, plakaten for A3 og storyen fikk ikke plass (målene var regnet fra skjermen og ikke arket), merket «Med!» la seg over hilsenen, punktlisten ble ett ord per linje, tallene etter markedet brøt «kr» over to linjer, flisene etter markedet hadde en tom spalte, og på mobil sto alle varene til hver bonde, så siden ble svært lang. Nå står tre, og resten bak «Vis alle».

## Ikke sjekket

- Safari, Firefox og en ekte telefon. Ikke skannet QR-kodene med en telefon.
- Utskrift av plakatene (knappen åpner utskrift, med bare plakaten på arket).
- Skjermleser.

## Spørsmål til Marte

1. **Hvem kan arrangere?** Bare bønder på plattformen, eller også steder og lag som Ullandhaug gård og hagelag?
2. **Standleie:** skal den kunne trekkes fra salget? Da trengs betaling som kan deles (Stripe Connect eller Dintero), ikke Vipps direkte.
3. **Tar vi en andel av salget på markedet,** som i droppene, eller er markedet gratis for å få bønder og kunder inn?
4. **Holde av:** betale ved henting (skissen), eller betale på forhånd med refusjon? Hvor lenge skal det holdes?
5. **Varer på markedet** er produkter i Medusa, i en egen salgskanal. Skal de også kunne bestilles og sendes etter markedet?
6. **Kontanter og kort** ved siden av QR-koden: skal bonden kunne registrere dem, så tallene blir hele?
7. **Instagram-samarbeid:** hvor mange kontoer kan stå på ett innlegg? Må sjekkes før pakken lover det.
8. **Kartet og plassene:** skal arrangøren tegne torgplanen selv, eller holder en liste med nummer?
