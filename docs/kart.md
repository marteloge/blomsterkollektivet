# Kartet over bøndene

Forslag 2026-12-21, bygget samme dag (trinn 1 til 5 under «Rekkefølge»). Skissen er [`../design/blaatrykk/bonder.html`](../design/blaatrykk/bonder.html) (lokalt: `http://127.0.0.1:4174/blaatrykk/bonder.html`). Siden er `/bonde`, «Alle bøndene» i [sidekart.md](sidekart.md).

Koden: modulen `kart` (`apps/backend/src/modules/kart`), arbeidsflytene i `apps/backend/src/workflows/kart`, jobben `src/jobs/last-postnumre.ts`, abonnenten `src/subscribers/kart-bondepunkt.ts` og lesingen i `src/lib/kart.ts`. I butikken `app/(butikk)/bonde/page.tsx`, `modules/bk/bondekart` og `styles/bondekart.css`.

Marte 2026-12-21: en side med alle bøndene og nåler på et kart. Når vi går ut i Sverige og Danmark, er det fint å se alle. Bøndene legger inn en profil for å komme med, og filtre som selvplukk, kurs og plantesalg viser hvem som tilbyr hva.

![Skissen på PC: filteret øverst, listen til venstre og kartet til høyre](bilder/skisse-bonder.png)

## Hva siden gjør

- **Listen og kartet viser de samme bøndene.** Listen står til venstre, kartet til høyre og står fast mens man ruller. Filteret står fast over begge.
- **Kortet i listen:** bildet, navnet, hvem og tittelen hennes, stedet, tilbudene og et åpent dropp med frist. Hele kortet er en lenke til siden hennes.
- **Nålene samles i klynger** med et tall når de står tett. Et trykk på en klynge zoomer inn. Et trykk på en nål viser et kort med bilde, navn, tittel, sted, tilbud og «Se siden».
- **Musen over et kort i listen** viser nålen hennes med en ring, også når den ligger i en klynge. Musen over en nål markerer kortet i listen.
- **Tomt:** står det ingen igjen, viser siden hva som kan tas bort, og hvor mange bønder det gir («Ta bort Kurs, 3 bønder»).
- **Mobil:** listen først, og en knapp nederst som bytter til kartet. Filteret ligger i et ark som kommer nedenfra, som i forespørselen.
- **Adressen følger filteret:** `/bonde?tilbud=selvplukk,kurs&land=SE&apent=1&post=4014`, skrevet med `history.replaceState`, så et utvalg kan deles og tilbakeknappen ikke fylles opp. Posisjonen fra nettleseren kommer aldri i adressen.
- **Hvem som står der:** alle godkjente bønder med en side, også de på Gratis som ikke selger noe. De søker på `/konto/bli-bonde`, og Marte godkjenner. En bonde uten postnummer står i listen, men ikke på kartet, og admin ber henne fylle det ut.

![Filtrert på selvplukk og kurs, nærmest 4014, med kortet for Blomster i Byen åpent](bilder/skisse-bonder-filter.png)

![Mobil: listen, kartet med kortet, og filterarket](bilder/skisse-bonder-mobil.png)

## Filteret

| Filter | Valg | Hvordan |
|---|---|---|
| Tilbyr | De åtte faste tilbudene: Pluggplanter, Buketter, Kurs, Selvplukk, Marked, Åpen hage, Bryllup og fest, Gårdsbutikk | Flere valgt betyr at bonden har **alle** (OG) |
| Land | Alle, Norge, Sverige, Danmark | Ett av dem |
| Har åpent dropp nå | Av eller på | Bare bønder med et dropp som er åpent for bestilling |
| Nær meg | «Bruk posisjonen min» eller et postnummer | Sorterer etter avstand i luftlinje, og viser avstanden på kortet. Kartet viser deg og de fire nærmeste |

**Hvorfor OG og ikke ELLER.** Tilbudene er ting en gård har, som fasilitetene på et overnattingssted. Den som velger selvplukk og kurs, leter etter ett sted med begge. Med ELLER blir listen lengre for hvert valg, og det er det motsatte av det folk venter av et filter. Ulempen med OG er at det fort blir tomt. Derfor viser hver brikke hvor mange bønder man får om man legger den til, en brikke som gir null kan ikke velges, og den tomme listen foreslår hva som kan tas bort.

**Rekkefølgen** uten «Nær meg»: bønder med åpent dropp først, så etter navn. Med «Nær meg»: nærmest først.

**Postnummeret** som kunden skriver: fem siffer er svensk, fire er norsk, eller dansk når Danmark er valgt eller det står `DK-` foran. Når butikken har `.se` og `.dk`, følger landet domenet i stedet.

**Posisjonen fra nettleseren** brukes bare i nettleseren. Bøndenes punkter er offentlige uansett, så sorteringen skjer der, og posisjonen sendes ikke til oss.

## Personvern: området, ikke adressen

Mange av bøndene bor der de dyrker. Derfor:

- **Nålen står i postnummerområdet,** ikke på adressen. Kortet viser stedet hun har skrevet («Storhaug, Stavanger») og «Nålen står midt i postnummerområdet, ikke på adressen».
- **Bare når hun har valgt «Hele adressen»** under Besøk på siden sin (`besok.adresse = "hele"`), står nålen på adressen og adressen i kortet. Valget finnes alt i admin: «Bare området» er standard, «Hele adressen» passer for en bod eller butikk ved veien.
- **Små postnumre på landet** kan ha så få adresser at midten av området peker ut et hus. Har postnummeret færre enn 50 adresser i Kartverkets adresseregister, settes nålen midt i kommunen i stedet.
- **Postnummeret sendes ikke til nettleseren,** bare punktet. I dag sender `GET /store/bonder/:handle` heller ikke postnummeret (`apps/backend/src/lib/bonde.ts`).
- **Admin viser henne nålen** slik kundene ser den, på et lite kart under valget «Bare området» eller «Hele adressen» i Besøk på `/admin/siden`.

## Dataene

| Hva | Hvor |
|---|---|
| Postnummer og land | `bonde.postnummer`, `bonde.land` (`NO`, `SE`, `DK`). Postnummeret er valgfritt i profilen. Uten postnummer står hun i listen, men ikke på kartet |
| Tilbudene | `bonde.tilbudstyper`, avledet av `bondeside.tilbud` når hun lagrer |
| Hele adressen eller bare området | `bondeside.besok.adresse` (`omrade` eller `hele`) |
| Postnumrene | Tabellen `postnummerpunkt` i modulen `kart`: `land`, `postnummer` (bare sifrene, «11122»), `poststed`, `kommune` (kommunenummeret, bare Norge), `lat`, `lon`, `kilde` (`kartverket` eller `geonames`), `oppdatert` (når kilden sist endret punktet) og `adresser` (antallet adresser i Kartverkets register, hentet første gang en bonde har postnummeret). Unik på land og postnummer |
| Punktet | Tabellen `bondepunkt` i modulen `kart`, én rad per bonde: `bonde_id`, `lat`, `lon`, `presisjon` (`omrade`, `kommune` eller `adresse`), `kilde` (`kartverket`, `kartverket-kommune`, `kartverket-adresse`, `geonames`, eller `bonde` når hun har dratt nålen), `grunnlag` (land, postnummer, visningen og adressen punktet er regnet ut fra) og `oppdatert` |
| Åpent dropp | Regnes ut når listen lages: det åpne droppet (`apent`, fristen ikke passert) med den nærmeste fristen |

**Når punktet regnes ut:** arbeidsflyten `beregn-bondepunkt`, startet av abonnenten på `bonde.profil_lagret` (sendes fra `oppdater-bonde`), `bondeside.del_lagret` med delen `besok` (sendes fra `lagre-sidedel`), `bonde.soknad_sendt` og `bonde.behandlet`. Er grunnlaget det samme som sist, skjer ingenting. Med «Bare området» står nålen i postnummerområdet, eller midt i kommunen (Kartverkets kommuneinfo) når postnummeret har færre enn 50 adresser. Med «Hele adressen» slås adressen opp i Kartverkets adresse-API i Norge. Finnes den ikke, og i Sverige og Danmark, starter nålen i postnummerområdet til hun drar den. En nål hun har dratt, står til postnummeret, adressen eller visningen endres. Hun kan dra den høyst 50 km fra postnummerområdet.

**Rutene:**

| Rute | Hva |
|---|---|
| `GET /store/bonder` | Alle godkjente bønder, sortert på merket: `handle`, `merke`, `navn`, `tittel` og `sted` (fra toppen av siden, ellers profilen), `land`, `omtale`, `bilde`, `bilde_fokus`, `bilde_zoom`, `adresse` (gateadressen, bare med «Hele adressen»), `punkt` (`lat`, `lon`, `presisjon`, eller null), `tilbudstyper` og `dropp` (`handle`, `navn`, `frist`, eller null). Postnummeret er aldri med. Brukes også av «Om oss» |
| `GET /store/postnummer/:land/:postnummer` | Punktet til «Nær meg»: `land`, `postnummer`, `poststed`, `lat`, `lon`. 404 når det ikke finnes |
| `GET /store/bonde/punkt` | For bonden: nålen slik kundene ser den (`punkt` med `dratt`), hvor den står med «Bare området» (`omrade`), visningen som er lagret og om hun har postnummer. Regner ut punktet på nytt hvis grunnlaget er endret |
| `POST /store/bonde/punkt` `{ lat, lon }` | Bonden drar nålen. Bare med «Hele adressen» lagret |

Listen hentes ferskt ved hver visning, som resten av butikken (`apps/storefront/src/lib/bk/api.ts`), og lages på serveren med filteret fra adressen. Filteret virker i nettleseren på hele listen. Det holder til noen hundre bønder (noen hundre byte per bonde). Blir de flere tusen, flyttes filteret til serveren, og kartet henter bare det som er innenfor utsnittet.

**«Nær meg» med postnummer:** nettleseren slår opp postnummeret gjennom `GET /store/postnummer/:land/:postnummer` når det har riktig form. «Fant ikke postnummeret» vises bare når oppslaget er gjort og ikke ga noe, eller når det som er skrevet, ikke kan bli et postnummer. Svarer ikke Medusa, står feltet uten melding og prøves igjen når kunden skriver.

## Fra postnummer til punkt

| Kilde | Land | Lisens og tilgang | Hvor godt | Prøvd 2026-12-21 |
|---|---|---|---|---|
| [GeoNames postnumre](https://download.geonames.org/export/zip/) | NO, SE, DK og 120 andre | CC BY 4.0, lenke til geonames.org. Fri nedlasting | **Norge: grovt.** 3 217 av 5 132 norske postnumre har presisjon 4, punktet til stedsnavnet. 4010, 4014 og 4015 får alle Stavanger sentrum (58,9701, 5,7333), så Storhaug og Hillevåg blir samme nål. **Sverige:** 16 115 av 18 887 har presisjon 4, punktet til stedet. **Danmark:** 1 034 av 1 159 har presisjon 6, snittet av adressene | Lastet ned `NO.zip`, `SE.zip`, `DK.zip` og telt presisjonen |
| [Kartverket, Postnummerområder](https://kartkatalog.geonorge.no/metadata/postnummeromraader/462a5297-33ef-438a-82a5-07fff5799be3) | NO | CC BY 4.0, åpne data uten konto. GeoJSON og mer, oppdatert månedlig. Posten setter grensene, de ligger i Matrikkelen | De offisielle områdene som flater, så punktet havner midt i riktig område. Gir også arealet, så små områder kan oppdages | Metadata lest. [Adresse-API-et](https://ws.geonorge.no/adresser/v1/) svarte for 4014: 1 492 adresser, snittet 58,967, 5,754, som er Storhaug |
| [Bring, postnummertabellen](https://www.bring.no/tjenester/adressetjenester/postnummer/postnummertabeller-veiledning) | NO | Den åpne tabellen har postnummer, poststed, kommune og kategori, uten koordinater. «Postnummer med koordinater» (et punkt i veinettet) lastes ned fra Mybring med innlogging, uten oppgitt lisens for å publisere | Godt, men bak innlogging, og vi vet ikke om vi får vise punktene | Veiledningen lest |

**Valg: Kartverket for Norge, GeoNames for Sverige og Danmark.**

- **Norge, Kartverket:** åpen lisens som tillater å vise punktene, ingen konto, og flatene gir et punkt i riktig område i stedet for midt i byen. GeoNames legger alle postnumrene i en by i samme punkt, og da blir «Nær meg» og klyngene feil der de fleste bøndene er. Bring krever Mybring og har uklare vilkår for publisering. Punktet ligger alltid på flaten, ikke i en fjord: tyngdepunktet når det ligger inne på flaten, ellers midten av den lengste strekningen inne på flaten langs breddegraden gjennom tyngdepunktet (som PostGIS `ST_PointOnSurface`). Har et postnummer flere flater (øyer), brukes den største. Antallet adresser per postnummer, som trengs for regelen om små postnumre, kommer fra adresse-API-et. Postnumrene endres 1. oktober hvert år og litt hver måned, så tabellen lastes på nytt hver måned: jobben `last-postnumre` natt til den andre, og første gang når databasen settes opp (`src/migration-scripts/last-postnumre.ts`). Filen er `Basisdata_0000_Norge_4258_Postnummeromrader_GeoJSON.zip` fra nedlasting.geonorge.no. Feiler et land, står det som var der.
- **Sverige og Danmark, GeoNames:** den eneste åpne kilden vi har funnet for begge. Danmark er godt nok. I Sverige blir punktet stedet, så bønder i samme by står i samme punkt. For en nål som viser området, er det godt nok i starten. Svenske kilder med flater (PostNord, Lantmäteriet) er ikke undersøkt.
- **Kreditten** står i kartet: «Postnummer: Kartverket, GeoNames». CC BY 4.0 krever navnet på kilden og en lenke.

## Kartbiblioteket og flisene

**[MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/)**, BSD-3-Clause. Vektorkart, klynger innebygd i GeoJSON-kilden (`cluster: true`), og det er biblioteket OpenFreeMap er laget for. Leaflet er mindre, men trenger rasterfliser og et tillegg for klynger, og OpenStreetMaps egne fliser er ikke til bruk i en butikk ([bruksvilkårene](https://operations.osmfoundation.org/policies/tiles/)).

- **I butikken:** pakken `maplibre-gl` fra npm (versjon 6.23 nå). Versjon 6 er bare ES-moduler med en egen worker-fil, og trenger byggeverktøyet til å legge den ut. Kartet lastes med `import()` først når det skal vises, så listen er rask og står i HTML-en uten kartet.
- **I skissen:** versjon 5.24.2 fra jsDelivr, som er én fil med workeren inni og virker uten byggeverktøy. 277 kB komprimert.

**[OpenFreeMap](https://openfreemap.org/)** for flisene, med stilen Positron og en varmere bunn som passer butikken. Stedsnavnene vises på norsk der OpenStreetMap har dem.

| | OpenFreeMap |
|---|---|
| Pris og grenser | Gratis, uten grense på kartvisninger eller forespørsler. Ingen registrering, ingen nøkkel, ingen informasjonskapsler. Bruk i en butikk er tillatt |
| Kreditten | Påkrevd: OpenFreeMap, © OpenMapTiles, data fra OpenStreetMap. MapLibre viser den selv fra stilen. På PC står den nede til høyre, på mobil øverst (så byttknappen og kortet ikke dekker den), og den legger seg i en (i) når man drar i kartet |
| Vilkårene ([ToS](https://openfreemap.org/tos/), oppdatert 19. desember 2026) | «As is», uten garantier og uten SLA. Tjenesten kan stoppes når som helst uten varsel, men endringer meldes på bloggen når det går. Den som legger kartet inn, må være over 18 år. Ikke lov å hente data automatisk, utenom nedlasting til bruk uten nett (høyst 3 000 fliser og 50 MB per nedlasting), som vi ikke trenger. Ungarsk lov |
| Personvern | Flisene kommer fra `tiles.openfreemap.org` gjennom Cloudflare, så kundens IP-adresse går dit ([personvern](https://openfreemap.org/privacy/)). Det må stå i personvernerklæringen vår |
| Hvis den stopper | Stilen er én adresse. Vi kan bytte til OpenFreeMaps egne nedlastinger av hele kartet på vår egen server eller lagring, til OpenFreeMap Custom (eget underdomene med SLA, etter avtale), eller til en betalt leverandør med samme stil. Listen virker uten kartet, og skissen sier fra om kartet ikke kunne lastes |

## Søkemotorer

- **`/bonde` skal indekseres.** Tittel «Blomsterbønder», beskrivelse, canonical til `https://blomsterkollektivet.no/bonde`, som i [sidekart.md](sidekart.md).
- **Listen står i HTML-en fra serveren,** med en vanlig lenke til hver bondes side. Kartet kommer i tillegg. Det er listen som gjør at søkemotorene finner alle bøndene.
- **Filtrerte adresser får `noindex, follow`** og canonical til `/bonde`. De kan deles, men blir ikke egne treff. `sitemap.xml` har bare `/bonde`.
- **Strukturerte data:** `CollectionPage` med en `ItemList` av alle bøndene, alfabetisk, hver med `name` og `url` til siden hennes. Det samme uansett filter. Bondens side har sin egen `LocalBusiness`.
- **Ikke egne sider per tilbud under `/bonde`.** `/bonde/selvplukk` ville kollidert med en bonde som heter «Selvplukk», fordi bøndenes sider ligger der. Trengs det senere, får de egne ord i roten, som `/selvplukk`.
- **Sverige og Danmark:** når `.se` og `.dk` finnes, får hver sin `/bonde` med `hreflang` mellom dem.

## Gjenbruk i forespørselen

Trinn 2 i forespørselen, «Velg bønder» ([`foresporsel.html`](../design/blaatrykk/foresporsel.html)), er den samme listen med avkrysning og «passer»-lapper, og varianten «Bare se bøndene» (`?bonder`) var tenkt som `/bonde`. Nå er `/bonde` denne siden. Det de deler:

- **Samme liste fra butikken** (`GET /store/bonder`) og samme bondekort. Forespørselen legger til det den trenger (hva hun tar av anledninger, farger, blomster, levering og svartid) og «Send til».
- **Samme filterark på mobil og samme adresse i filteret.** Forespørselen kan også vise kartet, så kunden ser hvem som er nær.
- **Samme postnummertabell** til avstanden. Forespørselen bruker i dag et lite oppslag på stedsnavn.
- **Lenken «Bønder» i toppen** skal gå til `/bonde`, ikke til forespørselen. I skissene peker `foresporsel.html` fortsatt til `?bonder`.

## Rekkefølge

1. Bygget: tabellen `postnummerpunkt` med Kartverket for Norge og GeoNames for Sverige og Danmark, og en jobb som laster den på nytt hver måned.
2. Bygget: punktet på bonden (`bondepunkt`), regnet ut når profilen eller Besøk lagres. Postnummeret må fylles ut for å komme på kartet.
3. Bygget: `GET /store/bonder` og `/bonde` med listen og filteret, laget på serveren.
4. Bygget: kartet med MapLibre og OpenFreeMap, lastet etter listen.
5. Bygget: nålen i admin under Besøk ved valget «Bare området» eller «Hele adressen», med muligheten til å dra den.
6. Forespørselen bruker samme liste og kort.

## Kilder

- [OpenFreeMap](https://openfreemap.org/), [vilkår](https://openfreemap.org/tos/), [personvern](https://openfreemap.org/privacy/), [kom i gang](https://openfreemap.org/quick_start/)
- [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/), lisens BSD-3-Clause ([npm](https://www.npmjs.com/package/maplibre-gl))
- [GeoNames postnumre](https://download.geonames.org/export/zip/), [readme med lisens og presisjon](https://download.geonames.org/export/zip/readme.txt)
- [Kartverket, Postnummerområder](https://kartkatalog.geonorge.no/metadata/postnummeromraader/462a5297-33ef-438a-82a5-07fff5799be3), [Kartverkets adresse-API](https://ws.geonorge.no/adresser/v1/)
- [Bring, postnummertabeller](https://www.bring.no/tjenester/adressetjenester/postnummer/postnummertabeller-veiledning)
- [OpenStreetMap, bruk av flisene](https://operations.osmfoundation.org/policies/tiles/)
- [Creative Commons BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Snittblomsfolk, Blomsterkarta](https://snittblomsfolk.com/): et svensk kart over snittblomster nær deg, nevnt i [norden.md](norden.md)
