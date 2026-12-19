# Semantisk søk i plantebiblioteket

Notat 2026-12-19. Marte ba meg gjøre meg opp en mening og skrive ned alt, så bygger vi det senere. **Ingenting er
bygget.** Det gjelder plantene i biblioteket (slekt, art og sort), ikke droppene.

## Målet

Den beste opplevelsen av søk. Man skal kunne leke seg med å søke i fritekst på det man ønsker (Marte 2026-12-19):
«rosa blomster», «plnater i skyggen», «planter i skyggen med blomster», «blomster som tåler regn».

## Det jeg mener vi skal bygge

1. **Hver plante får en søketekst av korte setninger**, laget av opplysningene våre med ordene folk bruker:
   «Trives i skygge.», «For pollinatorer: bier, humler og sommerfugler liker den.», «Flerårig: kommer igjen år etter år.»
2. **To søk over den samme teksten, som utfyller hverandre:**
   - **Ordsøk** for det som står der med samme ord. Presist, og riktig når kunden vil ha flere ting på én gang.
   - **Meningssøk med vektorer** for det som er sagt med andre ord, og for skrivefeil. Én vektor per setning, ikke
     per plante.
3. **Treffet viser setningen som traff**: «Trives i skygge.» Da ser kunden hvorfor planten kom opp.
4. **En lokal, åpen modell** (bge-m3) lager vektorene. Ingen nøkkel, og ingen søk sendes ut av huset.
5. **Vektorene lagres i Postgres og sammenlignes i minnet.** pgvector når biblioteket blir stort.
6. **En språkmodell som tolk kommer senere**, for det de to søkene ikke klarer. Den krever nøkkel.
7. **Et testsett med fasit** bestemmer om en endring er en forbedring.

Det viktigste er likevel ikke teknikken: **søket kan ikke svare på det biblioteket ikke vet.** Lys er ikke fylt ut for
noen art, og ingenting sier noe om regn. Se «Innhold».

## Hvorfor: det jeg har prøvd

Alt under er kjørt 2026-12-19. Prøvene er små: 13 søk mot 23 tekster, der 13 er sortene som ligger inne, og 10 er
planter jeg skrev for prøven (zinnia, risp, blomsterert, georgine, solhatt, honningurt, evighetsblomst, astilbe,
løytnantshjerte, bladlilje). Fakta om de 10 er ikke kontrollert, og de ligger ikke i biblioteket. Jeg har talt for
hånd hva som er riktig. Betalte modeller er ikke prøvd, for det finnes ingen nøkkel.

### Dagens søk

| Søk | Treff i dag | Hvorfor |
|---|---|---|
| rosa blomster | 6 riktige sorter | |
| planter i skyggen | Ingen | Lys er ikke søkbart, og ikke fylt ut |
| plnater i skyggen | Ingen | Det samme |
| blomster som tåler regn | Ingen | Biblioteket vet ingenting om regn |
| snittblomst, ettårig | Ingen | Bruk og levetid er faste verdier, ikke søkbar tekst |
| hvit blomst til brudebukett | Ingen | Alle ordene må finnes i teksten |
| sweet pea | Alle 13 | Feilstavingssøket slår til på «sweet scabious» |

Søket er dessuten satt opp for engelsk, som er standard i Medusa. Da er «skyggen» og «skygge» to ulike ord, og «i» og
«med» teller som søkeord. Med norsk oppsett i Postgres blir «planter i skyggen med blomster» til plant, skygg og
blomst, og «skyggen» treffer «skygge». Prøvd direkte i databasen. («Bier» treffer ikke «bie». Det er ikke perfekt.)

### Medusa kan ikke vektorsøk hos oss

Søkemodulen har vektorfelt, men Postgres-søket vi bruker, avviser det («Vector search requires engine: lakebase»).
Det finnes bare i [Medusa Search](https://docs.medusajs.com/cloud/search) på Medusa Cloud. Medusa har to ferdige
søkeleverandører, Postgres og Medusa Search. Vektorene må altså bygges ved siden av søkemodulen, eller driften må
legges til Medusa Cloud.

### Hvilken modell, og hvordan teksten deles

| Oppsett | Riktig plante øverst | Riktige blant de tre første |
|---|---|---|
| multilingual-e5-small, én vektor per plante | 3 av 12 | |
| multilingual-e5-base, én vektor per plante | 3 til 6 av 12 | |
| bge-m3, én vektor per plante | 8 av 12 | 60 % |
| **bge-m3, én vektor per setning** | **11 av 12** | **92 %** |

Med én vektor per plante drukner det ene ordet kunden spør om, i resten av teksten: «blomster som tåler regn» fant
ikke planten som hadde «tåler regn og vind» i omtalen. Med én vektor per setning, der plantens beste setning teller,
fant søket den. Alle søkene til Marte ga riktig plante øverst:

| Søk | Øverst | Setningen som traff |
|---|---|---|
| rosa blomster | Tre rosa sorter | «Fargen er rosa.» |
| planter i skyggen | De tre skyggeplantene | «Trives i skygge.» |
| plnater i skyggen | De samme tre | «Trives i skygge.» |
| planter i skyggen med blomster | De to med blomster, og bladplanten som nummer tre | «Trives i skygge.» |
| blomster som tåler regn | Planten med regn i omtalen | «Stive stilker som tåler regn og vind.» |
| blomster som bier liker | De to plantene for pollinatorer | «For pollinatorer: bier, humler …» |
| kommer igjen år etter år | Flerårige | «Flerårig: kommer igjen år etter år.» |

Det ene som bommet, var «store blomster». Størrelsen står som tall («Blomsten er 6–7 cm.»), og tall forstår modellen
ikke. Se «Søketeksten».

Tullesøket «sykkelpumpe» fikk 0,65 i likhet. Det svakeste riktige treffet fikk 0,74. Det er rom for en grense mellom,
men den må settes med testsettet.

**Krympet modell.** bge-m3 finnes i en krympet utgave (545 MB mot 2,2 GB). Den ga de samme treffene, og brukte 7 ms
per søk. Minnet var rundt 2 GB i begge utgaver. Modellen lastes på under ett sekund når filen ligger på disken.

### Flere ønsker på én gang

Seks søk som «rosa blomster i skyggen» og «ettårig blomst for bier», prøvd med vektorer på tre måter. Ingen av dem
ga riktig plante øverst på mer enn 4 av 6. «Ettårig blomst for bier» ga den flerårige solhatten øverst: for modellen
er ettårig og flerårig nesten det samme.

Her er ordsøket bedre. Når alle ordene må finnes, gir «rosa» og «skygge» bare plantene som har begge. Derfor trengs
begge søkene. Der kunden bruker andre ord enn våre *og* ønsker flere ting, holder ingen av dem. Det er tolkens jobb.

## Arkitekturen

```mermaid
flowchart TD
  P["Plante: fakta, omtale, dyrkeråd"] --> ST["Søketekst: korte setninger"]
  ST --> OI["Ordindeks (Medusas søk, norsk)"]
  ST --> VI["Vektor per unike setning"]
  Q["Søket"] --> O["Ordsøk: alle ordene må finnes"]
  Q --> V["Meningssøk: beste setning per plante"]
  OI --> O
  VI --> V
  O --> F["Fletting: navn, så ordtreff, så meningstreff over grensen"]
  V --> F
  F --> R["Treff, med setningen som traff"]
```

### Søketeksten

Én funksjon lager setningene for en sort, av sorten, arten og slekten. Den er grunnlaget for begge søkene.

| Kilde | Setning |
|---|---|
| Navn, serie, art, slekt, andre navn | «Banana Scoop, sørgeskabiosa.» |
| Farge | «Fargen er lys gul.» |
| Levetid | «Ettårig.» · «Flerårig: kommer igjen år etter år.» |
| Bruk | «Snittblomst: passer i buketter og vaser.» · «Tørkeblomst: kan tørkes.» · «For pollinatorer: bier, humler og sommerfugler liker den.» |
| Lys | «Vil ha sol.» · «Trives i halvskygge.» · «Trives i skygge.» |
| Egenskaper | «Duft.» · «Pollenfri.» |
| Tall | «Store blomster.» når blomsten er over en grense. «Høy.» og «Lav.» for høyden. Grensene må Marte sette |
| Blomstring | «Blomstrer fra juli til september, på sensommeren.» |
| Omtale og dyrkeråd | Delt i setninger, som de står |

- Setningene for de faste verdiene er de samme for alle planter, så de regnes én gang. I prøven hadde 23 planter 58
  unike setninger.
- Ordene i setningene er en ordliste i praksis, bare på plantens side i stedet for på søkets. Den må stelles: kommer
  det søk som ikke treffer, legges ordet til i setningen.
- Setningene skal bare si det som står i feltene. «Flerårig: kommer igjen år etter år» er en omskriving. «Lettstelt»
  er en påstand, og hører hjemme i omtalen hvis noen har skrevet den.

### Ordsøket

Medusas søkemodul, som i dag, med tre endringer:

- **Norsk** i stedet for engelsk (`language: "norwegian"` på Postgres-søket).
- **Søketeksten blir et søkbart felt** i indeksen for sortene.
- **Fyllord fra faget tas bort før søket**: blomst, blomster, plante, planter. Ellers må «blomster» stå i teksten for
  at «rosa blomster i skyggen» skal treffe.

Alle ordene som er igjen, må finnes. Det siste ordet treffer også som begynnelsen på et ord, som i dag.
Feilstavingssøket beholdes for navn, men får en strengere grense, se «sweet pea».

### Meningssøket

- **Lagring:** to tabeller i plantebibliotek-modulen. Én med hver unike setning og vektoren dens (setning, modell,
  vektor). Én som sier hvilke setninger en sort har. Vanlige kolonner, ingen utvidelse i databasen.
- **Oppdatering:** en lytter på `plantesort.created`, `updated` og `deleted`, de samme hendelsene som ordindeksen
  bruker. De sendes allerede når en art eller slekt endres. Lytteren lager setningene på nytt, regner vektor for dem
  som er nye, og rydder bort dem ingen bruker. Et skript fyller opp første gang.
- **Søket:** søketeksten blir en vektor (7 til 15 ms). Den sammenlignes med alle setningene i minnet. Hver plante får
  likheten til sin beste setning. Planter under grensen er ikke med.
- **Minnet:** vektorene leses fra databasen ved første søk og når noe er endret (ett billig oppslag på siste
  endring). 5 000 unike setninger med 1 024 tall er 20 MB.
- **Modellen** ligger bak én funksjon (tekst inn, vektor ut), og navnet på modellen lagres med vektoren. Byttes
  modellen, regnes alt på nytt.

**pgvector.** Jeg mener vi skal vente. Gevinsten er en indeks som finner nærmeste vektor raskt blant mange, og vi
har noen hundre setninger. Medusas datamodell har ingen vektortype, så migrering og spørring måtte skrives for hånd,
og databasen i drift må ha utvidelsen. Lagring og sammenligning ligger bak én funksjon, og byttet er én migrering og
én spørring. Bytt når det er over rundt 50 000 setninger, når et søk tar over 50 ms, eller når Medusa kjører i flere
prosesser og minnet blir et problem. Tallene er anslag, ikke målt.

### Flettingen

1. Treff på navn (sort, serie, slekt, art).
2. Ordtreff: planter der alle ordene finnes i søketeksten.
3. Meningstreff over grensen, etter likhet.

En plante vises én gang, på den høyeste plassen. Filtrene som finnes i dag (farge, serie, levetid), gjelder for alle
tre. Gir ingen av dem noe, sier søket at det ikke fant noe. Meningssøket skal ikke fylle en tom liste med svake treff.

### I butikken

- Under hvert treff står setningen som traff, når treffet kom fra meningssøket eller fra søketeksten.
- Søket i plantebiblioteket (`/blomst`) får dette. Søket bonden bruker for å velge sorter, er et navnesøk og skal
  fortsatt være det.
- «Sorter som ligner» på sortssiden kan lages av de samme vektorene. Ikke prøvd.

### Tolken, senere

En språkmodell som leser søket og deler det i ønsker, før de to søkene kjøres. Den løser det prøvene viste at de
ikke klarer:

- flere ønsker sagt med andre ord enn våre («noe lyserødt som ikke trenger mye sol»)
- det kunden ikke vil ha («uten duft»), og at «med blomster» betyr ikke bladplanter
- tall («over 80 cm»)
- å si sikkert at vi ikke har noe

Den krever en nøkkel, søkene sendes til en tredjepart, og hvert søk tar lengre tid. Den skal bare gjøre søket om til
ønsker. Svarene skal fortsatt komme fra biblioteket, ikke fra modellens egen kunnskap. Faller den ut, virker søket som
uten den.

## Innhold

Det største hullet. Uten dette hjelper resten lite:

- **Lys, høyde, planteavstand, blomstring og herdighet** er tomme for den ene arten som ligger inne.
- **Omtale** er 39 tegn. **Dyrkeråd** finnes ikke.
- **Egenskaper folk spør om** bør kunne krysses av på arten eller sorten: tåler regn, tåler vind, tåler tørke,
  dufter, lettstelt. Hvilke som skal med, og hvem som fyller dem ut, må Marte bestemme.
- Admin har ingen side for å rette en art. Den må bygges først.

## Måling

- Et testsett i repoet: søket, og plantene som skal komme opp. Martes fire søk er starten. Målet er 30 til 50, med
  flere ønsker på én gang og noen tullesøk.
- Et skript som kjører settet mot ordsøket alene, meningssøket alene og begge flettet, og teller riktig plante
  øverst og blant de fem første.
- Kjøres før setningene, modellen eller grensen endres. Blir tallet dårligere, tas endringen ikke inn.
- Søk uten treff bør logges, uten å knytte dem til en kunde, så vi ser hva folk leter etter. Det må Marte si ja til.

## Hva det krever

| Hva | Krav |
|---|---|
| Kode | En funksjon for søketekst, to tabeller, en lytter, et oppfyllingsskript, meningssøket, flettingen i søkeruten, og setningen under treffet i butikken. Mindre enn slekt-endringen 2026-12-19 |
| Drift | Medusa som en prosess som står oppe, med rundt 2 GB minne i tillegg. Modellfilen (545 MB) må følge med eller lastes ned ved oppstart |
| Nøkkel | Ingen, før tolken |
| Database | Ingen utvidelse |
| Lisens | Lisensen til bge-m3 må leses før drift. Jeg har ikke kontrollert den |

## Rekkefølge når vi bygger

1. Norsk oppsett i dagens søk. Lite, og hjelper med en gang.
2. Testsettet og måleskriptet, med dagens søk som utgangspunkt.
3. Siden i admin for å rette en art, og egenskapene folk spør om.
4. Søketeksten, og den som søkbart felt i ordsøket. Mål.
5. Vektorene, meningssøket og flettingen. Mål.
6. Setningen under treffet, og «Sorter som ligner».
7. Tolken, hvis målingen viser at det trengs.

Innholdet (steg 3) kan fylles ut mens resten bygges.

## Usikkert

- Prøvene er små, og 10 av de 23 plantene var mine. Tallene kan bli andre med ekte innhold og ekte søk.
- Betalte modeller er ikke prøvd. De kan være bedre på norsk.
- Hvor grensen for «ingen treff» skal ligge.
- Hvordan beste setning oppfører seg når omtalene blir lange og mange.
- Om minnebruken på 2 GB kan ned. Den krympede modellen brukte like mye som den fulle i prøven.

## Det Marte må ta stilling til før vi bygger

1. Hvilke egenskaper folk skal kunne søke på (tåler regn, dufter, lettstelt), og hvem som fyller ut innholdet.
2. Grensene for «store blomster», «høy» og «lav».
3. Flere testsøk fra henne og Fjola.
4. Om søk uten treff kan logges.
5. Drift: enten en tjener med nok minne til modellen, eller Medusa Cloud, som har vektorsøk innebygd.
