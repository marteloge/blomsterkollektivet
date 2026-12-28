# Følge og varsler

Status 2026-12-21: bygget etter dette notatet (bolk 3). Modulen `folging` (`apps/backend/src/modules/folging`), arbeidsflytene i `src/workflows/folging`, jobbene `apne-dropp`, `frist-snart`, `send-varsler` og `finn-manglende-utsendinger`, og sidene `/konto/varsler`, `/varsler/<lenke>` og `/varsler/av/<nøkkel>`. Påmeldingene i den gamle `varsel` flyttes over med `src/migration-scripts/flytt-varsel.ts`, og nyhetsbrevet på forsiden (`POST /store/varsel`) lager nå en følging. Sperring av adresser krever at webhooken settes opp i Resend, se [drift.md](drift.md). Skissene: [`../design/blaatrykk/konto-varsler.html`](../design/blaatrykk/konto-varsler.html) (innstillingene), [`../design/blaatrykk/folg.html`](../design/blaatrykk/folg.html) (følge en plante, og e-postene), og Følg-knappen på [`../design/blaatrykk/bonde.html`](../design/blaatrykk/bonde.html).

## Det Marte har sagt

2026-12-20:

- Man skal kunne følge en bonde og følge en plante, for eksempel for å få vite når noen legger ut et dropp med en blomst man ønsker seg.
- Kunden må ha gode innstillinger: se hva hun følger, skru av varsler for én bonde, og si nei til nyhetsbrevet fra Blomsterkollektivet.
- Den som følger en bonde, skal også få velge å få nyheter fra Blomsterkollektivet.
- På forsiden og ellers skriver man seg på nyhetsbrevet til Blomsterkollektivet.

Svar i skjema samme dag:

- **Man kan følge med bare e-post**, uten konto.
- **Listen er Blomsterkollektivets**, men bonden skal kunne nå følgerne sine gjennom oss. Å bruke listen til egen markedsføring skal kreve et abonnement.
- **Bonden skriver ikke egne e-poster nå.** Det kommer i abonnementet. Nå sendes bare faste e-poster om droppene: «åpnet», «siste mulighet» og lignende.

## Tre ting man kan si ja til

| Hva | Hva man får | Hvem sender |
|---|---|---|
| **Følge en bonde** | Nytt dropp åpner, de siste dagene før fristen, og nye kurs og dager i hagen. Hver av de tre kan slås av for seg | Blomsterkollektivet, med bondens navn i avsenderfeltet: «Blomster i Byen via Blomsterkollektivet» |
| **Følge en plante** | Et dropp med planten åpner, hos hvilken som helst bonde | Blomsterkollektivet |
| **Nyhetsbrevet** | Nytt fra kollektivet: nye bønder, sesongen, det som kommer | Blomsterkollektivet |

Kvitteringer og beskjeder om en bestilling (sendt, forsinket) er ikke markedsføring. De kommer alltid, og står ikke i innstillingene.

En plante kan følges som **slekt** («Skabiosa», alt med skabiosa) eller som **sort** («Banana Scoop»). Arten (Scabiosa atropurpurea mot caucasica) er for fint for de fleste. Den kan legges til senere uten å endre noe annet.

## Reglene, og hvorfor

- **Samtykke på forhånd.** Markedsføringsloven § 15 forbyr e-post med markedsføring til personer som ikke har sagt ja på forhånd. Unntaket for eksisterende kunder gjelder bare lignende varer fra samme selger, og bare hvis kunden fikk si nei da adressen ble samlet inn. Vi bruker det ikke, og spør heller. Det gjelder også e-posten til dem som har bestilt i et dropp, om at de kan legge til på bestillingen: kassen spør, og bare den som krysser av for ja, får den ([kasse.md](kasse.md), «E-post til dem som har bestilt»). Kilde: [Forbrukertilsynets veiledning](https://www.forbrukertilsynet.no/lov-og-rett/veiledninger-og-retningslinjer/forbrukertilsynets-veiledning-markedsforing-via-e-post-sms-o-l), [Datatilsynet](https://www.datatilsynet.no/personvern-pa-ulike-omrader/kundehandtering-handel-og-medlemskap/nyhetsbrev-epostlister-og-sms).
- **Hvert ja for seg.** Å følge en bonde er ikke et ja til nyhetsbrevet. Boksen for nyhetsbrevet står ved siden av, er tom, og må krysses av. Man kan følge uten å krysse av.
- **Ingen bekreftelse, men en velkomst-e-post** (Marte 2026-12-20: man skal ikke måtte bekrefte). Hun følger fra første trykk, og får med en gang «Du følger nå Blomster i Byen» med «Var det ikke deg? Meld av med ett trykk». Loven krever ikke bekreftelse, men at vi kan vise samtykket, og det gjør loggen under. Prisen: noen kan skrive inn andres adresse, og en skrivefeil sender e-post til en fremmed. Velkomsten gjør at den som ikke ba om det, kommer seg ut med ett trykk. Mange e-poster til adresser som ikke finnes, eller som blir merket som søppel, gjør at e-postene våre oftere havner i søppelposten. Derfor: fellen mot roboter som påmeldingen har i dag, en grense på hvor mange påmeldinger som kan komme fra samme sted, og adresser som ikke tar imot e-post, stoppes etter første forsøk.
- **Samtykket lagres.** Hva hun sa ja eller nei til, når, på hvilken side, og hvilken tekst hun så. Sier hun nei senere, lagres det også. Raden slettes ikke, for da kan ingen se at adressen har meldt seg av.
- **Avmelding med ett trykk i hver e-post.** Lenken melder av akkurat det e-posten gjaldt («Få ikke flere e-poster om Blomster i Byen»). E-posten har også `List-Unsubscribe` og `List-Unsubscribe-Post` ([RFC 8058](https://www.rfc-editor.org/rfc/rfc8058)), så Gmail og Apple Mail viser sin egen avmeldingsknapp. Gmail krever det av alle som sender mye ([Google](https://support.google.com/a/answer/15263077)).
- **Innstillingene uten innlogging.** Hver e-post har «Velg hva du får», en lenke som åpner innstillingene for den adressen uten passord. Lenken kan bare endre varslene, ikke se ordre eller konto.
- **Ikke for mye.** Høyst én e-post om dagen per bonde. Skjer flere ting samme dag, samles de. Man kan velge «Samlet én gang i uka» i stedet for «Når det skjer». En som følger både bonden og planten, får én e-post når droppet åpner, ikke to.
- **«Stopp all e-post»** gjelder alt unntatt kvitteringer, og står øverst i innstillingene. Det er det man leter etter når man er lei.

## Datamodell

Forslag, andre utgave 2026-12-20. Ny modul, `folging`. Den tar over dagens `varsel` i dropp-modulen (påmeldingene til nyhetsbrevet).

To halvdeler: **hvem lytter** (abonnent, følging, samtykke), og **hva som er sendt** (utsending, mottaker). Den andre halvdelen er det som gjør at samme hendelse aldri gir to e-poster, at grensen på én e-post om dagen per bonde kan holdes, og at bonden kan se «42 fikk beskjed».

| Modell | Felt | Regler |
|---|---|---|
| `abonnent` | `epost` (små bokstaver), `hvem` (jobb eller hobby), `onske`, `takt` (`straks` eller `uke`), `stoppet_at` (stopp all e-post), `sperret_at` og `sperregrunn` (adressen finnes ikke, eller hun har merket oss som søppel), `hemmelighet` (til lenkene) | `epost` er unik. Raden slettes aldri, så avmeldte adresser blir husket. Lenket til kundekontoen med `defineLink`, som `bonde-kunde` |
| `folging` | abonnenten, `mal_type` (`bonde`, `slekt`, `sort` eller `nyhetsbrev`), `mal_id` (tom for nyhetsbrevet), `valg` (for en bonde: `dropp`, `frist`, `hendelser`), `kilde` (siden), `opprettet_at`, `avsluttet_at` | Høyst én aktiv per abonnent og mål. Å følge igjen åpner den samme raden |
| `samtykke` | abonnenten, følgingen, ja eller nei, `tekst` (versjonen av teksten hun så), `kilde` (siden, innstillingene, eller avmeldingslenken i en e-post), tidspunktet | Bare nye rader, aldri endret. Det er beviset |
| `utsending` | `type` (`velkommen`, `dropp_apnet`, `frist_snart`, `ny_hendelse`, `nyhetsbrev`), `kilde_type` og `kilde_id` (droppet eller hendelsen), bonden, `laget_at` | Unik på type og kilde. Kommer samme hendelse to ganger, skjer ingenting andre gang |
| `mottaker` | utsendingen, abonnenten, `grunn` (følgingene som traff), `status` (`venter`, `samlet`, `sendt`, `hoppet_over`, `feilet`), `planlagt_at`, `sendt_at`, id-en fra Resend | Unik på utsending og abonnent. Én e-post per hendelse, selv om hun følger både bonden og planten |

- **Nyhetsbrevet er en følging** (`mal_type = nyhetsbrev`), ikke et eget felt. Da virker avmelding, samtykke og innstillinger likt for alt.
- **`mal_id` er ikke en lenke.** Den kan peke på en bonde, en slekt eller en sort, og Medusa-lenker går mellom to faste modeller. Når en bonde eller sort tas bort, avsluttes følgingene av en lytter på hendelsen.
- **En konto og en adresse slås sammen, når adressen er bevist.** Medusa sjekker ikke adressen når en konto lages, så hvem som helst kan lage en konto med en annen sin adresse. Kontoen kobles derfor til abonnenten først når hun har bevist at adressen er hennes: ved innlogging med Google (Google har bekreftet adressen) eller med lenke på e-post (lenken kom fram til adressen), eller med lenken i e-posten «Koble varslene til kontoen din», som sendes første gang hun åpner `/konto/varsler`, virker i to døgn og krever et trykk på en knapp (ikke bare at lenken åpnes). Til da viser `/konto/varsler` bare at e-posten er sendt, med «Send på nytt» (høyst tre i timen). Følger hun noe mens kontoen ikke er koblet, er det som å følge uten innlogging: velkomst med «Var det ikke deg?». Bare en koblet konto, eller lenken til innstillingene, kan åpne en sperret adresse igjen.
- **Lenkene i e-postene** er signert med hemmeligheten og sier hva de gjelder (abonnenten, og følgingen for avmelding). Ber hun om ny hemmelighet, slutter de gamle å virke.
- **Dagens påmeldinger** flyttes over: hver rad i `varsel` blir en abonnent med `hvem` og `onske`, en følging av nyhetsbrevet, og et samtykke med kilden «forsiden».

## Slik blir en hendelse til e-post

```mermaid
flowchart LR
  a["Hendelse: dropp.apnet, dropp.frist_snart, hendelse.lagt_ut"] --> b["Lytter lager én utsending (unik)"]
  b --> c["Finner abonnentene som lytter"]
  c --> d["Én mottaker per abonnent: venter"]
  d --> e["Jobb hvert 5. minutt: grense, takt, stille timer"]
  e --> f["Resend, med avmeldingslenke"]
  f --> g["Resend melder tilbake: kom ikke fram, søppel"]
  g --> h["Abonnenten sperres"]
```

**Hendelsene.** Tre av dem finnes ikke i dag:

| Hendelse | Når | Hvordan |
|---|---|---|
| `dropp.apnet` | Droppet får status `apent` | Arbeidsflyten som setter status, sender den. Jobben `apne-dropp` går hvert femte minutt, åpner dropp når `apner_at` er passert, og sender den samme hendelsen |
| `dropp.frist_snart` | Tre dager før `frist_at` | En jobb som går hvert kvarter, finner åpne dropp med frist innen tre dager, og sender hendelsen. Utsendingen er unik, så det skjer én gang per dropp. Jobben er `frist-snart` |
| `hendelse.lagt_ut` | Bonden lagrer en ny hendelse i admin | Bare for hendelser fram i tid. Retter hun en hendelse senere, sendes ingenting nytt |

**Hvem lytter.** For `dropp.apnet` er det:

- de som følger bonden med `dropp` på,
- de som følger en av sortene i droppet (droppvare, så `plantesort-droppvare`),
- og de som følger slekten til en av sortene (sort, så art, så slekt).

**Bonden er alle bøndene i droppet** (Marte 2026-12-23: «Følgere av medbonden, de må også få varsel»). Har droppet medbønder, får følgerne til hovedbonden og til hver godkjent medbonde e-posten, både når droppet åpner og tre dager før fristen. E-posten nevner alle bøndene («Scoop er åpent hos Blom i vase og Blomster i Byen») og lenker til droppet under hovedbonden. Avsenderen, «Du får denne e-posten fordi du følger …» og avmeldingen gjelder bonden mottakeren følger. Følger hun begge, får hun én e-post, fra hovedbonden. Grensen på én e-post om dagen regnes per bonde hun følger.

Det blir én liste. Den som er med flere ganger, får én mottakerrad med alle grunnene. Ute blir de som har `stoppet_at` eller `sperret_at`, og de som allerede har fått en e-post om samme utsending. For `dropp.frist_snart` er det bare de som følger bonden med `frist` på. Når kassen finnes, tas de som har bestilt i droppet bort. For `hendelse.lagt_ut` er det de som følger bonden med `hendelser` på.

**Sendingen** gjøres av en jobb hvert femte minutt, ikke i lytteren. Da stopper ikke et dropp med 2 000 følgere noe annet, og grensene kan holdes:

- **Høyst én e-post om dagen per bonde.** Har abonnenten fått e-post om samme bonde siste døgn, flyttes `planlagt_at` til neste morgen. Det som venter da, samles i én e-post (`samlet`).
- **`takt = uke`** flyttes til mandag morgen, og alt samles i én e-post.
- **Stille timer.** Ingen e-post mellom 21 og 08 norsk tid.
- **Velkomsten** går med en gang og teller ikke mot grensen.
- **Feil.** En e-post som feiler, prøves på nytt tre ganger, og blir så `feilet`. Det stopper ikke de andre.

**Avmelding med ett trykk** (`POST /varsler/av/<lenke>`) setter `avsluttet_at` på følgingen lenken gjelder, og lager et samtykke med nei. `List-Unsubscribe` og `List-Unsubscribe-Post` peker dit. E-posttjenesten vi har (`src/modules/epost-resend/service.ts`), sender bare emne og HTML. Den må også kunne sende egne felt i toppen av e-posten. Resend tar imot `headers` i samme kall (*verifiser*).

**Tilbakemelding fra Resend.** Resend kan melde fra når en e-post ikke kom fram, eller når mottakeren merket den som søppel (*verifiser* hvordan). Da settes `sperret_at`, så adressen ikke får flere e-poster. Søppel teller som «stopp all e-post».

**Det bonden ser** lages av de samme radene: antall aktive følginger av henne, og antall mottakere som fikk `sendt` for hver utsending.

## Så det bare virker

Marte 2026-12-20: arkitekturen må være god, så varslene bare virker. Ti regler:

1. **Hendelsen tapes ikke.** Lytteren kan feile, og meldingskøen i Medusa er bare i minnet lokalt. En jobb går derfor hver natt og leter etter det som mangler: et åpent dropp uten utsendingen `dropp_apnet`, en frist innen tre dager uten `frist_snart`. Det som mangler, lages. Fordi utsendingen er unik, gjør det ingenting om både lytteren og jobben lager den.
2. **Valgene sjekkes når e-posten sendes, ikke bare når den legges i kø.** Har hun meldt seg av, tatt pause eller blitt sperret mellom de to, hoppes hun over (`hoppet_over`, med grunn).
3. **Ingen e-post sendes to ganger.** Mottakerraden er unik, og id-en sendes til Resend som nøkkel, så et nytt forsøk etter en feil ikke gir en ny e-post (Resend tar imot `Idempotency-Key`, *verifiser*).
4. **Avmeldingslenken virker for alltid.** Hver mottakerrad har sin egen tilfeldige nøkkel, lagret i raden, og lenken er `/varsler/av/<nøkkel>`. Nøkkelen sier hvilken abonnent, hvilken følging og hvilken type e-post. Den er ikke laget av hemmeligheten til abonnenten, så den slutter ikke å virke om hemmeligheten byttes. Lenken til innstillingene bruker hemmeligheten, og kan byttes.
5. **Avmelding med ett trykk tåler å bli trykket to ganger** og krever ingen innlogging. Bare `POST` melder av: e-postprogrammets egen knapp (`List-Unsubscribe-Post`, RFC 8058) går rett til Medusa, og siden i nettleseren (`GET`) viser én tydelig «Meld av»-knapp først. Grunnen: lenkeskannere som Microsofts Defender SafeLinks åpner lenkene i e-posten før hun ser den. Meldte en `GET` av, ville mange bli meldt av uten å ha trykket. Avmeldingen skjer bare første gang for en nøkkel. Åpnes lenken igjen, endres ingenting, og siden viser det hun valgte sist.
6. **Sperrelisten gjelder alltid.** En adresse som ikke finnes, eller som har merket oss som søppel, får aldri e-post igjen fra noe i butikken, også om noen skriver den inn på nytt. Bare hun selv kan åpne den igjen, fra innstillingene.
7. **E-postene er kode med tester.** Hver e-post har en tekstutgave ved siden av HTML-en, avmelding i toppen og i bunnen, og en test som sjekker at den kan lages for alle typer. HTML-en bygges med tabeller og systemskrift som reserve.
8. **Domenet er satt opp for e-post.** SPF, DKIM og DMARC for avsenderdomenet, ellers havner e-postene i søppelposten uansett. Det hører til driften, se [drift.md](drift.md).
9. **Det kan ses.** En side i Medusa-admin, «Utsendinger»: hver utsending med antall som venter, er sendt, hoppet over og feilet. Søk på en adresse viser hva den har fått, og hvorfor («du følger skabiosa»). Det er det Marte trenger når en kunde spør.
10. **Lokalt sendes ingenting.** Uten nøkkel til Resend skrives e-postene i loggen, som i dag. I Medusa-admin kan hun sende en e-post til seg selv for å se hvordan den ser ut.

## Avmeldingen, så vi ikke mister kunden

Marte 2026-12-20: man skal kunne melde seg av detaljert, for denne typen e-post, for bonden, eller for alt, så vi ikke mister kunden. Skissen er [`../design/blaatrykk/varsler-av-valg.html`](../design/blaatrykk/varsler-av-valg.html) (valgene først, 28. desember), som bygger på [`varsler-av.html`](../design/blaatrykk/varsler-av.html).

**Ett trykk melder av det hun forventer.** Trykker hun «Meld av» i Gmail, eller lenken i bunnen av en e-post fra Blomster i Byen og så «Ingen e-post om Blomster i Byen» på siden, får hun ingen flere e-poster fra Blomster i Byen. Siden endrer ingenting før hun velger, for lenkeskannere åpner lenker i e-post av seg selv (regel 5). Hun er ikke meldt av alt, og ikke bare av påminnelsene om fristen. Det er det hun mente. Melder vi av mindre, kommer neste e-post fra samme bonde, og da trykker hun «søppel» i stedet. Det skader alle e-postene våre.

**Siden viser valgene først, som like store kort, med full avmelding sist.** Hvert valg er ett trykk. Et mildt valg virker uten at hun først er meldt av. Etter et valg står det som gjelder nå øverst, med «Angre». Åpnes lenken igjen, vises det hun valgte sist.

**En lenke får bare endre det lenken gjelder, og bare angre det den selv har gjort** (2026-12-28). Hvert valg lagrer feltene det endret, med verdien før og verdien valget satte (`for_valg` på mottakeren). Hvert valg er et lag. «Angre» setter tilbake ett lag om gangen, laget for det siden viser, felt for felt, men bare felt som fortsatt har verdien lenken satte, så det hun har endret i innstillingene eller med en annen lenke siden, står. For en følging teller bare om den er avsluttet, ikke når. «Angre» vises bare når det siden viser, er et valg lenken tok, og lenken fortsatt har satt det. Aldri på en sperret adresse. Et nytt valg er «Angre» for alle lagene og så det nye valget, bortsett fra «Meld av alt», og full avmelding på en stoppet adresse, som legges oppå som et nytt lag. Ligger stoppet over en avmelding, viser siden stoppet, og «Angre» tar bare det. Så viser siden avmeldingen, med sin egen «Angre». Et nei gitt med e-postprogrammets knapp oppheves bare av en side som viste det. Foran et mildt valg angres ikke et nei til nyhetsbrevet i samme velkomst: det oppheves bare av «Angre» eller av henne selv i innstillingene. Et mildt valg gjelder bare bonden eller planten, og åpner følgingen igjen med et ja om den var avsluttet. Det rører aldri «Stopp all e-post» eller en sperre, og avvises når adressen er stoppet eller sperret, uansett hvem som gjorde det. Er adressen stoppet, står bare kortet for full avmelding, for et nei skal alltid gå, og det legges oppå så stoppet står. Er stoppet satt med lenken («Meld av alt»), er «Angre» eneste vei tilbake. Er den sperret, står ingen kort. Siden viser bonden eller planten: er følgingen avsluttet, står det at hun ikke får flere e-poster om den. Reglene står samlet øverst i `apps/backend/src/workflows/folging/avmelding.ts`. E-postprogrammets knapp avslutter følgingene lenken gjelder og lagrer et nei, også når adressen er stoppet eller sperret, og rører aldri takt, pause eller stopp (bare `?alt=1` stopper).

| Valg | Hva det gjør |
|---|---|
| Angre | Det lenken gjorde, tilbake, felt for felt |
| Bare når hun åpner et dropp | Følgingen med bare `dropp` på |
| Behold alt unntatt påminnelser om fristen | Øverst når e-posten var «Tre dager igjen» |
| Samlet én gang i uka | `takt = uke` |
| Pause all e-post i 30 dager | `pause_til` på abonnenten, kommer av seg selv tilbake |
| Ingen e-post om Blomster i Byen | Full avmelding: `avsluttet_at` på følgingen. Velkomsten gjelder alt hun fulgte i det trykket |
| Meld av alt fra Blomsterkollektivet | `stoppet_at`. Boksen lister det hun følger. Kvitteringer kommer fortsatt |
| Hvorfor? (valgfritt, bare når hun er meldt av) | «Jeg har aldri bedt om dette» sperrer adressen. Svarene lagres som en grunn på samtykket, og blir en liste Marte kan lese |

For en plante og for nyhetsbrevet er valgene tilpasset: for en plante bare samlet i uka, pause og full avmelding (Marte 2026-12-28: ingen «Bare én sort»), og for nyhetsbrevet «Bare et par ganger i året».

Modellen trenger to felt til: `pause_til` på abonnenten, og `grunn` på samtykket.

## E-postene som sendes nå

Faste tekster, samme utforming for alle bønder. Bonden skriver ingenting selv. Utkast i skissen [`folg.html`](../design/blaatrykk/folg.html).

| Når | Til | Emne |
|---|---|---|
| Hun følger med en ny adresse | Adressen, med en gang | «Du følger nå Blomster i Byen». Med «Var det ikke deg? Meld av med ett trykk» |
| Et dropp åpner | Følgere av bonden med «Nye dropp» på, og følgere av en plante i droppet | «Scoop er åpent hos Blomster i Byen» |
| Tre dager før fristen | Følgere av bonden med «Siste dager» på | «Tre dager igjen: Scoop fra Blomster i Byen» |
| Bonden legger ut et kurs eller en dag i hagen | Følgere av bonden med «Kurs og dager i hagen» på | «Nytt kurs hos Blomster i Byen: Såkurs i drivhuset» |

- «Siste dager» skal ikke gå til den som allerede har bestilt i droppet. Det krever ordre, som ikke finnes ennå. Til da går den til alle med valget på.
- Plantevarselet sier hvilken plante det gjelder: «Du følger skabiosa. Scoop har tretten sorter.»

## Innstillingene

`/konto/varsler`, under Min side. Den samme siden åpnes fra lenken i e-posten, uten innlogging.

| Del | Innhold |
|---|---|
| Øverst | Adressen e-postene går til, og «Stopp all e-post» |
| Bønder du følger | Én rad per bonde med bilde og navn, tre brytere (nye dropp, siste dager, kurs og dager i hagen) og «Slutt å følge» |
| Planter du følger | Én rad per slekt eller sort, med hodet, og «Slutt å følge». Lenke til plantebiblioteket for å finne flere |
| Nyhetsbrevet | Av eller på, med «Jobb» eller «Hobby» |
| Hvor ofte | «Når det skjer» eller «Samlet én gang i uka» |

Endringene lagres med en gang og sier fra («Lagret»). «Slutt å følge» kan angres en stund etterpå.

## Det bonden ser

- **Antallet**, i admin: «128 følger deg». Ved hvert dropp: hvor mange som fikk beskjed da det åpnet.
- **Ikke adressene.** Listen kan ikke lastes ned.
- **Senere, i et abonnement:** egne e-poster til følgerne, sendt gjennom oss, med samme avmelding og samme grense for hvor ofte. Listen kan fortsatt ikke lastes ned. Den som følger en bonde, har sagt ja til e-post om bonden, ikke til at bonden får adressen.

## Adresser

| Side | Adresse |
|---|---|
| Innstillingene | `/konto/varsler` |
| Innstillingene fra en e-post | `/varsler/<lenke>` |
| Avmelding med ett trykk | `/varsler/av/<lenke>` (tar imot `POST` fra e-postprogrammet, og viser en side med «Meld av»-knappen ved `GET`) |
| Koble varslene til kontoen | `/varsler/koble/<lenke>` (fra e-posten, med en knapp som kobler) |

Alle har `noindex`.

## Spørsmål til Marte

- **Påmeldingene som finnes i dag** har sagt ja til nyhetsbrevet. Uten bekreftelse er de på lik linje med nye, og beholdes som de er.
- **Navnet på abonnementet** der bonden kan skrive til følgerne sine.
- **Skal antallet følgere stå på bondens side?** Bestemt (Marte 2026-12-20): nei, bare i admin.
