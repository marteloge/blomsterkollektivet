# Semantisk søk i plantebiblioteket: arkitektur

Forslag 2026-12-19, etter at Marte ba om arkitekturen. Ingenting av dette er bygget. Det gjelder plantene i
biblioteket (slekt, art og sort), ikke droppene.

## Hva det skal løse

**Målet (Marte 2026-12-19): den beste opplevelsen av søk. Man skal kunne leke seg med å søke i fritekst på det man
ønsker.** Eksemplene hennes, og hva dagens søk svarer:

| Søk | I dag | Hva som mangler |
|---|---|---|
| rosa blomster | 6 riktige sorter | Ingenting |
| planter i skyggen | Ingen | Søket forstår ikke at «skyggen» er lysforhold. Og lys er ikke fylt ut for noen art |
| plnater i skyggen | Ingen | Det samme, og skrivefeilen |
| planter i skyggen med blomster | Ingen | Det samme |
| blomster som tåler regn | Ingen | Biblioteket vet ikke noe om regn. Det finnes ikke noe felt for det, og nesten ingen omtale |

Det betyr for arkitekturen under:

- **Søket kan ikke svare på det biblioteket ikke vet.** «Tåler regn» må stå et sted: som egenskap på sorten, eller i
  omtale og dyrkeråd. Søket skal finne det i våre opplysninger, ikke svare ut fra en modells egen kunnskap.
- **Vektorer alene er ikke nok, men vektorer sammen med ordsøk kommer langt.** Se prøven under. Da kan første utgave
  bygges uten språkmodell og uten nøkkel.
- **En språkmodell som tolk** er neste steg når målingen viser hva de to ikke klarer: utelukkelser («med blomster»),
  harde krav («over 80 cm») og å si «ingen treff». Det krever en nøkkel, og at søkene sendes til en tredjepart.

**Er vektorer nok? Prøve 2026-12-19.** Marte spurte. Samme modell (bge-m3), men teksten for hver plante har fakta
skrevet med ordene folk bruker: «For pollinatorer: bier, humler og sommerfugler liker den.», «Flerårig: kommer igjen
år etter år.», «Trives i skygge.» 23 tekster: de 13 sortene og 10 planter jeg skrev for prøven, tre av dem for skygge
og én med «tåler regn og vind» i omtalen. Fakta om de 10 er ikke kontrollert.

| Søk | Vektorer alene |
|---|---|
| rosa blomster | Riktig: tre rosa øverst |
| planter i skyggen | Riktig: de tre skyggeplantene øverst |
| plnater i skyggen | To av tre riktige. Skrivefeilen tåles |
| planter i skyggen med blomster | De to med blomster øverst, men bladplanten kom som nummer tre |
| blomster som tåler regn | Feil, selv om det sto «tåler regn» i teksten til én plante |
| blomster som bier liker | Feil, selv om det sto «bier» i teksten til to planter |
| gul blomst | Feil. Den gule sorten var ikke blant de tre første |

Samlet: riktig øverst på 8 av 12 søk, og 60 % riktige blant de tre første. Likhetene ligger tett (0,70 mot 0,69), og
tullesøket fikk 0,60.

Det vektorene bommet på, er søk der ordet står rett i teksten: regn, bier, gul. Det er nettopp det ordsøk finner.
Derfor: begge to over den samme teksten, flettet til én liste. Prøven er liten, og bare én åpen modell er prøvd med
denne teksten.

I dag finner søket en sort når man skriver navnet, serien, slekten eller en farge. Det finner ikke planter ut fra
hva man vil med dem. Søkene under er mine eksempler, i tillegg til Martes.

| Søk | Hva kunden mener |
|---|---|
| blomster jeg kan tørke | Bruk: tørkeblomst |
| blomster som bier liker | Bruk: for pollinatorer |
| kommer igjen år etter år | Levetid: flerårig |
| hvit blomst til brudebukett | Farge hvit, bruk snittblomst |
| noe som ligner på georgine | Planter med lik form og bruk |
| lettstelt sommerblomst som tåler litt skygge | Lys, og det som står i omtale og dyrkeråd |

## Hva jeg fant

Kontrollert i koden og med en prøve 2026-12-19.

**Medusa.** Søkemodulen har vektorfelt og kan blande nøkkelord og mening. Men Postgres-søket vi bruker, støtter det
ikke: koden avviser vektorsøk på den vanlige motoren («Vector search requires engine: lakebase»). Vektorsøk i Medusa
finnes bare i [Medusa Search](https://docs.medusajs.com/cloud/search), som hører til Medusa Cloud. Medusa har to
ferdige søkeleverandører, Postgres og Medusa Search, og man kan skrive sin egen. Det jeg skrev tidligere samme dag, om
at Medusa støtter dette hos oss, var for optimistisk.

**Dagens søk** mot de 13 sortene som ligger inne:

| Søk | Treff i dag |
|---|---|
| gul, hvit, pollenfri, tofarget skabiosa | Riktige sorter |
| hvit blomst til brudebukett | Ingen. Alle ordene må finnes i teksten |
| snittblomst, ettårig | Ingen. Bruk og levetid ligger som faste verdier, ikke som søkbar tekst |
| blomster jeg kan tørke, blomster som bier liker | Ingen |
| sweet pea | Alle 13. Feilstavingssøket slår til på «sweet scabious» |

**Prøve med vektorer.** Tre åpne modeller kjørt lokalt i Node (`@huggingface/transformers`), 13 søk mot 20 tekster: de
13 sortene, og 7 planter jeg skrev for prøven (zinnia, risp, blomsterert, georgine, solhatt, honningurt,
evighetsblomst). Fakta om de 7 er ikke kontrollert, og de ligger ikke i biblioteket.

| Modell | Riktig sort øverst | Minne | Tid per søk |
|---|---|---|---|
| multilingual-e5-small | 3 av 12 | 1,7 GB | 2 ms |
| multilingual-e5-base | 3 av 12 med lange setninger, 6 av 12 med korte tekster | 2,3 GB | 4 ms |
| bge-m3 | 6 av 12 med begge | 1,6 GB | 15 ms |

Det trettende søket var tullesøket. Jeg har talt for hånd hva som er riktig, og e5-small er bare prøvd med lange setninger.

- Det som virket: «noe som dufter godt» fant blomsterert, «georginer» fant georginen, «blomster jeg kan tørke» fant
  evighetsblomst og risp, «tofarget skabiosa» fant Hoop Scoop.
- Det som ikke virket med noen modell: «blomster som bier liker» fant ikke plantene for pollinatorer, og «kommer igjen
  år etter år» fant ikke de flerårige.
- Tullesøket «sykkelpumpe» fikk nesten like høy likhet som ekte søk (0,61 mot 0,69 til 0,78 med bge-m3). Det er
  vanskelig å sette en grense for når søket skal si «ingen treff».
- Tallene i tabellen er grove. Prøven er liten, og jeg har ikke prøvd betalte modeller, for det finnes ingen nøkkel.

**Hva det betyr.** Det meste folk spør om, er egenskaper vi har som faste felt: farge, bruk, levetid, lys, høyde,
blomstring. Der er vektorer upresise, og et filter er eksakt. Vektorer hører hjemme der svaret står i fri tekst
(omtale og dyrkeråd), og i «ligner på». Den frie teksten finnes nesten ikke ennå.

## Arkitekturen

Tre lag som virker sammen. Hvert lag kan bygges og måles for seg.

```mermaid
flowchart TD
  Q["Søket: «rosa blomst jeg kan tørke»"] --> T["1. Tolken: kjente ord blir filtre"]
  T -->|"farge rosa, bruk tørkeblomst"| F["Filtre"]
  T -->|"ordene som er igjen"| N["2. Navnesøket (finnes i dag)"]
  T -->|"hele søket"| V["3. Meningssøket: vektorer"]
  F --> S["Sammenstilling"]
  N --> S
  V --> S
  S --> R["Treff, og hva søket ble tolket som"]
```

### 1. Tolken: ord blir filtre

- En ordliste som oversetter ord til de faste verdiene: «tørke» til bruk tørkeblomst, «bier» og «humler» til bruk
  pollinator, «bukett» til snittblomst, «år etter år» og «staude» til flerårig, «skygge» til lys, månedsnavn og
  årstider til blomstring.
- Verdiene er få og faste (10 fargegrupper, 6 bruksområder, 3 levetider, 3 lysforhold), så listen blir overkommelig.
- Kunden ser tolkningen som merker hun kan ta bort: «Tørkeblomst ✕». Da kan hun rette en feil tolkning, og vi ser
  hva som blir misforstått.
- Tolken er ett sted i koden med én oppgave: tekst inn, filtre og restord ut. Første utgave er ordlisten. Senere kan
  en språkmodell gjøre samme jobb bak samme grensesnitt, med ordlisten som reserve når modellen er nede.
- Krever at indeksen får flere felt å filtrere på: lys, høyde og blomstring. Farge, bruk, levetid og egenskaper er
  der allerede.

### 2. Navnesøket

Det som finnes i dag: navn, serie, slekt, art og andre navn, med treff på begynnelsen av ord. Det får bare ordene
tolken ikke brukte. Feilstavingssøket bør få en strengere grense, se «sweet pea» over.

### 3. Meningssøket: vektorer

- **Teksten** per sort er navn, slekt, art, farge, egenskaper, omtale og dyrkeråd. Om den skal være korte stikkord
  eller hele setninger, må måles. I prøven hjalp korte tekster den ene modellen og ikke den andre.
- **Lagring** i en egen tabell i plantebibliotek-modulen: sorten, hvilken modell, en sjekksum av teksten, og
  vektoren. Sjekksummen gjør at en sort bare regnes på nytt når teksten er endret.
- **Oppdatering** på de samme hendelsene som dagens indeks (`plantesort.created`, `updated`, `deleted`). De sendes
  allerede når en art eller slekt endres.
- **Søk** uten pgvector: alle vektorene ligger i minnet, og søket sammenlignes med alle. 2 000 sorter med 1 024 tall
  hver er 8 MB. Det er et bevisst tak: over noen titusen sorter, eller flere Medusa-prosesser som må holdes like,
  flyttes de til pgvector eller Medusa Search.
- **Modellen** ligger bak ett grensesnitt (tekst inn, vektor ut), så den kan byttes. Valget tas etter måling, ikke før.
- **«Sorter som ligner»** på sortssiden kan lages av de samme vektorene uten noe nytt.

### Sammenstillingen

Filtrene fra tolken er harde: en sort som ikke er tørkeblomst, vises ikke. Navnesøk og meningssøk gir hver sin
rangering, og de flettes (reciprocal rank fusion). Et treff på navn går alltid foran. Meningssøket alene får ikke
fylle en tom liste med svake treff.

## Andre veier

| Vei | For | Mot |
|---|---|---|
| Medusa Search (Medusa Cloud) | Vektorsøk innebygd i søkemodulen vi bruker | Binder driften til Medusa Cloud. Drift er ikke valgt. Løser ikke egenskapsspørsmålene |
| Egen søkemotor (Meilisearch, Typesense) | Ferdig blanding av nøkkelord og mening | En tjeneste til å drifte, og en egen søkeleverandør å skrive. For mye for noen hundre sorter |
| pgvector i databasen | Standard, og tåler mange sorter | Annet databasebilde, og ingen gevinst før biblioteket er stort |
| Bare vektorer, uten tolk | Minst kode | Prøven: riktig øverst på halvparten, og feil på akkurat egenskapsspørsmålene |

## Måling

Uten en fasit vet vi ikke om søket blir bedre.

- Et testsett i repoet: 20 til 30 søk fra Marte og Fjola, med sortene som skal komme opp.
- Et skript som kjører settet og teller riktig sort øverst og blant de fem første, for hvert lag for seg og samlet.
- Kjøres før ordlisten, modellen eller grensene endres.

## Rekkefølge

Endret 2026-12-19 etter prøven «Er vektorer nok?».

1. Testsettet, med Martes søk som start.
2. Teksten per plante, med fakta skrevet med ordene folk bruker. Den er grunnlaget for både ordsøk og vektorer.
3. Ordsøk og vektorer over den teksten, flettet. Ingen nøkkel. Mål mot testsettet.
4. Innhold: lys, egenskaper, omtale og dyrkeråd. Uten det har søket lite å finne.
5. Tolken, med språkmodell, der målingen viser at steg 3 ikke holder. Krever nøkkel.

## Det Marte må ta stilling til

1. **Starte med tolken?** Den løser flest av eksempelsøkene, men er ikke det folk vanligvis mener med semantisk søk.
2. **Lokal modell eller betalt tjeneste** til vektorene. Lokal: ingen nøkkel og ingenting sendes ut, men Medusa trenger
   rundt 2 GB minne til. Betalt: trolig bedre på norsk (ikke prøvd), og søkene sendes til en tredjepart.
3. **Drift.** Medusa Cloud gir vektorsøk uten egen kode. Det bør telle med når drift velges.
4. **Testsøkene.**

## Åpent

- Betalte modeller er ikke prøvd.
- Hvor grensen går for «ingen treff» i meningssøket.
- Om ordlisten skal kunne rettes i admin, eller ligge i koden.
- Hva «høy» og «lav» betyr i centimeter.
