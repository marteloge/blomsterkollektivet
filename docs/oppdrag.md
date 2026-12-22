# Oppdrag: en åpen markedsplass for bestillinger

Status: idé fra Marte 2026-12-22. Ikke tegnet eller bygget. Henger sammen med [stilker.md](stilker.md) (stilker til butikker, forespørsel som dialog), [blomsterbonder.md](blomsterbonder.md), [prismodell.md](prismodell.md) og [api-og-mcp.md](api-og-mcp.md).

## Det Marte har sagt

- Blomsterbutikker skal kunne koble Blomsterkollektivet til sin egen KI-agent og bestille gjennom den: «Jeg ønsker (farge) (type blomst) til uke (uke) i Rogaland.»
- Henvendelsen kan legges ut som et oppdrag, eller sendes til bestemte bønder som har blomster som passer.
- Det skal være en åpen markedsplass der man kan legge ut oppdrag:
  - bryllup og eventer;
  - buketter til bedrifter;
  - blomsterbutikker som bare vil ha levert lokale blomster.
- Marte er usikker på hvordan markedsplassen skal fungere.

## Hva som finnes fra før

- **Forespørsel** (`/foresporsel`, bygget 2026-12-21): kunden beskriver hva den trenger og sender til opptil fem bønder som passer. Bonden svarer i innboksen (`/admin/innboks`, bygget 2026-12-22).
- **Stilker** ([stilker.md](stilker.md), ikke bygget):
  - mine blomster, årshjulet og ukelisten;
  - en forespørsel er en dialog der begge kan endre, og bonden godkjenner til slutt;
  - ingen betaling eller levering i plattformen, og bonden fakturerer selv.
- **MCP for bonden** (bygget): bonden kobler sin egen KI til kontoen sin. Det som går ut til kundene, venter på bonden.

Et oppdrag er altså en forespørsel med to nye ting: den kan ligge åpen for alle bønder som passer, og kjøperen kan være en agent.

## Forslag til hvordan det virker

### 1. Oppdraget

Et oppdrag beskrives med faste felt, slik at både bønder og agenter kan matche på det:

| Felt | Eksempel |
|---|---|
| Hva | Stilker, buketter, brudebukett og pynt, plugger |
| Blomster og farger | «Rosa og hvit, gjerne scabiosa», fra plantebiblioteket når det går |
| Mengde | 200 stilker, 10 buketter |
| Når | Uke 24, eller en dato. Kan gjentas, for eksempel hver mandag |
| Hvor | Postnummer, henting eller levering, og hvor langt bonden kan kjøre |
| Budsjett | Valgfritt |
| Hvem | Privat, bedrift eller blomsterbutikk |

### 2. To måter å sende det på

- **Direkte:** til bestemte bønder, som forespørselen i dag.
- **Åpent:** oppdraget legges ut, og bønder som passer, får beskjed. Det som passer:
  - **Hvor:** postnummer og hvor langt bonden kjører.
  - **Hva bonden tar:** det hun har valgt under Profil.
  - **Hva bonden har:** blomstene og fargene i ukelisten eller årshjulet.

### 3. Bøndene svarer med et tilbud

Et tilbud har antall, pris, levering og et forbehold, for eksempel «bare 150 av de 200».
- Svaret starter en samtale i innboksen, slik at alt om oppdraget ligger på ett sted.
- Kjøperen kan ta ett tilbud eller dele oppdraget på flere bønder, for eksempel 120 fra én og 80 fra en annen.

### 4. Avtalen

- Når kjøperen godtar og bonden bekrefter, er det en avtale.
- Bonden leverer og fakturerer selv, som for stilker.
- Gjentatte oppdrag blir en fast avtale, for eksempel buketter til en bedrift hver uke, med en linje per levering.

### 5. Agenten til kjøperen

Kjøperen får sin egen MCP-tilkobling, med innlogging slik bondens har (OAuth). Agent for en bedrift krever at bedriften er verifisert. Verktøyene:

| Verktøy | Hva det gjør |
|---|---|
| `finn_blomster` | Farge, sort, uke og område, gir hvem som har hva |
| `legg_ut_oppdrag` | Åpent eller til bestemte bønder |
| `les_tilbud` | Tilbudene på oppdragene |
| `skriv_melding` | I samtalen om oppdraget |
| `godta_tilbud` | Venter på at et menneske bekrefter, fordi det er bindende |

Agenten kan finne, foreslå og forhandle, men ikke binde kjøperen alene.

## Rekkefølgen det må bygges i

1. **Innboks med samtaler.** Det er ryggraden: forespørsler, oppdrag og tilbud er alle samtaler med noe ved siden av.
2. **Mine blomster og ukelisten** ([stilker.md](stilker.md)). Uten dem kan vi bare matche på hvor bonden er og hva hun sier hun tar. «Rosa scabiosa i uke 24» trenger å vite hvem som har det.
3. **Åpne oppdrag og tilbud,** for bønder og kjøpere i nettleseren.
4. **Kontoer for kjøpere** (bedrift og blomsterbutikk) og MCP for kjøperen.

## Bestemt av Marte 2026-12-22

- **Alle med konto kan legge ut oppdrag og forespørsler,** både privatpersoner og bedrifter. Det krever ingen godkjenning.
- **Bedrifter kan få stempelet «Verifisert»,** som viser at selskapet er godkjent for å handle. Bedrifter må godkjennes før de handler som bedrift.
- **En daglig liste over nye oppdrag.** Hver dag det har kommet nye åpne oppdrag, sendes det ut en liste. Bestemt 2026-12-22.
  - **Listen på e-post er for Pro og Premium.** Bønder på Gratis ser de åpne oppdragene når de går inn i admin selv.
- **Hvem ser de åpne oppdragene:** alle godkjente bønder, i admin. Ingen ser dem uten å være logget inn.

### Forslag til den daglige listen (ikke bestemt)

- **Når:** én e-post om morgenen, klokken 07 norsk tid. Ingen e-post de dagene det ikke har kommet noe nytt.
- **Til hvem:** bønder på Pro og Premium som har listen på. Den er på som standard og kan slås av under Profil i admin, og hver e-post har en avmeldingslenke, slik de andre e-postene har. På siden for abonnement står den som noe som følger med Pro.
- **Hva den viser:** de oppdragene som har kommet siden forrige liste. Hvert oppdrag har type, uke eller dato, område, farger og blomster, og budsjett hvis det er oppgitt. Kjøperens navn og kontaktinfo står ikke der.
- **Rekkefølge:** de som passer med det bonden har oppgitt (område, hva hun tilbyr, sortene hennes) står først. De andre står under «Andre oppdrag». Bonden kan velge å få bare dem som passer.
- **Oppdrag sendt rett til en bonde** venter ikke på listen. De går til innboksen hennes med en gang, slik forespørsler gjør i dag.
- **Det samme står i admin:** en liste over åpne oppdrag, og en linje på Oversikt når det er nye.
- **Bygges på:** en jobb i `src/jobs`, slik utsendingene for følgere er bygget, og tekstene på bondens språk.

### Forslag til hvordan verifiseringen virker (ikke bestemt)

1. **Bedriften søker** fra kontoen sin med organisasjonsnummer.
2. **Kontroll i registeret:** organisasjonsnummeret sjekkes automatisk mot Enhetsregisteret. API-et er åpent og gratis, uten nøkkel ([Brønnøysundregistrene](https://www.brreg.no/bruke-data-fra-bronnoysundregistrene/datasett-og-api/data-om-virksomheter)). Kontrollen ser at foretaket finnes, er aktivt og ikke er konkurs eller under avvikling, og viser næringskoden.
3. **Marte godkjenner** i Medusa-admin, slik hun godkjenner bønder i dag. Registerkontrollen står ved siden av.
4. **Hva stempelet viser:** at bedriften finnes og er godkjent av oss. Det er ingen kredittsjekk.
5. **Sverige og Danmark** har egne registre (Bolagsverket og CVR). Ikke sjekket ennå.

### Faktura

- **For oppdrag og stilker fakturerer bonden selv,** som bestemt i [stilker.md](stilker.md).
  - Det er bonden som tar risikoen for at fakturaen ikke blir betalt.
  - Derfor ser bonden stempelet på oppdraget og tilbudet, og velger selv om hun gir faktura.
  - Forslag: «betaling på faktura» kan bare velges av verifiserte bedrifter.
- **For dropp, der betalingen går gjennom butikken,** krever faktura en betalingsløsning som tilbyr det. Dintero har faktura for bedrifter gjennom Two og Walley ([Two](https://docs.dintero.com/docs/checkout/two), [Walley B2B](https://docs.dintero.com/docs/checkout/walley-b2b)).
  - Two kontrollerer selv bedriften og personen som bestiller, og sender fakturaen.
  - Dinteros egen dokumentasjon sier at pengene ikke er garantert før Two har fått betalt. Det avhenger av avtalen.
  - Dette hører til valget mellom Stripe og Dintero i [betaling.md](betaling.md). Hva Stripe tilbyr bedrifter i Norden, er ikke sjekket.

## Spørsmål Marte må svare på

- **Kontaktinfo:** får bonden kjøperens kontaktinfo først når kjøperen svarer på tilbudet? Forslaget er ja, fordi det hindrer spam mot kjøperen og holder samtalen i appen.
- **Hva plattformen tar:** [prismodell.md](prismodell.md) sier ingen andel for stilker, fordi betaling og levering skjer utenfor. Alternativer:
  - en fast pris for kjøpere som bruker agent eller API, en egen plan for bedrifter;
  - åpne oppdrag som en del av Pro for bøndene.
- **Når det er bindende:** når kjøperen godtar, eller når bonden bekrefter etterpå? Og hva skjer ved avbestilling?
- **Hva gir stempelet ellers:** skal verifiserte bedrifter se priser uten mva?
- **Uenighet:** hvem tar en uenighet om kvalitet eller levering? Marte vil ikke ha noe med levering å gjøre.

## Å se på

- **[Rooted Farmers](https://rootedfarmers.com/for-wholesale):** gårder og kollektiver som selger til blomsterbutikker. Nevnt i [blomsterbonder.md](blomsterbonder.md).
- **Medusas startpakke for bedriftssalg:** har tilbud med dialog ([stilker.md](stilker.md), «Medusa»). Ikke sjekket om den passer når selgeren er en bonde.
