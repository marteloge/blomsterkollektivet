# Medusa: det som er bygget, og skissen videre

Status 2026-12-19: grunnmuren, plantebiblioteket, bonde, dropp, brett, innlogging, bonderollen og bondens dropp-sider er bygget og kjører lokalt. En bonde kan søke om et dropp, sette det opp og få det lagt ut uten at noen kjører et skript. Kassen og Vipps er ikke bygget, så ingenting kan kjøpes. Punkter merket *verifiser* er ikke testet.

Tillegg 2026-12-21: kassen, ordren, kvitteringen og bestillingene er bygget, med Medusas testbetaling som eneste betaling. Se «Kassen og bestillingene» under og [kasse.md](kasse.md). Samme natt ble også bondens side, «Siden din», nivåene, følge og varsler, vurderinger, påmelding, forespørsler, widgets, kartet og API og MCP bygget. Det står fase for fase i [teknisk-plan.md](teknisk-plan.md). Bondens innloggede del heter nå «admin» og ligger på `/admin` (før `/bonde/...`). Martes eget panel kalles «Medusa-admin».

## Teknologi (landet 2026-12-18)

| Del | Valg |
|---|---|
| Butikkmotor | Medusa 2.25, TypeScript, PostgreSQL 16 |
| Butikkfront | Next.js-starteren til Medusa i `apps/storefront`, som skal få designet fra `design/blaatrykk/` |
| Repo | Monorepo med pnpm og Turborepo: `apps/backend` og `apps/storefront` |
| Lokalt | Node 22.24 (`.nvmrc`), Postgres i Docker på port 54330 (`docker-compose.yml`) |
| Søk | Medusas søkemodul med Postgres. Ingen egen søketjeneste |
| Betaling | Kort med Stripe Connect, bygget 2026-12-23: betalingen lages på bondens konto ([betaling-i-kassen.md](betaling-i-kassen.md)). Virker i testmodus. Medusas testbetaling finnes for lokal prøving, og virker bare med `BETALING_MANUELL=1` |
| Innlogging | E-post med passord og lenke på e-post er bygget. Google er bygget og slås på med nøkler. Passkey og Vipps må skrives selv |
| Drift | Ikke valgt |

Slik kjører du det: se `README.md` i roten.

## Bygget

### Grunnmuren

Medusa og butikkfronten er satt opp med `create-medusa-app` og flyttet inn i repoet. Backend svarer på http://localhost:9000, Medusa-admin på `/app`, butikkfronten på http://localhost:8000.

Butikken er satt opp for Norge: én region med norske kroner, og prisene legges inn med merverdiavgift. Det gjør `src/migration-scripts/sett-opp-norge.ts`, som kjøres av `medusa db:migrate`. Det samme skriptet tar bort eksempeldataene startmalen la inn (klesplagg, region Europa, lager i København).

**Merverdiavgift er ikke avklart.** Satsen er satt til 25 % for hele butikken. Er en bonde ikke registrert for merverdiavgift, må satsen kunne settes per bonde. Det er ikke løst.

### Plantebiblioteket

Egen modul, `apps/backend/src/modules/plantebibliotek`. Biblioteket er felles og eies av ingen bonde. Det er oppslagsverket, ikke varene: pris, lager og eier ligger på produktet en bonde lager når hun legger en sort i sitt dropp, og produktet peker på sorten her.

```mermaid
erDiagram
  PLANTESLEKT ||--o{ PLANTEART : "har"
  PLANTEART ||--o{ PLANTESERIE : "har"
  PLANTEART ||--o{ PLANTESORT : "har"
  PLANTESERIE ||--o{ PLANTESORT : "samler"
  PLANTEART ||--o{ PLANTEBILDE : "har"
  PLANTESORT ||--o{ PLANTEBILDE : "har"
```

| Modell | Hva | Viktige felt |
|---|---|---|
| `planteslekt` | Slekten, nivået folk søker på: skabiosa, zinnia, georgine. Har sin egen side med alle sortene | Adresse (ordet i `/blomst/<slekt>`), navn, latinsk navn, andre navn, omtale |
| `planteart` | Arten, for eksempel *Scabiosa atropurpurea*. Det som er likt for alle sortene, skrives én gang her | Nøkkel (latinsk navn), latinsk og norsk navn, andre navn, slekt, familie, levetid, bruk, lys, høyde, planteavstand, blomstring, herdighet, kulde (hardfør, halvhardfør, varmekjær), vaseliv i dager (fra og til), omtale, dyrkeråd |
| `planteserie` | En gruppe sorter fra samme foredler: Scoop, Focal Scoop | Navn, omtale, foredler |
| `plantesort` | Det kunden velger: 'Banana Scoop' | Adresse, navn og fullt navn, andre navn, farge med ord, nyanser, fargegrupper, blomsterstørrelse, egenskaper, omtale |
| `plantebilde` | Bilde av en sort eller en art | Rolle, kreditering, kilde, rettighet, merket for KI, frilagt, rekkefølge |

Regler som er bygget inn:

- **Alt er kuratert.** Art, sort og bilde har status foreslått, godkjent eller avvist. Bare det som er godkjent, vises og kan søkes i.
- **En godkjent sort må ha et portrett**, det frilagte blomsterhodet. Det er bildet som vises på pluggbrettet når man handler.
- **Hvert bilde må ha rettighet og KI-merking.** Rettigheten er eget, tillatelse eller uavklart. Tillatelse krever kilde, og alt som er klarert, krever et navn å kreditere.
- **Bildene er felles** (Marte 2026-12-18): den som legger inn et bilde, bidrar til biblioteket, og andre bønder kan velge det til sitt dropp. Det gjelder bare visning på Blomsterkollektivet. Hvem som la det inn, kobles til bonden når den modellen finnes.
- **Adressene er `/blomst/<slekt>` og `/blomst/<slekt>/<sort>`** (Marte 2026-12-19, se «Slekt, adresser og søkemotorer»). Sortens adresse er entydig i hele slekten. Søknader og utkast peker fortsatt på en sort med artens nøkkel og sortens adresse.
- **Arten legges inn i ett løp** med serier, sorter og bilder. Feiler noe, tas alt bort igjen.
- **Nyansene styrer fargegruppene** (Marte 2026-12-30: «flere nyanser av en farge», og flere enn fire). `nyanser` er en liste med nøkler fra en fast palett på 32 (`NYANSER` i `models/felles.ts`: aprikos, fersken, lavendel, lyserosa og så videre). Hver nyanse hører til én av de ti fargegruppene, og hver fargegruppe er selv en nyanse med samme navn. Listen er i rekkefølge, uten tak, og den første er hovedfargen. `fargegrupper` står fortsatt som eget felt, så filteret, søket og alt annet som leser det, virker som før, men det skrives aldri for seg: når nyansene lagres, blir fargegruppene gruppene til nyansene, hver én gang, i nyansenes rekkefølge (`fargegrupperAv`). Det skjer i én funksjon, `medFarger` i `src/workflows/plantebibliotek/skjema.ts`, som alle skjemaene bruker: bondens forslag og retting, Martes godkjenning og retting av en sort, og sorter som legges inn med skript. Sender noen bare `fargegrupper` (et eldre skjema eller importdata), blir de nyansene. Står begge i samme kropp, gjelder nyansene. En sort som vises i butikken, må ha minst én. Alle svarene som har `fargegrupper` for en sort (oversikten, søket, slekten, sorten og de andre i slekten, forsiden, droppene, bondens forslag og listene i admin), har også `nyanser`: de lagrede, eller fargegruppene for en sort som ikke har fått nyanser (`nyanserFor` i `src/lib/nyanser.ts`). Søkeindeksen har fargeteksten og fargegruppene, ikke nyansene. I admin velges nyansene gruppe for gruppe med en fargeprikk, og en kan tas bort eller gjøres til hovedfarge. Fargene til prikkene og navnene er kopiert fra butikken (`src/admin/routes/plantebibliotek/nyanser.tsx`), så endres paletten, må den følge med der, i `models/felles.ts` og i butikken (`apps/storefront/src/modules/bk/bibliotek/tekster.ts`).
- **Nyansene ble fylt ut fra fargeteksten** for sortene som fantes (`src/scripts/fyll-nyanser.ts`). `medusa db:migrate` kjører det én gang gjennom `src/migration-scripts/fyll-nyanser.ts`, også på tjeneren når Medusa starter, og det kan kjøres for hånd med `medusa exec`. Bare sorter uten nyanser endres, så skriptet kan kjøres flere ganger. En sort der regelen ikke holder fargegruppene som de var, står urørt og nevnes i loggen. Tabellen skrives bare i en arbeidskopi, ikke på tjeneren. Fargegruppene står som de er: for hver fargegruppe, i rekkefølge, tas nyansene i gruppen som teksten nevner, i tekstens rekkefølge, ellers gruppens egen nyanse. Ordene står øverst i skriptet, og regelen for sammensatte ord står i `src/lib/nyanser-fra-farge.ts`. Sortene som fikk en annen nyanse enn gruppenes egne, står i en tabell til Marte: `docs/kilder/nyanser-forslag-2026-12-30.md`.
- **Kulde og vaseliv fylles inn av Marte** i admin (fanen «Arter»). Bonden kan ikke sette dem, og ingen skript legger dem inn. Tomt betyr ikke satt, og da viser ikke butikken filtrene «Tåler kulde» og «Vaseliv» for sorten.
- **`frilagt` sier om bildet er skåret fri fra bakgrunnen** (2026-12-28): sant når bildet har alfakanal og minst en femdel av kanten er gjennomsiktig, ellers usant. Tomt når bildet ikke kunne leses. Det regnes ut med `sharp` når bildet lagres (bondens forslag og rettinger, `legg-inn-scoop.ts`) og prøves på nytt når Marte godkjenner (`src/lib/plantebibliotek-frilagt.ts`). Bildet hentes på samme måte som for kortfargen (`bildeadresse` og `hentBilde` i `src/lib/bilder.ts`): bare bilder i fillageret og i butikken, med adressen tolket før den sjekkes (så `../` og `%2e%2e` ikke leder ut av fillageret), uten omdirigeringer, med tidsgrense og høyst 8 MB, og høyst 50 millioner piksler når det pakkes ut. Hver adresse leses én gang, og et forslag kan ikke ha samme bilde to ganger. Bildene som fantes fra før, ble fylt inn med `src/scripts/fyll-frilagt.ts`, som bare leser bilder uten svar og kan kjøres flere ganger. Butikken må kjøre, for bildene som kom med biblioteket, ligger der.

API for butikken (krever butikkens publiserbare nøkkel):

| Kall | Svar |
|---|---|
| `GET /store/plantebibliotek/sorter` | Søk og filter: `q`, `farge`, `levetid`, `bruk`, `serie`, `art`, `limit`, `offset`. Gir sortene, antall treff og hva man kan snevre inn på |
| `GET /store/plantebibliotek/slekter` | Slektene som har noe å vise, med antall sorter og adressene til sortene. Sidekartet lages av dette |
| `GET /store/plantebibliotek/oversikt` | Alle sortene som vises, i ett svar, til oversikten `/blomst`. Butikken filtrerer i nettleseren. Hver sort har art (med kulde og vaseliv) og slekt, serie, første stilkbilde (med `frilagt`) og portrett, `selges_i` (bare dropp som kan bestilles nå, nærmeste frist først) og `dyrkes_av` |
| `GET /store/plantebibliotek/slekter/:slekt` | Slekten med artene, seriene, sortene, bildene og droppene som selger noe fra den |
| `GET /store/plantebibliotek/slekter/:slekt/:sort` | Sorten med art, slekt, serie, bilder, hvem som selger den, hvem som dyrker den (`dyrkes_av`), og andre sorter i slekten |
| `GET /store/plantebibliotek/arter/:art/:sort` | Den samme sorten, funnet med nøkkelen søknader og utkast bruker |
| `GET /store/plantebibliotek/dyrkere` | Høyst 40 sorter, de med portrett først, hver med bøndene som dyrker den: sorten står under «Det som vokser her» på bondens side, eller selges i et dropp som er planlagt, kommer eller er åpent. Forsiden bruker den («Hvem dyrker favoritten din?») |

Søket treffer på sortsnavn, serie, slektens navn, latinsk og norsk artsnavn, andre navn, farge og egenskaper. Det siste ordet treffer også som begynnelsen på et ord, så «ban» finner Banana mens man skriver. Skrivefeil tåles når ingenting annet treffer: «bananna» finner Banana. (Medusas Postgres-søk kan begge deler. Det var ikke slått på før 2026-12-19, og det som sto her om betalt søk, var feil.) Feilstavinger er ikke på hele tiden, for da traff «rosa» alle skabiosaene: ordet ligner på slutten av «sørgeskabiosa».

Lagt inn: *Scabiosa atropurpurea* med fire serier og de tretten Scoop-sortene i bestillingen, hver med hode og stilkbilde (`src/scripts/legg-inn-scoop.ts`). Mascarpone har bare hodet. Høyde, lys og dyrkeråd er ikke lagt inn, for de er ikke kontrollert. Alle bildene står som uavklart. Stilkbildene er Danzigers og krediteres. Hodene er de Marte la inn 2026-12-28, og de krediteres ikke synlig. Et bibliotek fra før den datoen følger etter med `src/scripts/oppdater-scoop-hoder.ts`, som også tar ut Raspberry Ripple.

Oppslaget for en sort sier også hvem som selger den: `selges_i` er droppene sorten er med i, som er annonsert eller åpne, med hovedbonden og medbøndene (navn og portrett: `bilde`, `bilde_fokus`, `bilde_zoom`). Oversikten tar bare med dropp som kan bestilles nå.

`dyrkes_av` (oversikten og sortsoppslaget) er bøndene som dyrker sorten, men ikke selger den i et dropp som kan bestilles nå. En bonde dyrker en sort når den står under «Det som vokser her» på siden hennes, eller når hun har den i et dropp, også et som kommer eller er sendt. Medbønder teller for sortene de har plugger av (`src/lib/dyrkere.ts`, samme regel som forsiden, men forsiden teller bare dropp som er planlagt, kommer eller er åpne).

Oversikten leser alt med et fast antall kall, uansett hvor mange sorter det er: sortene, lenkene til droppvarene, varene, droppene, medbøndene, bøndene med droppene sine og sidene deres. Taket er at hele biblioteket går i ett svar, og at alle bøndenes dropp leses for «Dyrkes av». Blir det mange hundre sorter eller mange års dropp, bør filtreringen og utvalget flyttes til databasen.

Rettes i admin (siden Plantebibliotek, fanene «Arter» og «Slekter», 2026-12-21): slekter, godkjente arter (også kulde og vaseliv), serier og godkjente sorter. Nøkler og adresser står fast, og en arts latinske navn må fortsatt begynne med slekten. Bildene rettes ikke der.

**Oversettelser.** Navn og omtale på slekten, navn, omtale og dyrkeråd på arten, omtalen på serien, og fargen og omtalen på sorten rettes på svensk, dansk og engelsk ved siden av den norske teksten, ett språk om gangen. Står et felt tomt, viser butikken den norske, bortsett fra fargen på sorten: der vises fargegruppen (`src/lib/navnevisning.ts`). Medusa leverer bare oversettelser av felt som står i oversettelsesinnstillingene (`translation_settings`), og bare når innstillingen for modellen er slått på (`is_active`). Når Medusa starter, lager den innstillinger for modeller som ikke har noen, men et felt som merkes `.translatable()` senere, legges ikke til av seg selv. Fargen på sorten legges til med `src/scripts/oversettbar-farge.ts` (se `docs/drift.md`). Medusas egen side for oversettelser (Innstillinger > Oversettelser) virker også for våre modeller, men den åpner på norsk, og en «oversettelse» til norsk ville erstattet grunnteksten i butikken uten at det synes i biblioteket. Derfor er rettingen bygget i plantebiblioteket, og Medusa avviser nå oversettelser til `nb-NO` (`api/middlewares.ts`).

### Slekt, adresser og søkemotorer

Bygget 2026-12-19. Marte ville ha adresser som er lagt opp etter hva folk søker på, og at `/zinnia` viser alle zinniaene. Det latinske artsnavnet fra runde 3 er ikke det folk søker på, og sprer en slekt på flere adresser.

| Side | Adresse | Innhold |
|---|---|---|
| Biblioteket | `/blomst` | Lenker til slektene, søk og filtre |
| Slekt | `/blomst/scabiosa` | Hver art med navn, omtale, fakta og dyrkeråd, alle sortene under seriene sine, og droppene som selger noe fra slekten |
| Sort | `/blomst/scabiosa/banana-scoop` | Brødsmuler, bilder, fakta, hvem som selger den, og andre sorter i slekten |

- **Marte velger ordet i adressen** for hver slekt, med et forslag fra systemet. En ny slekt får det latinske navnet som forslag. Hun retter det når hun godkjenner den første arten, eller senere på fanen «Slekter» i admin. Scabiosa har adressen `scabiosa` nå. Forslaget mitt er `skabiosa`, og det er ikke lagt inn.
- **Adressen kan rettes også etter at slekten er synlig.** Medusa-admin sier fra først: adressen til slekten og alle sortene under endres, og gamle lenker og trykte QR-koder slutter å virke. Det finnes ingen videresending fra gamle adresser.
- **De gamle adressene** (`/blomst/scabiosa-atropurpurea/banana-scoop`) gir 404. Ingenting var trykket eller delt (Marte 2026-12-19).
- **Hver side har** egen tittel og beskrivelse laget av dataene, canonical, delingsbilde, og strukturerte data: brødsmuler, plantefakta (schema.org `Taxon`: sort → art → slekt) og spørsmål og svar. Forsiden har `WebSite` og `Organization`.
- **Spørsmål og svar** står synlig på slekts- og sortssidene, for søk og KI-tjenester som leter etter et direkte svar. Hvert svar er en omskriving av et felt som er lagt inn. Mangler feltet, står ikke spørsmålet der. Ingenting er diktet opp.
- **Filtrerte søk** (`/blomst?farge=rosa`) er merket `noindex`, med `/blomst` som canonical. Konto- og bondesidene er `noindex` og stengt i `robots.txt`.
- **`sitemap.xml`, `robots.txt` og `llms.txt`** er skrevet for butikken: forsiden, biblioteket, hver slekt, hver sort og hvert synlige dropp. Startmalens sider (`/no/…`) er stengt i `robots.txt`.

#### Slekt og art

Marte spurte 2026-12-20 om `/skabiosa` er nøyaktig nok. Scabiosa atropurpurea er ettårig og Scabiosa caucasica flerårig, og det finnes flere. Skal artene skilles, eller stå under ett?

Slik det er bygget, står de under ett, men ikke blandet:

- **Slekten er adressen og inngangen**, fordi «skabiosa» er ordet folk søker på.
- **Hver art er sitt eget avsnitt på slektssiden**, med egen overskrift, eget latinsk navn og egne fakta: levetid, bruk, lys, høyde, blomstring og dyrkeråd. Sortene står under arten sin, aldri i en felles liste.
- **Med flere arter står hopplenker øverst**, og fra 2026-12-20 står levetiden ved hver av dem: «Sørgeskabiosa ettårig · Kaukasusskabiosa flerårig». Det er forskjellen kunden må se først.
- **Sortssiden sier hvilken art** sorten hører til, med artens levetid og fakta.
- **De strukturerte dataene** har artene som egne `Taxon` under slekten.

Det som mangler, er en egen adresse for arten. En søkemotor regner ikke `#scabiosa-caucasica` som en egen side, så et søk på «scabiosa caucasica» havner på slektssiden.

Min vurdering: la det stå slik til første dropp. Egne artssider lønner seg når en slekt har flere arter med nok sorter og tekst til å fylle hver sin side. Da bør adressen være `/blomst/scabiosa/scabiosa-caucasica`, og arbeidsflytene må kontrollere at en art og en sort i samme slekt ikke får samme adresse. Sortenes adresser endres ikke av det.

Prøvd i nettleser 2026-12-20 med en prøveart (Scabiosa caucasica) under Scabiosa: toppen viste «14 sorter i 2 arter», hopplenkene med levetid, og to avsnitt. Prøvearten er slettet.

Må gjøres før drift: `NEXT_PUBLIC_BASE_URL` må settes til `https://blomsterkollektivet.no`. Canonical, delingsbilder, sidekartet og de strukturerte dataene bruker den, og lokalt peker de på `localhost`.

Ikke gjort:

- **Innholdet.** Biblioteket har én art med 39 tegn omtale og ingen dyrkeråd. Teknikken hjelper lite uten tekst og egne bilder. Feltene for lys, høyde, planteavstand, blomstring og herdighet er tomme, så spørsmålene om dem har aldri vært vist.
- **Produkt med pris** i de strukturerte dataene. Kommer med kassen.
- **Eget delingsbilde.** Bildet som deles, er sortens eget, som har gjennomsiktig bakgrunn. Noen tjenester viser det på svart.
- **Kontroll hos Google** (Rich Results-testen og Search Console). JSON-LD-en er lest med `jq` og sett over, ikke validert der.
- **Semantisk søk.** Notatet [semantisk-sok.md](semantisk-sok.md) sier hva som skal bygges og hvorfor. Postgres-søket vi bruker, støtter ikke vektorsøk. Det finnes bare i Medusa Search på Medusa Cloud. Søket er dessuten satt opp for engelsk, så «skyggen» treffer ikke «skygge».

| Kall i admin | Svar |
|---|---|
| `GET /admin/plantebibliotek/slekter` | Slektene med artene under, antall godkjente sorter, og om siden er synlig |
| `POST /admin/plantebibliotek/slekter/:id` | Retter slekten: `{ handle, navn, andre_navn, omtale }` |
| `GET /admin/plantebibliotek/arter` | De godkjente artene med seriene og de godkjente sortene, og oversettelsene |
| `POST /admin/plantebibliotek/arter/:id` | Retter arten: navn, latinsk navn, andre navn, familie, levetid, bruk, lys, mål, blomstring, herdighet, kulde, vaseliv (dager fra og til, 1 til 60), omtale, dyrkeråd |
| `POST /admin/plantebibliotek/serier/:id` | Retter serien: `{ navn, omtale, foredler }` |
| `POST /admin/plantebibliotek/sorter/:id` | Retter sorten: navn, fullt navn, andre navn, serie, farge, nyanser (fargegruppene følger dem), mål, egenskaper, omtale |
| `POST /admin/plantebibliotek/oversettelser` | `{ reference, reference_id, locale_code, tekster }` for `sv-SE`, `da-DK` eller `en-GB`. Tom tekst tar bort oversettelsen av feltet |

Prøvd 2026-12-19: sidene hentet uten JavaScript, med overskrift, fakta, lenker, canonical, delingsdata og JSON-LD i HTML-en. Hver JSON-LD-blokk lest med `jq`. Den gamle adressen gir 404, `/blomst?q=banana` har `noindex`. I Medusa-admin: en ny art (Zinnia elegans) godkjent med ny slekt, ugyldig adresse stoppet, slekten gitt ny adresse (med spørsmål først), og en adresse som var tatt, avvist. Søket fant sorten på et av slektens andre navn etterpå. Sidene i butikken og fanen «Slekter» er skrevet av to hjelpeagenter mot en kontrakt, og gått gjennom etterpå. Testdataene er slettet.

Skjermbilder: `docs/bilder/butikk-slekt.png`, `butikk-slekt-mobil.png`, `butikk-sort.png` og `admin-slekter.png`.

### Bonde, dropp og varer

To egne moduler, `src/modules/bonde` og `src/modules/dropp`. De er koblet til hverandre, til plantebiblioteket og til Medusas egne modeller med lenker (`src/links`).

```mermaid
erDiagram
  BONDE ||--o{ DROPP : "har"
  BONDE ||--|| LAGERSTED : "sender fra"
  DROPP ||--o{ DROPPVARE : "har"
  DROPP ||--o{ RABATTRINN : "har"
  DROPP ||--o{ HANDLEKURV : "brett"
  DROPPVARE ||--|| PRODUKT : "er"
  PLANTESORT ||--o{ DROPPVARE : "selges som"
  DROPPVARE ||--o{ PAKKEINNHOLD : "inneholder"
```

| Modell | Hva |
|---|---|
| `bonde` | Den som selger: merke, navn, sted, omtale, portrett og status (søknad, godkjent, avvist). Har sitt eget lagersted i Medusa |
| `dropp` | Et parti fra én bonde: navn, ingress, toppbilde (med fokus, speilet, KI-merke og kortfarge), status, åpner, frist, sendetid, enhet og frakt |
| `droppvare` | En sort eller en ferdig pakke i droppet. Selve varen er et produkt i Medusa, med pris og lager. En sort har én eier: medbonden som la den inn (`eier_id`), hovedbonden, eller felles (`felles`). Samme sort kan stå flere ganger, én per bonde. `pluggstorrelse` er fri tekst. `enhet` er salgsenheten for sorten, og er den tom, gjelder droppets |
| `medbonde` | En bonde som selger sammen med hovedbonden i droppet, med prosenten hennes av de felles sortene. Se [forste-dropp-betaling.md](forste-dropp-betaling.md), «Flere bønder i samme dropp» |
| `pakkeinnhold` | Én linje i en pakke: sort og antall |
| `rabattrinn` | «5 % fra 6 plugger». Hvert trinn er en kampanje i Medusa |
| `varsel` | En påmelding til nyhetsbrevet: e-postadressen, om blomster er jobb eller hobby (`hvem`), og ønsker (`onske`). Det sendes ingen e-post ennå. Se «Nyhetsbrevet» |

Slik henger det sammen:

- **En sort i et dropp er et produkt** med egen id, bondens pris og bondens lager. Produktet er lenket til sorten i biblioteket, som har navnet, fargen og bildene. Bonden eier produktet gjennom droppet.
- **En pakke er et produkt med fast pris.** Lageret er satt sammen av sortenes lager, så en solgt pakke trekker fra de samme pluggene som sortene selges av.
- **Lageret står på bondens lagersted.** Hver bonde sender selv. I et dropp med flere bønder står alt på hovedbondens lagersted, også medbøndenes sorter.
- **Et dropp opprettes i ett løp** (`src/workflows/dropp/opprett-dropp.ts`): dropp, produkter, lager, pakker, lenker og kampanjer. Feiler noe, tas alt bort igjen. Sortene må være godkjent i biblioteket og ha portrett.
- **Kortfargen** (`toppbilde_farge`, `#RRGGBB`) er fargen bak teksten på kortet i «Alle dropp». Den regnes ut av toppbildet når bildet settes eller byttes, og når bonden velger et nytt utsnitt (`toppbilde_fokus`) (`src/lib/kortfarge.ts`, steget i `src/workflows/dropp/kortfarge.ts`), med regelen i `design/runde17/kortfarger.py`: den største fargegruppen i delen av bildet der fargelaget legger seg over, med lysheten låst til OKLCH L 0,91 og tak på metningen, så svart tekst alltid kan stå på den. Bildet hentes bare fra fillageret eller butikken (`erOpplastet`), med tidsgrense på 5 sekunder og høyst 8 MB. Kan det ikke leses, blir fargen tom, og droppet lagres likevel. Butikken bruker da en farge fra droppets egne farger. Dropp som mangler fargen, fylles inn med `pnpm exec medusa exec ./src/scripts/fyll-kortfarger.ts` (kan kjøres flere ganger).

Søknaden og godkjenningen er bygget (se «Bondens dropp-sider»), og endring etter at droppet er lagt ut også (se «Endre et dropp som er lagt ut»). Et dropp åpner av seg selv når `apner_at` er passert (jobben `apne-dropp`). Ikke bygget: at bonden velger bilder, og status som skifter av seg selv når fristen går ut. Fristen stopper likevel bestillinger.

### Brettet

Brettet er kundens handlekurv i ett dropp: en vanlig handlekurv i Medusa som er lenket til droppet. Alt på den sendes samlet av én bonde.

- **Antall settes gjennom våre egne ruter**, og reglene holdes der: droppet må være åpent og fristen ikke ute, en sort selges i hele enheter, og det må være nok plugger igjen. Pluggene i pakkene regnes med i lageret.
- **Rabatten regnes av Medusa.** Pluggene kunden har valgt selv, telles sammen. Antallet avgjør hvilket rabattrinn som gjelder, og brettet får kampanjekoden til det trinnet. Pakker og sorter bonden har tatt ut, teller ikke og får ikke avslag.
- **Siste kontroll før kjøp** (`src/workflows/hooks/kontroller-brett.ts`): handlekurven kan også endres gjennom Medusas vanlige ruter, utenom reglene. Derfor kontrolleres alt på nytt når en handlekurv skal bli en ordre, og varer fra et dropp kan bare kjøpes fra et brett.
- **Frakten** står på droppet og legges til summen butikken viser. I kassen blir den en fraktmåte i Medusa, én per dropp (se «Kassen og bestillingene»).

Ikke bygget: en ekte betaling. Brettet følger kunden når hun logger inn (se «Innlogging»). Nettleseren husker brettet i en informasjonskapsel per dropp.

| Kall | Svar |
|---|---|
| `GET /store/dropp` | Droppene som er annonsert eller åpne, med bonden, medbøndene (`medbonder`, bare godkjente bønder), frakten (`frakt`, kroner per bestilling), blomsterhodene (`hoder`), toppbildet med kortfargen (`toppbilde.farge`), bøndene som har et punkt på bondekartet (`punkter`: bonde, merke, sted, lat, lon) og det filtrene i «Alle dropp» trenger, regnet ut fra sortene (`filter`: slekter, fargegrupper, levetid, bruk). Bondens side bruker den samme listen, avgrenset til hennes dropp |
| `GET /store/dropp/:handle` | Droppet med bonden og medbøndene, toppbildet med kortfargen, sorter, pakker, priser, rabattrinn og hvor mye som er igjen |
| `POST /store/dropp/:handle/brett` | Lager et tomt brett i droppet |
| `GET /store/brett/:id` | Brettet med linjer, rabatt og sum |
| `POST /store/brett/:id/varer` | Setter antall av én vare: `{ vare_id, antall }`. Svarer med hele brettet |
| `POST /store/varsel` | Påmelding til nyhetsbrevet: `{ epost, hvem, onske?, felle? }`. Se «Nyhetsbrevet» |

### Innlogging, konto og bonderolle

Bygget 2026-12-19.

**Én innlogging, flere roller.** Alle som logger inn i butikken, er kunder. Bonde er ikke en egen innlogging, men en kobling mellom en kundekonto og en bonde (`src/links/bonde-kunde.ts`). Flere kontoer kan høre til samme bonde, og en konto hører til høyst én bonde. Administrator er en bruker i Medusa-admin, som før. Den samme e-postadressen og det samme passordet kan være både administrator og kunde: første gang en administrator logger inn i butikken, får hun en kundekonto.

Dette avviker fra det som sto her før («bonde som egen aktørtype»). En egen aktørtype i Medusa ville gitt bonden et eget bevis på innlogging, og hun måtte logget inn to ganger for å være både kunde og bonde.

| Hva | Hvordan |
|---|---|
| Ny konto og innlogging | E-post og passord, minst 8 tegn. Beviset ligger i en informasjonskapsel nettleseren ikke kan lese, i sju dager |
| Google | Knappen vises når Medusa har nøkler fra Google (se `README.md` i roten) |
| Lenke på e-post | `POST /store/konto/lenke` sender en lenke som virker i 15 minutter og én gang. Svaret er det samme enten adressen har konto eller ikke. Leverandøren `lenke` i auth-modulen (`src/modules/innlogging-lenke`) logger inn med den |
| Glemt passord | Medusa lager en engangslenke som virker i 15 minutter. Svaret er det samme enten adressen har konto eller ikke |
| Brettet følger kunden | Et brett som lages mens hun er logget inn, er hennes. Et brett fra før innlogging blir hennes når hun logger inn. På en ny enhet hentes brettet hun sist rørte i hvert dropp. Når hun logger ut, glemmer nettleseren brettene |
| Søke om å bli bonde | Skjema på `/konto/bli-bonde`: navnet hun selger under, navn, sted, omtale og Instagram. Adressen til bonden lages av navnet og endres aldri |
| Godkjenning | I Medusa-admin, siden «Bønder». Godkjenn eller avvis, og styr hvilke kontoer som har tilgang til en bonde. Første gang en bonde godkjennes, får hun sitt eget lagersted |
| Bondens sider | `/admin`, bare for kontoer som hører til en godkjent bonde. Viser droppene hennes. Alle andre sendes til søknaden eller svaret på den |

Regler som er bygget inn:

- En bonde som har dropp, kan ikke avvises.
- To bønder kan ikke ha samme adresse. «Blomster i byen» er opptatt når «Blomster i Byen» finnes.
- Etter innlogging sendes kunden bare videre til adresser i butikken, aldri til et annet nettsted.
- Google og lenke på e-post kobles til kontoen som har samme adresse (`POST /store/konto/koble`, `src/workflows/konto/innlogging.ts`). Bare de har bevist adressen. Første gang gjøres passordet på kontoen ubrukelig, ellers kunne den som først registrerte en adresse med passord, kommet inn på kontoen til den som eier adressen. Bevis laget med et passord som er byttet siden, avvises også mot `/store` (`src/lib/innloggingsvakt.ts`), som Medusa selv bare gjør for økter og `/auth/token/refresh`. «Glemt passord» virker etterpå. En konto som også er administrator, får beholde passordet.

Ikke løst, og må løses før noen andre slipper inn:

- **E-post sendes med Resend** (`src/modules/epost-resend`, e-postene i `src/lib/epost/`) når `RESEND_API_KEY` og `EPOST_FRA` er satt, også lenken for nytt passord (`src/subscribers/glemt-passord.ts`). Uten dem skrives e-postene i loggen lokalt. Se «E-post» lenger ned.
- **E-postadresser bekreftes ikke.** Hvem som helst kan lage konto med en adresse de ikke eier. Medusa har bekreftelse innebygd (`authVerificationsPerActor`), men den trenger e-post.
- **Ingen sperre mot gjentatte innloggingsforsøk.** Medusa har ingen, så den må legges foran (i driftsmiljøet eller som mellomvare).
- **Ingen e-post til den som søker** når søknaden er behandlet. Hun ser svaret på «Min side».
- **Utlogging sletter bare informasjonskapselen.** Et bevis som er kommet på avveie, virker til det går ut.

| Kall | Svar |
|---|---|
| `GET /store/bonde/meg` | Bonden den innloggede kontoen hører til, med droppene. Null hvis ingen |
| `POST /store/bonde/soknad` | Søker om å bli bonde: `{ merke, navn, sted, omtale?, instagram? }` |
| `GET /store/customers/me/brett` | Brettene kunden har liggende, ett per dropp |
| `GET /admin/bonder` | Alle bøndene med status, dropp og kontoer med tilgang |
| `POST /admin/bonder/:id` | Godkjenner eller avviser: `{ status }` |
| `POST /admin/bonder/:id/medlemmer` | Gir en konto tilgang: `{ epost }`. Kontoen må finnes |
| `DELETE /admin/bonder/:id/medlemmer/:kunde` | Tar bort tilgangen |

Prøvd i nettleser 2026-12-19 med testkontoer som er slettet etterpå: ny konto, feil passord, innlogging, utlogging, glemt passord, søknad, godkjenning i Medusa-admin, bondens side, og at en vanlig kunde ikke kommer inn på `/bonde`.

### Bondens dropp-sider

Bygget 2026-12-19. Marte godkjenner to ganger: først søknaden, så det ferdige droppet.

```mermaid
stateDiagram-v2
  [*] --> soknad: bonden søker
  soknad --> avvist: Marte avviser
  soknad --> utkast: Marte godkjenner
  utkast --> til_godkjenning: bonden sender
  til_godkjenning --> utkast: bonden trekker, eller Marte sender tilbake
  til_godkjenning --> lagt_ut: Marte legger ut
  lagt_ut --> [*]
```

| Steg | Hvor | Hva |
|---|---|---|
| Søknad | `/admin/dropp/ny` | Navn, når det sendes, sortene med omtrent hvor mange plugger hun har av hver, og planen for pris, sending og pakking med egne ord. Mangler en sort, legger bonden den til der og da (se «Sorter bonden foreslår») |
| Godkjenne søknaden | Admin, siden «Dropp» | Godkjenn eller avvis, med en beskjed til bonden |
| Oppsett | `/admin/dropp/<id>` | Tekst, frist, salgsenhet, frakt, merkelapper, bildet i toppen, sorter fra plantebiblioteket med pris og antall, rabattrinn og ferdige pakker. Lagres som et utkast, og kan være halvferdig |
| Forhåndsvisning | `/forhandsvis/<id>?nokkel=…` | Droppsiden bygget av utkastet. Den som har lenken, kan se den uten å logge inn |
| Send til godkjenning | `/admin/dropp/<id>` | Utkastet kontrolleres og låses. Bonden kan trekke det tilbake |
| Legge ut | Admin, siden «Dropp» | Marte ser hele oppsettet og forhåndsvisningen, og legger ut eller sender tilbake med en beskjed |
| Åpne og stenge | `/admin` | Droppet legges ut som annonsert. Bonden åpner det for bestilling selv, og kan stenge det igjen |

Slik er det bygget:

- **Utkastet er bare tekst og tall** (`droppsoknad.utkast`, som JSON). Ingenting lages i Medusa før Marte legger ut droppet. Da kjøres den samme arbeidsflyten som testdroppet ble laget med (`opprett-dropp.ts`): produkter, lager på bondens lagersted, pakker og kampanjer i ett løp. Feiler noe, tas alt bort igjen, og søknaden står som før.
- **Kontrollen skjer når bonden sender**, ikke når hun lagrer. Meldingene er skrevet for henne: «Velg siste dag for bestilling.», «Alle sortene må ha en pris.» Navnet på droppet blir adressen (`/dropp/sommerbrett`), og må være ledig. Sortene må finnes i plantebiblioteket. Bondens egne forslag kan være med selv om de venter på godkjenning, men droppet kan ikke legges ut før alle sortene er godkjent og har portrett.
- **Bildet i toppen lastes opp** til Medusas fillager (jpeg, png eller webp, høyst 8 MB). Innholdet i filen kontrolleres, ikke bare navnet. Bare bilder som er lastet opp her, godtas: en adresse til et annet nettsted kunne byttet innhold etter godkjenningen. Bonden blir ikke spurt om bildet er laget med KI (Marte 2026-12-19).
- **Bonden velger utsnittet av bildet selv** (2026-12-28), under «Velg utsnitt» i oppsettet og når hun endrer droppet. Hun ser hele bildet og trykker eller drar et merke til det som skal være med, eller bruker skyverne fra tastaturet, og ser med en gang hvordan det blir på kortet i «Alle dropp» og i toppen av droppsiden. Det lagres med resten av skjemaet som `toppbilde.fokus`: to hele prosenter fra 0 til 100 (`"70% 45%"`), ellers svarer Medusa 400. «Midtstill» sender `null`, og feltet blir tomt. Et nytt bilde begynner på midten.
- **Bonden ser bare sitt eget.** Rutene finner bonden ut fra den innloggede kontoen, og svarer «fant ikke» på andres søknader og dropp.

Endret 2026-12-20, etter at Marte prøvde søknaden:

- **Søket viser treffene som fliser**, flere på hver rad, samlet etter serie, i en ramme som ruller for seg selv. Et søk på «skabiosa» gir alle sortene uten at resten av skjemaet skyves langt ned. Hver serie har «Legg til alle». Søket henter opptil 100 treff, mot 12 før, og sier fra når det finnes flere.
- **Sortene hun har valgt, står to på hver rad** i søknaden, med et felt for antall plugger. Antallet starter på 0 og kan stå tomt. Det følger med til utkastet når søknaden godkjennes.
- **Pris, sending og pakking** er tre egne felt i søknaden, og må fylles ut. Marte ser dem på siden «Dropp» når hun svarer, og de står der fortsatt når utkastet kommer til godkjenning.
- **Sortene i oppsettet står på én linje hver**: bilde, navn, pris, antall, rabatt og et kryss. En sort tok 230 px i høyden og tar nå 57. På telefon står feltene under navnet.
- **Alt i oppsettet kan legges til og tas bort**: sorter, rabattrinn, pakker og bildet. En sort som tas bort, tas også ut av pakkene. En valgt flis i søket kan ikke trykkes, så pris og antall ikke forsvinner ved et uhell. Sorter tas bort med krysset i listen.
- **Skjemaene tåler at Medusa ikke svarer.** Før byttet Next hele siden med en feilside, og det bonden hadde fylt ut, ble borte. Nå får hun en melding, og skjemaet står. Prøvd ved å stoppe Medusa midt i en søknad og sende på nytt etterpå.

Ikke bygget:

- **Frakt, salgsenhet, levering, rabattrinn og pakker i et dropp som er lagt ut.** De står fast (se «Endre et dropp som er lagt ut» under).
- **Forhåndsvisningen viser droppet før det åpner**, altså uten priser og knapper på kortene. Prisene står i oppsummeringen bonden og Marte ser.
- **Avgiften til plattformen** (200 kr og 4 %, se [blomsterbonder.md](blomsterbonder.md)). Satsene står i `apps/backend/src/lib/niva.ts`, men ingenting regnes ut.
- **Fillager i drift.** Lokalt ligger bildene i `apps/backend/static/`. I drift må Medusa få et fillager, og `FILADRESSE` må settes til adressen bildene får der.
- **Rekkefølgen på sortene** er den de ble lagt til i. De kan ikke flyttes.

| Kall | Svar |
|---|---|
| `GET` / `POST /store/bonde/droppsoknader` | Bondens søknader, og ny søknad: `{ navn, sendes, prising, sending, pakking, sorter?, innhold? }`, der hver sort er `{ art, sort, antall }`. Minst én sort eller teksten `innhold`. Svarene har `sorter` og `venter` (sortene som ikke er godkjent ennå) |
| `GET` / `POST /store/bonde/droppsoknader/:id` | Søknaden med utkastet, og lagring av utkastet: `{ utkast }` |
| `POST /store/bonde/droppsoknader/:id/send` og `/trekk` | Sender til godkjenning, og trekker tilbake |
| `POST /store/bonde/droppsoknader/:id/trekk-soknad` | Trekker søknaden mens den venter på svar eller skal rettes (blir `trukket`) |
| `POST /store/bonde/droppsoknader/:id/rett` | Sender en søknad som skal rettes, på nytt. Samme felt som en ny søknad |
| `GET` / `POST /store/bonde/dropp/:handle` | Bondens dropp slik hun endrer det, og endringen: `{ navn?, ingress?, sendes?, tagger?, frist?, toppbilde?, varer? }`. `toppbilde` er `{ url, speilet, fokus? }`: uten `fokus` står utsnittet som det er, `null` setter det til midten |
| `POST /store/bonde/bilder` | Laster opp et bilde: `{ filnavn, type, innhold }` med filen som base64. Svarer med adressen |
| `POST /store/bonde/dropp/:handle/status` | Åpner eller stenger bondens eget dropp, eller avslutter salget (`pakkes`): `{ status }` |
| `GET /store/forhandsvisning/:id?nokkel=` | Utkastet i samme form som `/store/dropp/:handle` |
| `GET /admin/droppsoknader` | Alle søknadene. De som venter på Marte, står først |
| `POST /admin/droppsoknader/:id` | `{ handling, merknad? }`: godkjenn, avvis, be_om_retting (med merknad), legg_ut eller send_tilbake |

Prøvd i nettleser 2026-12-19, hele løpet: søknad, godkjenning i Medusa-admin, oppsett med opplastet bilde, tre sorter, to rabattrinn og en pakke, lagring og ny lasting, forhåndsvisning, sendt til godkjenning, sendt tilbake med beskjed, sendt på nytt, lagt ut, åpnet av bonden, og lagt på brettet av en kunde som ikke var logget inn. Også på en 390 px bred telefon. Testbonden, de to testdroppene og kontoene er slettet etterpå. Sidene i butikken og siden «Dropp» i Medusa-admin er skrevet av to hjelpeagenter mot en avtalt kontrakt, og gått gjennom i nettleseren etterpå.

### Endre et dropp som er lagt ut, og trekke og rette en søknad

Bygget 2026-12-21. Reglene står i `src/workflows/dropp/endre-dropp.ts`, og hver regel gir en melding på bondens språk.

- **Bonden endrer droppet på `/admin/dropp/<dropp>`** mens det er planlagt, annonsert eller åpent: navnet (adressen står fast), teksten, sendetiden, merkelappene og bildet i toppen med utsnittet. Nytt bilde eller nytt utsnitt gir ny kortfarge, regnet ut før låsen tas, som når droppet lages.
- **Fristen kan bare flyttes senere**, og ikke til en dag som er passert. Kunder kan ha planlagt etter den.
- **Antallet kan økes, og senkes ned til det som er bestilt** (reservert i Medusa, av sorten alene eller i pakker). Settes det lik det bestilte, er sorten utsolgt. Slik tas en sort ut av salg.
- **Prisen kan bare endres mens droppet ikke er åpent, og bare for en sort ingen har på brettet eller har bestilt.** Medusa regner prisene på et brett på nytt fra produktet, så en ny pris ville ellers endret det kunden alt har lagt på brettet. Bestillinger beholder prisen de ble gjort med. Valgt fordi det ikke kan gi noen kunde en annen pris enn den hun så.
- **Nye sorter kan legges til**, også når droppet er åpent, med pris og antall. De må være godkjent i plantebiblioteket med portrett. Er en ny sort med i rabatten, legges produktet til i kampanjene for rabattrinnene.
- **Frakt, levering, rabattrinn, pakker og om en sort som er der, er med i rabatten, står fast.** Det er penger kunden har regnet med.
- **Salgsenheten står på hver sort** («Selges sammen»). En ny sort begynner på droppets. Den kan endres til noen har sorten på brettet eller har bestilt den.
- **Avslutte salget før fristen** setter droppet til `pakkes`. Siden spør først. Ingen kan bestille etterpå, og bonden kan ikke åpne eller endre det igjen.
- **Søknaden kan trekkes** mens den venter på svar, eller mens den skal rettes. Den står igjen som `trukket`.
- **Marte kan be om endringer** i en søknad (`rettes`), med en beskjed bonden får på e-post. Bonden retter i det samme skjemaet og sender den på nytt. Den blir en søknad igjen, Marte får varsel, og siden «Dropp» i Medusa-admin viser hva bonden endret og hva Marte ba om. Søknaden slik den var, ligger i `droppsoknad.forrige`.
- **Endringen tar den samme låsen som kassen** når et brett blir en ordre (`lagerlas` i `src/workflows/kasse/fullfor-brett.ts`). En bestilling kan derfor ikke komme mellom kontrollen av hvor mye som er bestilt, og lagringen av nytt antall eller ny pris.

Kundene som har bestilt, får e-post når bonden endrer sendetiden (`src/subscribers/sendetid-endret.ts`). Ikke bygget: e-post når fristen flyttes.

Prøvd 2026-12-21 med curl som testgarden (hver regel, også bruddene, på svensk) og i nettleser: redigering av et åpent dropp, ny sort med feil og så lagret, avslutte salget med spørsmål, trekke en søknad, og rette en søknad etter beskjed fra Medusa-admin. Siden «Dropp» i Medusa-admin viser den rettede søknaden.

### Sorter bonden foreslår

Bygget 2026-12-19. Finner bonden ikke sorten i plantebiblioteket når hun søker om et dropp eller setter det opp, legger hun den til selv. Marte retter og godkjenner før sorten vises for andre.

| Steg | Hvor | Hva |
|---|---|---|
| Foreslå | «Finner du ikke sorten? Legg den til» i søknaden og i oppsettet, og «Legg til en sort» på `/admin/sorter` | En boks over siden: art (et felt med søk i artene, eller en ny med latinsk navn og levetid), navn, farge, nyanser (så mange hun vil, hovedfargen først) og minst ett bilde. Resten er valgfritt |
| Bruke | Søknaden og utkastet | Sorten kan velges med en gang, merket «Venter på godkjenning». Bare bonden selv ser den |
| Godkjenne | Admin, siden «Plantebibliotek» | Marte retter fakta og adresse, gir bildene roller, laster opp det frilagte blomsterhodet og godkjenner. Eller avviser med en beskjed |
| Følge med | `/admin/sorter` | Venter, godkjent eller ikke godkjent, med beskjeden fra Marte |

Slik er det bygget:

- **Forslaget er en vanlig sort med status `foreslatt`**, lenket til bonden som foreslo den (`src/links/bonde-plantesort.ts`). Søket, oppslaget og droppene viser bare godkjente sorter, så forslaget er usynlig for alle andre til det er godkjent. En ny art følger sorten: den godkjennes sammen med den første sorten sin. Slekten finnes ut fra det første ordet i det latinske navnet, og lages hvis den ikke finnes.
- **Boksen spør før den lukkes** når bonden har fylt ut noe. Navnet hun søkte etter uten å finne, står i navnefeltet fra start.
- **Bonden laster opp vanlige bilder, ikke det frilagte hodet** (Marte 2026-12-19). For hvert bilde sier hun om hun har tatt det selv eller har tillatelse (og da fra hvem), hvem som skal krediteres, og om det er laget med KI. Bildene får rollen «annet» til Marte gir dem en rolle.
- **En sort kan ikke godkjennes uten det frilagte blomsterhodet.** Marte laster det opp på godkjenningssiden, eller gir et av bondens bilder den rollen. Rettighet og kreditering følger bondens første bilde. Det er en forenkling: lager Marte utsnittet av et annet bilde enn det første, står feil navn ved det.
- **Adressen kan rettes fram til godkjenningen**, og står fast etterpå. Rettes den, følger søknadene og utkastene som bruker sorten med.
- **Et avvist forslag** kan ikke brukes. Står det i et utkast, får bonden beskjed om å ta sorten bort, og droppet kan ikke legges ut før hun har gjort det.
- **Arten velges i et felt med søk** (2026-12-20), ikke i et nedtrekk. Søket treffer norsk og latinsk navn, også uten æ, ø og å. Finnes ikke arten, velger hun «Arten finnes ikke i listen», og det hun søkte etter, står som latinsk navn. Levetid og måneder er fortsatt vanlige nedtrekk, for de har få og faste valg.
- **I admin står bare det første forslaget åpent** (2026-12-20). De andre er én linje med «Behandle», så listen er til å se over når flere venter. Fanen viser antallet. Blomstringen velges med månedsnavn.

Ikke bygget:

- **Bytte art eller rette det latinske navnet når bonden retter et forslag.** Det retter Marte ved godkjenningen.
- **Legge til flere bilder på en sort som er godkjent.** Å rette sorten gjør Marte i Medusa-admin, på siden «Plantebibliotek» (bygget 2026-12-21). Bonden kan ikke rette den.
- **Velge blant bildene i biblioteket** til sitt eget dropp. Droppet viser portrettet og bildet med rollen «stilker».
- **Frilegge blomsterhodet** må Marte gjøre utenfor og laste opp, eller gi et av bondens bilder rollen. Det er det som tar tid når en sort godkjennes.
- **«Fullt navn» og «Navn uten serie» rettes hver for seg** på godkjenningssiden. Rettes bare det ene, står det andre igjen i søketreffene.
- **Forslag til opplysninger med KI**, fra navnet eller et bilde (Marte spurte 2026-12-19). Ikke bygget. Det trenger en API-nøkkel og et ja til at navn og bilder sendes til en tredjepart. Fra navnet kan en modell foreslå art, farge, høyde og levetid, men den kan også dikte opp tall. Fra et bilde gir den slekt og farge, sjelden riktig sort.

| Kall | Svar |
|---|---|
| `GET /store/bonde/sortforslag` | Bondens forslag med status og beskjed, og artene hun kan velge (godkjente, og hennes egne forslag), med `levetid` og `bruk` per art. Oppsettet bruker dem til å foreslå merkelapper |
| `POST /store/bonde/sortforslag` | Nytt forslag: sorten, `art_handle` eller en ny `art`, og `bilder` med rettighet og kreditering |
| `GET /admin/plantebibliotek/forslag` | Alle forslagene. De som venter på Marte, står først |
| `POST /admin/plantebibliotek/forslag/:id` | `{ handling: "godkjenn", sort, art?, bilder, portrett? }`, `{ handling: "avvis", merknad }` eller `{ handling: "be_om_retting", merknad }` |
| `POST /store/bonde/sortforslag/:id/trekk` | Trekker et forslag som venter eller skal rettes. Det slettes, med bildene, og med arten, seriene og slekten hvis de bare var der for forslaget. Står sorten i en søknad eller et utkast hun holder på med, må den tas bort der først |
| `POST /store/bonde/sortforslag/:id/rett` | `{ sort, art?, bilder }`: sender et forslag som skal rettes, på nytt. `art` er fakta om en ny art, uten det latinske navnet. Endres navnet, følger søknadene og utkastene med til den nye adressen |
| `POST /admin/plantebibliotek/bilder` | Laster opp det frilagte blomsterhodet. Samme form som `/store/bonde/bilder` |

Trekke og rette et forslag, bygget 2026-12-21: Marte ber om endringer på siden Plantebibliotek (status `rettes`), og bonden får e-post med beskjeden. Bonden retter i det samme skjemaet på siden Sorter, og forslaget venter på godkjenning igjen. Marte får varsel, og ser beskjeden sin og hva bonden endret («Endret av bonden»). Forslaget slik det var, ligger i `plantesort.forrige`. Et forslag bonden trekker, slettes i stedet for å bli stående, så navnet blir ledig hvis noen vil foreslå sorten igjen.

Prøvd i nettleser 2026-12-19: bonden søkte om et dropp, fant én sort i biblioteket og la til én som manglet, med ny art og opplastet bilde. Marte rettet navn og adresse, lastet opp blomsterhodet og godkjente. Sorten kom i søket og fikk eget oppslag, og søknaden fulgte den nye adressen. Et dropp med en avvist sort kunne ikke legges ut før bonden tok sorten bort, og ble lagt ut etterpå. Forslagsskjemaet er prøvd på 390 px bredde. Testdataene er slettet etterpå.

Skjermbilder: `docs/bilder/butikk-sok-om-dropp.png` og `docs/bilder/admin-plantebibliotek.png`.

### Utseendet på bondens sider

Bygget 2026-12-19. Marte ville at bonden skal se at hun er på en annen side enn butikken, med en meny som bare viser bondens sider.

- **Egen farge.** En lys grågrønn flate (`#EDF1EA`), og dyp grønn (`#1F4332`) der butikken har burgunder. Fargene er mitt forslag, ikke Martes valg. De står som variabler øverst i `src/styles/bonde.css` og byttes der.
- **Egen topp.** Fylt med den grønne fargen, med merket «Admin» ved logoen (før «Bondens sider»). Lenkene er Dropp, Siden din, Sorter, Profil, Abonnement, Påmeldinger, Forespørsler, Vurderinger, Bygg inn og API-nøkler, og veien ut: Til butikken og Min side. På mobil er de en «Meny»-knapp. Siden man står på, er merket.
- **Oversikten (`/admin`)** viser droppene og søknadene som rader med status, og hva som skjer nå: «Søknaden er godkjent. Sett opp droppet og send det til godkjenning.»
- **Sorter (`/admin/sorter`)** er en egen side, så bonden kan legge til en sort uten å holde på med et dropp.
- Bondens sider ligger i sin egen rutegruppe, `src/app/(butikk)/(bonde)`, med egen ramme.

Prøvd i nettleser 2026-12-19, på 1440 og 390 px bredde: innlogging, oversikten, søk mens man skriver («ban» finner Banana Scoop med blomsterhode), boksen åpnet og lukket med Escape, spørsmål før lukking med utfylt skjema, forslag med ny art og opplastet bilde sendt, søknaden sendt, og siden Sorter. Skjermbilder: `docs/bilder/butikk-bondens-side.png`, `butikk-bondens-side-mobil.png`, `butikk-bonde-sok.png`, `butikk-legg-til-sort.png`, `butikk-legg-til-sort-bilder.png` og `butikk-bonde-sorter.png`.

Søknaden, sortvelgeren og sortene i oppsettet fikk ny utforming 2026-12-20, se «Bondens dropp-sider». Resten av oppsettet (teksten, rabatten og pakkene) har fargene, men ikke ny utforming.

### Bondens profil og side i butikken

Bygget 2026-12-20. Marte syntes bondens sider var stusselige, og ba meg tenke på hva mer som må på plass: bilde, opplysninger og sosiale medier, og at alt skal være lett å legge inn.

| Side | Adresse | Innhold |
|---|---|---|
| Profilen | `/admin/profil` | Ett skjema i tre deler, lagret med én knapp |
| Bondens side | `/bonde/<bonde>` (før `/bonder/<navn>`, som sendes videre) | Bildet, navnet, teksten, lenkene, droppene hennes og hvem selgeren er. Fra 2026-12-21 bygget etter skissen, med delene bonden setter opp i «Siden din» |

- **Slik kundene ser deg:** bildet, navnet hun selger under (står fast), navnet hennes, stedet og en tekst.
- **Bildet** lastes opp og vises i den runde rammen butikken bruker. Hun velger utsnittet ved å trykke på det som skal stå i midten, dra i bildet, eller bruke glidebryterne. Under står merket slik det ser ut ved droppene.
- **Sosiale medier og nettside:** Instagram, Facebook og nettside. Hun limer inn det hun har, og Medusa rydder: `@navn` og adressen til profilen blir navnet, `eksempel.no` blir `https://eksempel.no`. Bare vanlige nettadresser godtas.
- **Selger:** foretak, organisasjonsnummer (med kontroll av det siste sifferet), adresse, e-post kundene kan skrive til, og telefon. Kundene handler av bonden, så butikken må kunne vise hvem hun er.
- **Bare navn og sted må fylles ut**, så hun kan lagre det hun har. Oversikten på `/admin` sier hva som mangler.
- **Gateadressen vises ikke** på bondens side. For mange er den hjemmeadressen. Om den skal vises, må Marte avgjøre. Hva loven krever vist om selgeren, er ikke kontrollert.
- **Droppsiden** har lenkene og «Se alt fra …» i avsnittet om bonden. Sidekartet har siden til bønder med synlige dropp.
- **Bildet må være lastet opp i butikken.** Kontrollen leser adressen slik en nettleser gjør, etter at gjennomgangen fant at `/\annet.no/bilde.jpg` slapp gjennom som om det var en sti hos oss.

| Kall | Svar |
|---|---|
| `POST /store/bonde/meg` | Retter profilen til bonden kontoen hører til. Et felt som ikke er med, står som det er. Tom tekst tømmer det |
| `GET /store/bonder/:handle` | Bondens side: en godkjent bonde med de synlige droppene. Uten gateadresse og postnummer |

Ikke bygget: Vipps-nøklene, å endre navnet hun selger under, og at Marte kan rette en profil i Medusa-admin. Medusa-admin viser opplysningene på siden «Bønder».

Skrevet av en hjelpeagent mot en kontrakt, og gått gjennom i nettleser etterpå: bilde lastet opp, zoomet og flyttet, lagret, feil organisasjonsnummer avvist på norsk med det hun skrev stående, bondens side på 1440 og 390 px, og avsnittet på droppsiden. Skjermbilder: `docs/bilder/butikk-bonde-profil.png` og `butikk-bondeside.png`.

### Varsler

Bygget 2026-12-20. Marte ville ha e-post når noe venter på henne.

| Når | Hvem får beskjed |
|---|---|
| Noen søker om å bli bonde | Alle administratorer |
| En bonde søker om et dropp, eller sender et utkast til godkjenning | Alle administratorer |
| En bonde foreslår en sort | Alle administratorer |
| Marte godkjenner eller avviser en bonde, en søknad eller en sort, sender et utkast tilbake, eller legger ut et dropp | Kontoene som hører til bonden |

- **Administrator får to varsler:** en e-post med lenke rett til siden i Medusa-admin, og et varsel under bjella i Medusa-admin. Bjella virker uten e-posttjeneste.
- **E-posten sendes gjennom Resend** når `RESEND_API_KEY` og `EPOST_FRA` er satt. Uten dem skrives e-postene i loggen lokalt, og sendes ikke i drift. **Det er ikke prøvd med en ekte nøkkel**, så ingen e-post har faktisk kommet fram. Med en ugyldig nøkkel svarte Resend 401, og søknaden gikk gjennom likevel.
- **Et varsel som feiler, stopper ingenting.** Hendelsene sendes etter at arbeidsflyten er ferdig, og feilen logges uten mottaker og innhold.
- **«Glemt passord» går samme vei**, og sendes også på ordentlig når nøkkelen er på plass.
- Koden: hendelsene sendes fra arbeidsflytene, `src/subscribers/varsle-admin.ts` og `varsle-bonde.ts` lytter, og tekstene bygges i `src/lib/varsel.ts`. Alt som kommer fra brukere, gjøres ufarlig før det settes inn i e-posten.

E-post til kunder er bygget 2026-12-21: kvitteringen, «Pakken er sendt» og ny sendetid (se [kasse.md](kasse.md)), og «nå kan du bestille» til dem som følger (se [folg-og-varsler.md](folg-og-varsler.md)). Ikke bygget: at en administrator kan velge bort varsler.

Prøvd 2026-12-20: en søknad om dropp og et sortforslag ga varsel under bjella og e-postlinjer i loggen til administratorene, og godkjenningene ga e-postlinjer til bonden. Varslene er skrevet av en hjelpeagent mot en kontrakt, og koden er lest etterpå. Testvarslene er slettet.

### Nyhetsbrevet, «hva som kommer» og «Om oss»

Bygget 2026-12-20. Marte vil samle flest mulig e-postadresser før lanseringen, og vite om den som melder seg på, driver med blomster eller har det som hobby. Skissen var en egen kommer-side (`design/blaatrykk/kommer.html`). Hun valgte å legge innholdet inn i butikken i stedet.

![De fire kortene på forsiden](bilder/butikk-forside-kommer.png)

- **Forsiden** har fått seksjonen «Alt på ett sted» med fire kort (pluggplanter, snittblomster, selvplukk, kurs) mellom droppene og avslutningen, og nyhetsbrevet nederst, over bunnen.
- **Påmeldingen er i to trinn.** Først adressen og valget «Jobb» eller «Hobby», som må velges. Etter påmeldingen kommer et valgfritt felt: «Er det noe du ønsker deg?» Hvert felt til i første trinn koster påmeldinger.
- **Det er bare ett skjema på forsiden.** Raden under droppene, som før hadde sitt eget felt, lenker nå til nyhetsbrevet. Da får vi valget jobb eller hobby for alle.
- **Samme adresse lagres én gang.** Melder noen seg på igjen, gjelder det siste valget, og et nytt ønske legges til det gamle på ny linje, høyst 4000 tegn til sammen.
- **Svaret er alltid det samme**, enten adressen var ny, kjent eller kom fra en robot. Ingen kan bruke skjemaet til å finne ut hvem som står på listen.
- **Fella mot roboter** er et felt som ligger utenfor skjermen og ikke kan nås med tastatur. Er det fylt ut, lagres ingenting. Det er et enkelt vern med kjent tak: en robot som er skrevet for denne siden, kommer forbi. Neste steg er en grense for antall forsøk i webtjeneren foran.
![Nyhetsbrevet nederst på forsiden, på telefon](bilder/butikk-nyhetsbrev-mobil.png)

- **«Om oss»** (`/om-oss`) har de fire kortene, de godkjente bøndene med lenke til siden deres, invitasjonen til bønder med boksene «I 2027» og «Senere», og en lenke til nyhetsbrevet. Den har ingen tekst om navngitte personer. Lenken dit står i bunnen av alle sider.
- **Siden «Påmeldinger» i admin** viser listen med antall for jobb, hobby og ukjent, og kan filtrere. «Slett» tar en adresse av listen etter en bekreftelse. «Last ned som CSV» gir filen for det som vises, med semikolon og tegnsett som Excel leser. En celle som begynner med `=`, `+`, `-` eller `@`, får en apostrof foran, for ønskene er tekst fra fremmede som åpnes i et regneark.

![Om oss](bilder/butikk-om-oss.png)

![Påmeldinger i admin](bilder/admin-pameldinger.png)

| Rute | Hva |
|---|---|
| `POST /store/varsel` | `{ epost, hvem: "jobb" \| "hobby", onske?, felle? }`. Svarer alltid `{ ok: true }` |
| `GET /store/bonder` | De godkjente bøndene: merke, navn, sted, omtale og bilde. Ingen selgeropplysninger |
| `GET /admin/pameldinger` | Listen, nyeste først, høyst 5000, og antall for hver gruppe |
| `DELETE /admin/pameldinger/:id` | Tar en adresse av listen |

Prøvd i Chrome 2026-12-20: tomt felt og manglende valg stopper uten at noe lagres, en påmelding gir én rad med valget, ønsket lagres, samme adresse med annet valg gir fortsatt én rad, og utfylt felle gir takk og ingen rad. I Medusa-admin: filteret, innholdet i CSV-filen (ønsket `=Flere georginer…` fikk apostrof foran), avbrutt og bekreftet sletting. Forsiden og «Om oss» er sett på 1440 og 390 piksler.

Ikke gjort:

- **Ingen e-post sendes**, verken bekreftelse av adressen eller nyhetsbrev. Avmelding finnes ikke som lenke: Marte sletter adressen i admin når noen ber om det.
- **Adressene er ikke bekreftet.** Hvem som helst kan melde på en adresse som ikke er deres.
- **Tekstene er forslag**, også setningen om hva adressen brukes til. Den er ikke lest av noen som kan personvern.
- **«Ta kontakt» hos bøndene på forsiden** går fortsatt til `hei@blomsterkollektivet.no`. Adressen går til Martes Gmail fra 2026-12-28, og hun svarer som `hei@` derfra (se [drift.md](drift.md), «Innboksen for `hei@`»). «Om oss» sender bonden til søknaden i stedet.

### Kassen og bestillingene

Bygget 2026-12-21. Alt om reglene, pengene, låsene og valgene står i [kasse.md](kasse.md).

- **Kassen** (`/dropp/<dropp>/kasse`): adresse og e-post, droppets frakt, summen slik Medusa regner den, punktene kunden sier ja til, og betalingen. Arbeidsflytene er `src/workflows/kasse`. Reglene i droppet kontrolleres også inne i Medusas egen fullføring (`src/workflows/hooks/kontroller-brett.ts`), og Medusas rute for å fullføre er stengt for brett.
- **Ordren** er lenket til droppet (`src/links/dropp-ordre.ts`), med selgeren, kundens språk, nøkkelen til kvitteringen og vilkårene hun godtok i metadata. Medusas `GET /store/orders/:id` gir en ordre bare til kontoen som eier den.
- **Bestillingene** for bonden og API-et går gjennom de samme arbeidsflytene (`src/workflows/ordre`): lese (logges i endringsloggen), «pakket» (en forsendelse i Medusa) og «sendt» (en sendt forsendelse med sporingsnummer). Bare de siste 13 månedene, og aldri kundens e-post.
- **E-postene** (`src/lib/epost/ordre.ts`): kvittering, beskjed til bonden, «Pakken er sendt» og «Ny sendetid».

| Kall | Svar |
|---|---|
| `GET` / `POST /store/brett/:id/kasse` | Kassen. `POST { epost?, fornavn, etternavn, adresse, postnummer, poststed, telefon?, melding? }` lagrer adressen og legger på frakten |
| `POST /store/brett/:id/fullfor` | `{ vilkar: true }`. Brettet blir en ordre. Svarer `{ ordre: { id, nokkel } }`, den samme ordren om det kalles to ganger |
| `GET /store/bestilling/:id?nokkel=` | Kvitteringen. Kontoen som bestilte, trenger ingen nøkkel |
| `GET /store/konto/bestillinger` | Kundens bestillinger fra dropp, med status og sporing |
| `GET /store/bonde/dropp/:handle/ordre` og `/pakkeliste` | Bondens bestillinger, og plukk- og pakkelisten. `?format=csv` gir CSV |
| `POST /store/bonde/ordre/:id/pakket` og `/sendt` | «Pakket», og «sendt» med `{ sporingsnummer? }` |
| `POST /store/bonde/dropp/:handle/sendt` | Alle pakkede i droppet sendes |
| `/bondeapi/v1/dropp/{id}/ordre`, `/ordre/{id}`, `/dropp/{id}/pakkeliste`, `POST /ordre/{id}/pakket`, `/ordre/{id}/sendt`, `/dropp/{id}/sendt` | Det samme i API-et, med `ordre:les` og `ordre:oppdater` |

### Butikkfronten

Blomsterkollektivets egne sider ligger i `apps/storefront/src/app/(butikk)`, med stilarket fra skissen (`src/styles/blaatrykk.css`). Sidene som fulgte med Medusas startmal, ligger i `app/_startmal/` og gir 404 (fra 2026-12-21). Alle adressene står i [sidekart.md](sidekart.md).

| Adresse | Side |
|---|---|
| `/` | Forsiden, som i skissen, med droppene fra Medusa |
| `/dropp/<dropp>` | Droppsiden med hyllene, boksen med mer informasjon og brettet |
| `/blomst` | Plantebiblioteket med søk og filtre. Ikke tegnet i skissen |
| `/blomst/<slekt>` | Siden for en slekt, med alle sortene. Ikke tegnet i skissen |
| `/blomst/<slekt>/<sort>` | Oppslaget for en sort, med hvem som selger den. Ikke tegnet i skissen |
| `/logg-inn`, `/ny-konto`, `/glemt-passord`, `/nytt-passord` | Innlogging. Ikke tegnet i skissen |
| `/konto` | Min side: navnet, og hvor man står som bonde. Ikke tegnet i skissen |
| `/konto/bli-bonde` | Søknaden om å bli bonde, og svaret på den. Ikke tegnet i skissen |
| `/admin` | Bondens oversikt over droppene, søknadene og utkastene. Ikke tegnet i skissen |
| `/admin/sorter` | Sortene bonden har foreslått, og «Legg til en sort». Ikke tegnet i skissen |
| `/admin/dropp/ny`, `/admin/dropp/<id>` | Søknaden om et dropp, og oppsettet av det. Ikke tegnet i skissen |
| `/forhandsvis/<id>` | Forhåndsvisningen av et utkast, med en stripe øverst |

Toppen har fått lenken «Min side». Den er den samme enten man er logget inn eller ikke: `/konto` sender videre til innloggingen. På mobil var det ikke plass til tre lenker og logoen, så der er «Min side» en figur, og logoen krymper under 420 px bredde (21,8 px på en 390 px bred telefon, mot 25 px før). Dette er ikke gjort i skissen i `design/blaatrykk/`.

Skissen i `design/blaatrykk/` er fortsatt stedet å prøve ut nye ting. Det som blir bestemt der, føres over til stilarket i butikken. Lekepanelet for skrift og farger er ikke med i butikken.

Skjermbilder: `docs/bilder/butikk-*.png`.

### Testdata

`src/scripts/legg-inn-testdropp.ts` legger inn Marte som bonde (Blomster i Byen) og et lite Scoop-dropp med tre sorter og én pakke. Det er til å prøve butikken med. Fristen, rabattrinnene, pakken, lageret og omtalen av bonden er funnet på. Scoop er egentlig Fjolas dropp.

Testbonden har ingen konto koblet til seg. Marte kobler sin egen: logg inn i butikken, og gi så adressen tilgang til «Blomster i Byen» på siden «Bønder» i Medusa-admin.

## Det som gjenstår

Hva som må på plass før forhåndsbestillingen kan åpne, står samlet i [for-lansering.md](for-lansering.md) (2026-12-20).

Bestemt av Marte 2026-12-18, ikke bygget:

| Del | Hva |
|---|---|
| Innlogging | Passkey og Vipps må skrives selv. E-posten trenger en nøkkel fra Resend før «glemt passord» sendes. Adresser bekreftes ikke |
| Kunde | Lagrede adresser på «Min side». Bestillingene er bygget (2026-12-21) |
| Admin (bondens sider) | Velge bilder fra biblioteket, nøkler til betalingen når den er valgt |
| Plantebiblioteket | Legge flere bilder på en sort som er godkjent. Tekstinnholdet (omtaler og dyrkeråd) mangler. Forslag til opplysninger med KI. Slekter, arter, serier og sorter kan rettes i Medusa-admin fra 2026-12-21 |
| Kasse og betaling | En ekte betaling. Kassen er bygget 2026-12-21 med testbetaling, og tillegg uten ny frakt 2026-12-22 |
| Søk | Semantisk søk er ønsket, og blir viktig (Marte 2026-12-19). Beskrevet i [semantisk-sok.md](semantisk-sok.md), ikke bygget |

Marte eier plattformen. Hun og Fjola registrerer seg selv.

## Skissen fra før

Skrevet før byggingen startet. Der den sier noe annet enn avsnittene over, gjelder avsnittene over. Særlig: art og sort er ikke lenger produktkategori og produkt, de ligger i plantebiblioteket, og produktet er bondens vare i et dropp.

### Byggeklosser

| Behov | Løsning |
|---|---|
| Produkter, pakker, lager, ordre, kunder | Medusa standard |
| Farge, høyde, blomstring | Egne felter på produkt, farge som filter i butikken |
| Slipp | Egen modell: navn, sendeuke, status (planlagt / kommer / åpent / pakkes / sendt). Se [slipp.md](slipp.md) |
| Plugg i slipp | Kobling mellom slipp og produktvariant, med «sluppet» eller «kommer» |
| Forhåndsbestilling | Alt som ligger i et åpent slipp er forhåndsbestilling. Lager = sum av batcher |
| Plan | Egen modell: kunde, slipp, variant, antall. E-post når sorten slippes. *Verifiser* om Medusas ønskeliste-oppskrift kan brukes |
| Ferdig pakke | Gruppe av ordrelinjer, én per sort, merket med pakken de hører til. Vises som én enhet for kunden. Se [slipp.md](slipp.md) |
| Art, sort og form | Art = produktkategori, sort = produkt, form = produktvariant (plugg, frø, plante, barrot). Adresser og QR i [blomster.md](blomster.md) |
| Varer utenom slipp | Frø går i vanlig handlekurv og sendes med en gang (bestemt 2026-12-11). Butikken får dermed to måter å handle på: brett per slipp og vanlig kurv. Se [fro.md](fro.md) |
| Batch og fordeling | Egen modul, se [batch-og-fordeling.md](batch-og-fordeling.md) |
| Blomsterbønder | Retning, ikke bygget. Bonde som egen modell med innlogging og rettigheter. Slipp har én ansvarlig bonde. Betalingen går til bondens eget Vipps-salgssted, så en egen Vipps-kobling må velge nøkler per slipp. Ingen ordresplitt og ingen utbetaling. Se [blomsterbonder.md](blomsterbonder.md) |
| Legg til i bestilling | Se under |

Medusa har en offisiell guide for forhåndsbestilling: <https://docs.medusajs.com/resources/how-to-tutorials/tutorials/preorder>. Vår variant er enklere fordi hele butikken går i slipp.

## Legg til i bestillingen

**Bygget 2026-12-22 etter måte A,** se [kasse.md](kasse.md), «Legg til på bestillingen». Det som heter «brett» under, ble `metadata.tillegg_til` på ordren, og fraktvalget heter «I pakken fra før». Måte B ble ikke valgt, fordi ordreendringen bekreftes før mellomlegget er betalt.

Kunden har en bestilling i et åpent slipp og vil legge til plugger uten ny frakt. To måter:

### A. Tilleggsordre på samme brett (anbefalt startpunkt)

Tillegget er en ny, vanlig ordre som kobles til den første. Vi innfører «brett» som grupperer en kundes ordre i et slipp. Har kunden et åpent brett, tilbys fraktvalget «Legges på brettet ditt» til 0 kr.

- Vanlig kasse og vanlig betaling. Alle betalingsmåter virker som ellers.
- Kunden ser ett brett i «Brettet mitt», selv om det er flere ordre bak.
- Pakkelisten vår må slå sammen ordre per brett.

### B. Endring av eksisterende ordre

Medusa har ordreendring innebygd: nye varer legges til ordren, og differansen betales på samme ordre ([dokumentasjon](https://docs.medusajs.com/resources/commerce-modules/order/edit)). Arbeidsflytene `orderEditAddNewItemWorkflow` og `confirmOrderEditRequestWorkflow` finnes.

- Én ordre, ryddigst for kunden.
- Funksjonen er laget for at butikken endrer ordren i admin. Vi må lage egen rute som lar kunden gjøre det selv, og egen betaling av differansen i butikken. *Verifiser.*
- Dokumentasjonen sier at nye varer krever fraktmetode. Om det kan hoppes over er ikke testet. *Verifiser.*

### Vurdering

A bruker standard kasse der pengene går, og legger det egne i gruppering og visning. B gir penere data, men mer egen kode rundt betaling. Start med A. Bytt til B hvis en liten test viser at kundestyrt ordreendring med betaling er grei å få til.

Uansett: slippet styrer alt. Når vi starter pakking, låses brettene.

## Ikke bestemt

- Betalingsløsning og om beløpet trekkes ved bestilling eller ved sending
- Fraktintegrasjon
- Hosting
- Butikkfront: Medusas Next.js-starter som utgangspunkt er det enkleste
