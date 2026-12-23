# Slipp

Status: modell foreslått 2026-12-10 etter tilbakemelding fra Marte. Vist i mockupen, ikke bygget.

Butikken er bygget rundt slipp. Et slipp er en pulje plugger med én sendedato. Kunden plukker fra slippet, og brettet er åpent til vi begynner å pakke.

## Begreper

| Begrep | Hva |
|---|---|
| Slipp | En pulje plugger med felles sendedato. Eksempel: Aprilslippet, sendes i slutten av april |
| Vare i slipp | En sort i en bestemt form (i dag alltid plugg) som er med i slippet, med antall (sum av batchene). Enten sluppet eller «kommer» |
| Brett | Det én kunde har bestilt i ett slipp. Ett brett per kunde per slipp. Frakt betales én gang per brett |
| Plan | Det kunden har tenkt å kjøpe, men som ikke er sluppet ennå. Ikke bindende, ingenting er satt av |
| Ferdig pakke | Et kuratert utvalg bonden har satt sammen, med fast innhold. Kunden legger den til et antall ganger |
| Enhet | Hvor mange plugger av samme sort som selges sammen i et dropp. Bonden velger det når droppet settes opp. For Scoop er det tre |

«Brett» er kundens, «pakke» er det vi har satt sammen. Ordene holdes fra hverandre i butikken så «pakken din» ikke kan bety to ting.

En sort kan være med i flere slipp. Art og sort er forklart i [blomster.md](blomster.md).

## Livsløp

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Planlagt
  Planlagt --> Kommer: innholdet legges ut
  Kommer --> Åpent: slippet åpner
  Åpent --> Pakkes: vi starter pakking
  Pakkes --> Sendt
```

| Status | Kunden kan | Vi kan |
|---|---|---|
| Planlagt | Be om varsel | Annonsere navn og sendeuke |
| Kommer | Se sortene og planlegge | Legge til sorter, se hvor mange som planlegger hva |
| Åpent | Bestille og fylle på brettet med det som er sluppet. Be om varsel om det som kommer senere | Slippe flere sorter inn i slippet |
| Pakkes | Se brettet, ikke endre | Pakke |
| Sendt | Se brettet og dyrkeråd | |

## Regler

- **Ett slipp om gangen:** bestemt 2026-12-11. Siden for et slipp viser bare det som sendes i det slippet. Ingenting fra andre slipp står som valg der, fordi det ikke kan sendes sammen.
- **Bare det som er sluppet kan velges:** sorter som kommer senere i samme slipp står nederst som informasjon, med «Si fra til meg». De er ikke valg før de er sluppet.
- **Fyll på:** kunden kan legge til plugger så lenge slippet er åpent. Tillegg koster bare plantene.
- **Lås:** brettene låses når vi starter pakking. Det er en handling vi gjør, ikke en klokke. Kunden ser en omtrentlig dato.
- **Planlegg:** gjelder bare et slipp som ikke har åpnet, og skjer på det slippets egen side. Når slippet åpner, får kunden e-post og kan betale med ett klikk. Planen setter ikke av planter.
- **Interesse:** planene gir oss tall på hva folk vil ha før vi bestiller inn.
- **Flere slipp:** handler kunden i to slipp, blir det to brett og to frakter.
- **Minste første bestilling:** mockupen antar 3 plugger. Ikke bestemt.

Lås per slipp er valgt fordi det er enklest. Hvis pakkingen går over flere dager, kan låsen flyttes til det enkelte brettet uten at kunden merker forskjell.

## Ferdige pakker og enkeltplugger

Bestemt 2026-12-10: kunden kan velge ferdige pakker eller enkeltplugger, i samme slipp og på samme brett. Pakkene er der for dem som ikke vil velge sort for sort.

Endret 2026-12-18 av Marte, etter første utgave av droppsiden (se [design.md](design.md), «Droppsiden»):

- En pakke er kuratert, med fast innhold, for eksempel «En av alle». Kunden legger den til et antall ganger. Den har ikke lenger tre størrelser, og den er ikke en rekkefølge som gjentas.
- Enkeltsorter selges i en enhet bonden velger for droppet. For Scoop er det tre plugger av samme sort.
- Rabatten regnes av hvor mange plugger kunden har valgt selv til sammen, på tvers av sorter, og står som rabatt på totalen: «Du har X plugger». Kunden skal se hvor lite som mangler til neste trinn.
- Pakker har ikke rabatt.
- Bonden kan skru av rabatten for en sort. En slik sort teller ikke og får ikke avslag.

Ikke bestemt: trinnene i rabatten (droppsiden viser 5 % fra 6 og 10 % fra 12, tallene fra den gamle regelen per sort), og hva en pakke koster.

Punktene under om tre størrelser og gjentatt rekkefølge er den gamle modellen.

Slik er det vist i mockupen:

- Pakkene ligger øverst, enkeltpluggene under.
- En pakke kunden har valgt står som egen linje under brettet, med navn, antall og innhold. Brettet viser bare enkeltplugger og har fokus. Slik ser kunden hva som hører til hvilken pakke.
- En pakke tas bort som en helhet. Sortene i den kan ikke byttes ut. Vil kunden ha noe annet, plukker hun enkeltplugger.
- En pakke har navn, en setning og tre størrelser: 3, 6 og 12.
- Pakker kan gå på tvers av arter. «Blått og hvitt» har kornblomst, jomfru i det grønne og skabiosa.
- En pakke er en rekkefølge av sorter som gjentas til størrelsen er nådd. Da trenger vi bare å bestemme rekkefølgen én gang.

### Hva en pakke er i systemet

Endret 2026-12-11 etter innspill fra Marte: pakkens plugger skal ikke blandes inn blant enkeltpluggene på brettet.

Anbefaling: en pakke er en gruppe ordrelinjer, én linje per sort, merket med hvilken pakke de hører til.

- Kunden ser pakken som én ting, på brettet og i ordrebekreftelsen.
- Vi ser linjene per sort. Det holder fordelingen enkel (pro rata per sort), og lageret telles ett sted.
- Pakkelisten kan vise begge deler: pakkenavnet og hva som skal plukkes.

Prisen er summen av pluggene. Rabatt på pakker må løses som en rabattregel på gruppen.

Velg eget pakkeprodukt med egen pris og eget lager i stedet hvis pakkene skal pakkes ferdig på forhånd, eller hvis vi må binde oss til antall per sort hos leverandøren før salget starter.

### Bare i pakke

Fra Marte 2026-12-11: hovedgrunnen til pakker er at vi kanskje vil lukke Scoop, slik at den bare selges i pakke og ikke kan velges enkeltvis.

- Det er en bryter per sort i hvert slipp: «selges enkeltvis» eller «bare i pakke».
- En sort som bare selges i pakke står ikke i listen over enkeltplugger. Listen har en linje som sier det og viser til pakkene.
- Sortens egen side finnes fortsatt, med «selges bare i pakke» og lenke til pakkene.
- Andre pakker kan også inneholde sorten. «Blått og hvitt» har to Scoop-sorter.

I mockupen er alle Scoop-sortene satt til bare i pakke.

Følger av valget:

- Vi styrer selv hvor mange vi selger av hver Scoop-sort, og vet tallene før vi bestiller inn.
- En pakke er utsolgt når én av sortene i den er tom. Da må rekkefølgen i pakken endres, eller pakken stenges.
- Kunden ser aldri Scoop-blomstene på brettet, siden brettet bare viser enkeltplugger.

### Skjevt salg

Gjelder sorter som selges enkeltvis. De mest populære kan gå først. Mottrekk i stigende styrke:

1. Vis «få igjen», og sett sammen pakkene av det vi har mest av.
2. Maks antall per sort per brett.
3. Sett sorten til bare i pakke, se over.

## Planlegg brettet

Bestemt av Marte 2026-12-22 (Landingssiden, `docs/landingsside.md`, «Fjerde utgave»). Bygget 2026-12-22.

- **Når:** droppet er planlagt eller kommer. Da har droppsiden (`/bonde/<bonde>/dropp/<dropp>`) planflaten fra skissen i stedet for hyllene og skuffen (2026-12-23, se [landingsside.md](landingsside.md), «Droppet før det åpner»): fliser med sortene til venstre, og «Brettet ditt» til høyre. Et trykk på en sort legger én enhet i brettet (tre plugger i Scoop), for bare hele enheter kan lagres. Brettet har ingen grense. Ingen priser vises før droppet åpner. Under brettet står «Lagre brettet».
- **Første gang** åpner «Lagre brettet» et vindu for ny konto, med «Lagre med bare e-post» som valg. Er kunden logget inn, brukes kontoen. Etter det husker nettleseren nøkkelen (`_bk_plan_<dropp>`, 60 dager), og hun kan endre («Lagre endringene») eller slette brettet med ett trykk.
- **Lagret:** modellen `planlagt_brett` i dropp-modulen: droppet, e-posten, kontoen, linjene (droppvaren, antall og navnet), en tilfeldig nøkkel, språket og når e-posten ble sendt. Samtykket er hennes egen bestilling av den ene e-posten: når (`samtykke_at`), hvor (`samtykke_kilde`) og teksten hun så ved knappen (`samtykke_tekst`). Hun meldes ikke på nyhetsbrevet. Én rad per e-post i hvert dropp. Kommer noen uten nøkkel og uten konto med en e-post som alt har et brett, byttes nøkkelen.
- **Grense:** 30 lagringer i timen per besøkende (`src/lib/grense.ts`, med `x-bk-klient-ip` fra butikken).
- **Når droppet åpner** (bonden åpner det, eller jobben `apne-dropp` gjør det på `apner_at`), sender lytteren på `dropp.apnet` e-posten «<dropp> har åpnet, brettet ditt venter» med linjene, fristen og knappen «Hent brettet og bestill». Jobben `apne-dropp` sender det lytteren ikke fikk sendt. Ingen stille timer, for hun ba om beskjed med en gang. Følger hun også bonden, hoppes hun over i utsendingen om at droppet åpnet («Får e-posten om brettet hun lagret»): hun får én e-post.
- **Hente fram:** lenken er `/bonde/<bonde>/dropp/<dropp>?brett=<nøkkel>`. Linjene legges i handlekurven med en gang. Det som er tatt ut av droppet eller er mer enn det som er igjen, tas ut eller settes ned, og siden sier hva. Uten lenken, men med nøkkelen i nettleseren eller kontoen, tilbys brettet mens handlekurven er tom.
- **Slette:** fra brettet på siden, og lenken nederst i e-posten (`/bonde/<bonde>/dropp/<dropp>/brett/<nøkkel>/slett`, med en knapp, for lenkeskannere åpner lenker). Raden slettes helt. Når droppet pakkes eller er sendt, slettes brettene av jobben `apne-dropp`.
- **Ikke bygget:** at bonden ser hvor mange som har planlagt hva (Interesse over).

## Åpne spørsmål

- Skal en plan gi fortrinn når sorten slippes, for eksempel et døgn før alle andre?
- Kan kunden fjerne bestilte plugger før pakking? Det betyr refusjon.
- Må antallet gå opp i 3, 6 eller 12 på grunn av emballasjen, eller er fritt antall greit?
- Skal ferdige pakker være billigere enn de samme pluggene enkeltvis? Mockupen har samme pris.
- Når en sort i en pakke blir tom: bytter vi rekkefølgen, stenger pakken, eller lar kunden godta «nærmeste farge»?
- Pakke som gruppe av ordrelinjer eller som eget produkt, se over.
