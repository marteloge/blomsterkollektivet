# Lokal og rask levering for Blomsterkollektivet: Wolt, foodora og alternativer

Research utført 21.12.2026. Alle sider er hentet denne dagen hvis ikke annet står.

Slik er påstandene merket:
- **[lest]**: Jeg har åpnet og lest kilden.
- **[API]**: Jeg har observert det direkte i Wolts offentlige forbruker-API (`restaurant-api.wolt.com` / `consumer-api.wolt.com`) den 21.12.2026. Dette er et øyeblikksbilde, ikke en avtale.
- **[søk]**: Fra søketreff eller sekundærkilde. Ikke kontrollert mot primærkilden.
- **[antakelse]**: Mitt eget regneanslag. Er ikke en pris fra noen leverandør.

Alle priser er i NOK og inkluderer mva, hvis ikke annet står.

---

## 0. Kort sagt: to helt forskjellige produkter

| | **Wolt som salgskanal (Marketplace)** | **Wolt Drive (bud som tjeneste)** |
|---|---|---|
| Hvem eier kunden og kassen | Wolt. Kunden bestiller i Wolt-appen | Vi. Kunden bestiller i vår kasse (Medusa) |
| Betaling | Wolt tar betalt fra kunden og trekker provisjon før utbetaling | Vi tar betalt. Wolt fakturerer oss per levering, én gang i måneden |
| Kostnad | Prosent av ordren | Fast pris per levering, avhengig av avstand |
| Passer for dropp (forhåndssalg) | Dårlig. Bygget for «nå» og levering innen ca. 30 min | Godt. Planlagt levering fra 60 min til 7 døgn frem |
| Kilde | [Markedsplass](https://merchant.wolt.com/no/nor/product/wolt-app) [lest] | [Wolt Drive](https://merchant.wolt.com/no/nor/wolt-drive) [lest] |

---

## 1. Wolt i Norge og Norden

### 1a. Wolt som markedsplass for blomster

**Blomster er en egen kategori.** Wolt har en egen side for blomsterbutikker. Den lover «levering av blomster og planter samme timen» og levering på ca. 30 min. Butikken kan også bruke egne bud. [lest] https://merchant.wolt.com/no/nor/business/flower-shop

**Hvem selger blomster på Wolt i Norge.** Dette er venues med `product_line = florist` i Wolts søk på «blomster». Søket er gjort fra sentrum i hver by. [API, 21.12.2026]

| By | Blomsteraktører på Wolt |
|---|---|
| Oslo | Tøyen Blomster, Snitt Blomster, Bonita Blomster, Blomsterenga, Torshov Torg Blomster, Flowertime – Blomsteratelier Oslo, Masi Bloom, Floral Oslo, **Floriss Paleet**, **Floriss Jar**, Grorud Blomster, Ski Blomster, Røa Blomster, Flow Oslo, FlowerPower |
| Bergen | Solstrand Blomster & Interiør, Toppe Blomster Arken, Blomsterforum, Blomsterlise Bergen, Raknes Juletresalg (3 sesongutsalg) |
| Trondheim | Lavendel Blomster (City Lade, Ranheim), Blomstertorget Trondheim, VL Juletresalg (St1 Moholt) |
| Stavanger/Sandnes | Østsiden Blomster, **Floriss** Tasta, Kvadrat, Jærhagen, Kilden |
| Kristiansand | Camillas Blomster Sandens, Camillas Blomsterdesign |
| Drammen-området | Blåveispiken Blomster, Opdahl Blomster, Rasmussen Blomster (Hokksund) |
| Hamar | Liljen Blomster |
| Tønsberg/Sandefjord | Rosegården Tønsberg, **Floriss** Hvaltorvet |
| Tromsø | Ingen blomsterbutikk funnet |

- **Mester Grønn** ble ikke funnet på Wolt. Jeg søkte på «Mester Grønn» fra Oslo, Bergen og Trondheim og fikk null Mester Grønn-venues. [API] Mester Grønn leverer selv med budbil, se punkt 5.
- **Interflora** finnes ikke som eget merke på Wolt. Floriss og Solstrand er Interflora-medlemmer og ligger på Wolt som egne butikker. Floriss sier selv at de er «medlem av Norges største formidlingstjeneste, Interflora». [lest] https://floriss.no/bestill-blomster.535408.no.html
- **Wolt Market selger egne blomster.** Wolt Market doblet blomstersalget på ett år. Leverandøren er MIMEA, og blomstene kommer fra Øst-Afrika og europeiske gartnere. Wolt Market finnes i Oslo, Trondheim, Bergen og Stavanger. Wolt har også «leveringsavtaler med lokale blomsterbutikker i mange norske byer». [lest, 10.02.2026] https://press.wolt.com/no-NO/261435-salget-av-ferske-blomster-blomstrer-hos-wolt-market/ Wolt er altså både kanal og konkurrent på blomster.
- **Det finnes sesong-venues og ateliervenues.** Juletresalg på bensinstasjoner (Raknes, VL Juletresalg) er egne Wolt-venues i kategorien florist. Det samme gjelder «Wolt Christmas Sentrum» og «Flowertime – Blomsteratelier», som lager buketter på bestilling. [API] Dette tyder på at et venue ikke må være en vanlig butikk. **Wolts formelle krav til venue er ikke publisert.** Det må spørres om.

**Provisjon og avgifter.** Ingen prosentsats er publisert av Wolt.
- Wolt tar en prosent av delsummen per ordre. Det finnes egne satser for levering med Wolt-bud, Wolt+-ordre (litt høyere, eller fast gebyr), takeaway (lavere) og nye utsendinger. I tillegg kan det komme et «plattformgebyr» og gebyr for forsinkelse eller manglende varer. [lest] https://merchant.wolt.com/no/nor/learning-center/wolt-merchant-fees-and-commissions
- Wolt sier at de ikke har «abonnements-, aktiverings- eller avbestillingsgebyrer», men at «et lite plattformgebyr» kan påløpe. Utbetaling skjer ukentlig, annenhver uke, månedlig eller hver 6. dag. [lest] https://merchant.wolt.com/no/nor
- Det er ingen gebyr for å bli med, og avtalen kan sies opp når som helst. Leveringsradius er «vanligvis opptil 4 km fra et sted, men det varierer etter by». [lest] https://merchant.wolt.com/no/nor/business/retailers
- En sekundærkilde (konkurrent til Wolt) oppgir 28–32 % provisjon for små restauranter, og en oppstartskostnad på 5 000–10 000 kr. Oppstartskostnaden strider mot Wolts egen side. [søk/sekundær] https://semeny.no/blog/Wolt-Foodora-og-alternativene-Hvor-betaler-restauranten-minst
- Konkurransetilsynet i Danmark konkluderte 26.08.2026 med at Wolt misbrukte dominerende stilling i Danmark. Wolt hadde en markedsandel på 70–80 % i 2024. Wolt brukte «snævre prisparitetsklausuler», der restauranten ikke fikk ha lavere pris i egen kanal enn på Wolt. Wolt sluttet med dette i DK i desember 2025. [lest] https://kfst.dk/media/gaadzn5q/20260826-wolts-misbrug-midlertidig-pdf.pdf **For oss:** Hvis bønder legges ut på Wolt, må vi sjekke om den norske avtalen har prisparitet.

**Hva kunden betaler på Wolt for en blomsterbutikk.** Eksempel: Tøyen Blomster, Oslo. [API]
- Basispris 25 kr. Distansetillegg i trinn på 5 kr, opptil +75 kr fra ca. 8 km. Ordre under 150 kr får småordretillegg.
- Leveringsområdet er et polygon 2–8,8 km fra butikken, i snitt 6,3 km.
- Estimert tid er 35–45 min. Leveringstid man–ons og lør 10:00–18:30, søn 11:30–17:30.
- Forhåndsbestilling krever minst 60 min frem i tid.
- Wolt+ for forbrukere koster 99 kr/mnd og gir gratis levering fra butikker over 200 kr innen 5 km. [lest] https://explore.wolt.com/no/nor/wolt-plus

**Kan en gård eller et hentested uten butikk være venue?** Det står ikke offentlig. Sesong- og atelier-venues finnes, se over. Men leveringsradius på 4–8 km gjør at en gård 10–60 km fra byen havner utenfor Wolts område [lest/API]. [antakelse] Gården kan derfor ikke selv være Wolt-venue med Wolt-bud. Den kan eventuelt bruke «Self-delivery», altså egne bud via Wolt-appen. [lest] https://merchant.wolt.com/no/nor/product/self-delivery

**Mange venues under én avtale?** Kjeder har mange venues: Floriss har minst 7, MENY flere titalls. [API] Wolt publiserer ikke vilkår for at én plattform kan samle mange selgere. [antakelse] På markedsplassen er venue-eier den som selger og får utbetaling. Hvis en hub selger varer fra flere bønder under ett venue, blir hubben selger eller kommisjonær. Det bryter med prinsippet om at bonden er juridisk selger.

### 1b. Wolt Drive: levering som tjeneste

**Hva det er.** Wolt Drive bruker Wolts bud på ordre fra vår egen nettbutikk eller app. Det kan være fullt white-label. Wolt Drive-ordre vises ikke i Wolt-appen. [lest] https://developer.wolt.com/docs/wolt-drive og https://merchant.wolt.com/en/swe/learning-center/wolt-drive-api

**Land.** Wolt Drive har egne salgssider for Norge [lest] https://merchant.wolt.com/no/nor/wolt-drive, Sverige [søk] https://merchant.wolt.com/sv/swe/wolt-drive, Finland [søk] https://merchant.wolt.com/sv/fin/wolt-drive og Danmark (svarer HTTP 200) https://merchant.wolt.com/en/dnk/wolt-drive.

En integrasjonspartner skriver at «Wolt Drive bruker samme leveringsoppsett som … Wolt-plattformen» i «de fleste større byene i Norge». [lest] https://www.nemtakeaway.no/integrasjon/ Drive-dekningen følger altså Wolts byer. Se listen i punkt 4.

**Radius.** Ingen fast radius er publisert.
- Dokumentasjonens eksempel på feilmelding sier at maksimal tillatt distanse er 8000 m. [lest] https://developer.wolt.com/docs/wolt-drive/error-handling
- POWER sitt Drive-oppsett: «innen 8 km fra butikken». [lest] https://www.power.no/kundeservice/levering-og-montering/wolt-levering/
- Hentestedet må ligge innenfor Wolts område. Ellers kommer feilen `PICKUP_OUTSIDE_DELIVERY_AREA`. [lest, feilkodelisten over]

**Pris og prisstruktur.**
- Wolt Drive har ingen provisjon. Vi betaler bare for fullførte leveringer og får én faktura i måneden. Vi bestemmer selv hva kunden skal betale. [lest] https://merchant.wolt.com/no/nor/wolt-drive
- API-et gir pris og ETA før bestilling. Prisen «er basert på avstand», er «basert på merchantens kontrakt» og «inkluderer lokal mva». Den skal ikke hardkodes. [lest] https://developer.wolt.com/docs/wolt-drive og https://merchant.wolt.com/en/swe/learning-center/wolt-drive-api
- Mulige tillegg: stor eller tung levering, kontant, sen kansellering og tips. [lest, samme kilder] Wolt Drive Web har valget «Stor eller tung levering». [lest] https://merchant.wolt.com/no/nor/learning-center/wolt-drive-web
- **Ingen NOK-pris er publisert.** Jeg søkte på norsk, svensk og finsk og leste Wolt, NemTakeAway, Weorder/Shopbox, ninito og POWER. Ingen oppgir en krone-pris.
- Indisier:
  - Spindl (Estland) oppgir «€5,50 grunnpris + €0,70/km, kun innenfor 2 km». Land og dato er uklart. [lest, sekundær] https://www.spindl.app/no/wolt-drive-calculator
  - ninito bruker 79 kr per bud som *eksempel* i en kalkulator. ninito har «fremforhandlede leveringspriser» i NO, SE og DK. [lest, eksempelverdi, ikke prisliste] https://ninito.com/produkter/direktelevering

**Pakkestørrelse og vekt.**
- API-et tar inn vekt (g) og bredde, høyde og dybde (cm) per pakke. Pakkedata gir mer presis pris. [lest] https://developer.wolt.com/docs/wolt-drive/endpoints
- Wolt har ingen publisert maksgrense.
- POWER sitt oppsett: 100 × 80 × 50 cm og 20 kg til sammen. [lest] https://www.power.no/kundeservice/levering-og-montering/wolt-levering/

**Hentetid og planlagt levering.**
- ASAP betyr levering innen under 1 time.
- Planlagt levering bruker `scheduled_dropoff_time` fra 60 min til 168 t (7 døgn) frem. Wolt beregner hentetidspunktet ut fra dette.
- Første optimaliserte hente-ETA kommer 30–60 sek etter at ordren er opprettet.
- Kansellering er mulig til budet starter hentingen. [lest] https://developer.wolt.com/docs/wolt-drive

**API.**
- **Venueful** (`shipment-promises`, `deliveries`, `available-venues`): Hentestedene er satt opp på forhånd hos Wolt. Anbefalt ved middels til stort volum per sted.
- **Venueless** (`delivery-fee`, `delivery-order`): Vi sender full henteadresse i hvert kall, og Wolt lager et engangs hentested. Anbefalt for «mange steder med lite volum (under 5 per dag)». Må avklares med Wolt først. Begge kan kombineres.
- Webhooks ligger på merchant-nivå: én webhook for alle steder. Payload er JWT signert med vår `client_secret`.
- Sporingslenke, SMS, PIN-overlevering og ID-sjekk er tilgjengelig. Test-miljø følger med.
- [lest] https://developer.wolt.com/docs/wolt-drive og https://developer.wolt.com/docs/wolt-drive/endpoints

**Avtale og volum.**
- Vi må ha avtale med det lokale Drive-teamet og få credentials.
- Det er ingen publisert minimumsvolum. Weorder skriver «Ingen bindingstid og ingen abonnementspris». [lest] https://page.shopbox.com/no/weorder-wolt-drive
- Wolt Drive Web: «Ingen integrasjon, koding eller forpliktelser». Kontoen settes opp av det lokale teamet, og leveringen bestilles i nettleseren (drive.wolt.com). [lest] https://merchant.wolt.com/no/nor/learning-center/wolt-drive-web

**Mange hentesteder under én merchant?** Ja.
- «Én lokasjon eller flere titalls». [lest] https://merchant.wolt.com/no/nor/wolt-drive
- Venueless er laget for mange steder med lavt volum, og webhooks dekker alle steder. [lest] https://developer.wolt.com/docs/wolt-drive

**Eksempler i Norge.** Boots Apotek har en pilot med 9 butikker i Oslo og Bærum, med levering «vanligvis innen to timer». POWER og Godt Brød bruker også Drive. [lest, 20.10.2026] https://press.wolt.com/no-NO/273568-wolt-skal-levere-for-boots-apotek-tilbyr-na-kvikklevering-til-nettkunder

### 1c. Wolt Market, Wolt+ og Wolt Ads

- **Wolt Market** er Wolts egne mørkebutikker, med blomster fra MIMEA. Finnes i Oslo, Trondheim, Bergen og Stavanger. Er en konkurrent, ikke en kanal for oss. [lest] (lenke i 1a)
- **Wolt+ for merchants** har ingen fast kostnad. Wolt+-ordre får egen serviceavgift eller provisjon. [lest] https://merchant.wolt.com/no/nor/solution/wolt-plus Forbrukerprisen er 99 kr/mnd. [lest] https://explore.wolt.com/no/nor/wolt-plus
- **Wolt Ads** er annonser i Wolt-appen og utenfor (Meta, TikTok). Man betaler når kunden bestiller. Det er bare aktuelt hvis vi selger *på* Wolt. [lest] https://merchant.wolt.com/no/nor/wolt-ads

### 1d. DoorDash-eierskapet

- DoorDash fullførte kjøpet av Wolt 31.05/01.06.2022. [lest-søk] https://ir.doordash.com/news/news-details/2022/DoorDash-Completes-Acquisition-of-Wolt
- Wolt sier selv at DoorDash er i 32 land, at Wolt driver 28 av dem, og at Wolt i Norge finnes i «nærmere 60 byer». [lest] (Boots-pressemeldingen over)
- DoorDash kjøpte også Deliveroo. Transaksjonen var gjennomført 02.10.2025. [søk] https://www.sec.gov/Archives/edgar/data/1792789/000179278925000020/dash-20250930.htm
- Hva det betyr [antakelse]:
  - Wolt er en kapitalsterk og stabil leverandør.
  - Wolt-sidene lenker til DoorDash IR. Retningen settes globalt, og Wolt kan bli dyrere når konkurransen er svak.
  - I Danmark har Just Eat og foodora forlatt markedet. Wolt er funnet dominerende, se KFST over. Uber Eats kom inn i april 2026. [lest, KFST]
  - Avhengighet av én budleverandør er en risiko. Integrasjonen bør derfor lages leverandørnøytral, med tanke på foodora GO og Uber Direct.

---

## 2. foodora

**Land.**
- foodora driver i dag i Sverige, Norge, Ungarn, Østerrike og Tsjekkia. [lest] https://www.foodora.com/local-markets/
- **Danmark:** lagt ned i 2024. [søk] https://www.bt.dk/dagligvarer/fredag-lukker-foodora-helt-i-danmark--kunder-sendes-videre-til-konkurrent KFST bekrefter at foodora har forlatt det danske markedet. [lest] (KFST-lenken over)
- **Finland:** avviklet ifølge DetailWatch 13.02.2026. Jeg fikk bare lest ingressen, artikkelen er bak betalingsmur. [lest-delvis] https://detailwatch.dk/nyheder/dagligvarer/article19018999.ece foodora.fi videresender til foodora.com. [lest, HTTP-redirect]

**foodora Norge, byer.** Listen ligger i punkt 4. [lest] https://www.foodora.no/city

**Blomster på foodora i Norge.**
- Snitt Blomster (Oslo, Harbitz Blomster AS): 69 kr levering, 150 kr minimum, 6,5 % serviceavgift (min. 10,50 kr). Bukett koster 250–1 895 kr. [lest] https://www.foodora.no/shop/uqhr/snitt-blomster
- Solstrand Blomster & Interiør, Bergen. [søk] https://www.foodora.no/shop/gs9k/solstrand-blomster-and-interior
- Jeg har ikke fått en fullstendig liste. foodora-siden krever adresse.

**Vilkår og provisjon.** Ingen sats er publisert. Sekundærkilde: 28–30 %. [søk/sekundær] https://semeny.no/blog/Wolt-Foodora-og-alternativene-Hvor-betaler-restauranten-minst Partnervilkår: https://www.foodora.no/contents/terms-and-conditions-partners.htm (ikke lest i detalj).

**foodora GO, foodoras levering som tjeneste.** Det finnes.
- Bud kan bestilles på web (go.foodora.no). Varen må passe i leveringsbagen og veie maks 5 kg. [lest] https://go.foodora.no/
- Det finnes et API, «On Demand Rider API» fra Delivery Hero. Det har egne produksjons-endepunkter for **Norge** (`foodorago-api-eun1.deliveryhero.io/no`) og **Sverige** (`/se`).
  - API-et har estimat for pris og tid, ordre, kansellering, budposisjon, bevis for henting og levering, og callbacks.
  - Flere «outlets» (hentesteder) kan ligge under én klient. [lest] https://on-demand-rider-docs.deliveryhero.io/
- Pris er ikke publisert.
- 5 kg er stramt for brett med pluggplanter, men greit for buketter. [antakelse]

---

## 3. Andre leveringstjenester på forespørsel

| Tjeneste | Status Norden | Pris | API / bestilling | Egnet for oss? | Kilde |
|---|---|---|---|---|---|
| **Uber Direct** | **Ikke i Norge** («coming soon») [lest]. DK: «endnu ikke tilgængeligt» [søk]. SE: egen prisside finnes [lest]. Uber Eats kom til FI i 2026 [søk] | Per levering, varierer med avstand, hastighet og integrasjon. Ingen tall. Marketplace SE: 30 % / 16 % og 3 500 SEK aktivering [lest] | API, dashboard, partnere. Under 2 t, samme dag, eller planlagt opptil 30 dager. Vanligvis 5–8 km. Pakker opptil kofferstørrelse og 50 lb [lest] | Ikke i NO nå. Aktuelt for SE senere | https://merchants.ubereats.com/no/en/services/uber-direct/ · https://merchants.ubereats.com/se/en/pricing/ · https://merchants.ubereats.com/dk/da/services/uber-direct/ · https://yle.fi/a/74-20223606 |
| **foodora GO** | NO, SE [lest] | Ikke publisert | Web og API (se punkt 2) | Ja, som alternativ til Wolt Drive for buketter. Maks 5 kg | https://go.foodora.no/ |
| **Porterbuddy** (Instabee) | Stor-Oslo, Østfold, Vestfold, Bergen, Trondheim, Stavanger, Kristiansand. Ca. 2,8 mill. husstander [lest] | Settes av nettbutikken. Kundepris ikke lest | Avtale med nettbutikk. Samme kveld eller neste dag | Mulig for dropp med kveldslevering. Krever avtale og innlevering i terminal | https://porterbuddy.com/about-us |
| **Instabox / Budbee** (Instabee) | Instabox har norsk side [lest]. budbee.com/no gir 404 [lest] | Ikke funnet | Nettbutikkavtale | Pakkenettverk, ikke bud på forespørsel | https://instabox.com/no-NO |
| **Bring bud (Posten Bring)** | Hele Oslo, i tillegg til andre byer [lest] | «Varierer med vekt, volum og avstand». Pris gis ved booking | Premium (direkte), Standard (innen 3 t), Economy (før 16:00). Booking i Glow, Mybring eller tlf 04050 | Ja, som reserve. Dyrt per stopp | https://www.bring.no/tjenester/bud-og-ekspress/bud/oslo |
| **Typisk budbilpris Oslo** | – | 230–400 kr eks. mva standard (3–6 t). 470–560 kr eks. mva direkte. 27–45 kr/km utenfor by [søk/sekundær] | – | Referanse | https://lastet.no/frakt/ressurser/budbil-pris |
| **Jetpak** | Norden, Europa [lest] | Ikke publisert. Forsikring 1 % (min. 100 kr) [lest] | «Samme by … innen 60 minutter» [lest] | For dyrt for ordre på 300–900 kr [antakelse] | https://jetpak.com/no/ |
| **Bolt (Bolt Food)** | Bolt Food i Norge [søk] | – | Ikke funnet noen leveranse-API eller «Drive»-tjeneste for tredjepart i Norge | Nei | https://bolt.eu/no-no/food/merchant |
| **Tiptapp** | UK, DE, PT, SE, AT. **Ikke Norge** [lest]. Bedrift kun Stockholm [lest] | Brukeren setter pris | App, ikke API | Nei i NO | https://tiptapp.com/en-gb/home/ |
| **Nimber** | **Nedlagt** høsten 2023 [søk] | – | – | Nei | https://www.digi.no/artikler/nimber-legger-ned-tapt-avtale-ble-spikeren-i-kista/537100 |
| **Frava** (ligner Nimber) | Norge [lest, tittel] | Sjåfører gir bud | Markedsplass | For lite forutsigbart | https://frava.no/ |
| **Airmee** | Sverige, når 70 % av befolkningen. Hjem, skap, ekspress [lest] | Ikke publisert | Nettbutikkavtale | Aktuelt i SE senere | https://www.airmee.com/ |
| **Gordon** (Early Bird-segmentet) | SE, NO, DK, FI. Temperaturstyrt. **Egen løsning for «Blommor och växter»** [lest] | Ikke publisert | Plattform og API | Interessant for planlagte dropp og kjede i Norden. Ikke for «i dag» | https://gordondelivery.com/ovrigt/ |
| **Early Bird** | Ikke kontrollert (earlybird.se svarte ikke) | – | – | – | – |
| **Helthjem ekspress** | Ikke kontrollert (helthjem.no blokkerte forespørselen, HTTP 403) | – | – | – | https://www.helthjem.no/ |
| **Svosj** (sykkelbud) | svosj.no er nå en rabattkodeside [lest]. Ikke funnet som budtjeneste | – | – | Nei | https://svosj.no/ |
| **Pedal** | pedal.no har ikke noe innhold [lest] | – | – | Ikke funnet | https://pedal.no/ |
| **Best Transport** | best.no videresender til Norconsult [lest]. Fant ikke riktig domene | – | – | Ikke funnet | – |

---

## 4. Dekningskart mot gårder

### Wolt i Norge
Wolt har 63 områder. Liste fra wolt.com, lest 21.12.2026. https://wolt.com/nb/nor

Alta, Arendal, Asker og Sandvika, Askøy, Bergen, Bergen Sør, Biri, Bjørkelangen, Bodø, Brumunddal, Drammen, Eiker, Elverum, Follo, Fredrikstad, Gjøvik og Raufoss, Grimstad, Halden, Hamar, Harstad, Haugesund, Horten, Hønefoss, Indre Østfold, Jessheim, Klepp og Bryne, Kongsberg, Kongsvinger, Kopervik, Kristiansand, Kristiansund, Larvik, Levanger og Verdal, Lillehammer, Lillesand, Lillestrøm, Løvstad, Mandal, Molde, Mosjøen, Moss, Narvik, Nesodden, Orkanger, Oslo, Oslo Lufthavn, Porsgrunn og Skien, Sandefjord, Sandnes, Sarpsborg, Stavanger, Steinkjer, Stjørdal, Stord, Tromsø, Trondheim, Tønsberg, Vestby, Ytre Enebakk, Ålesund, Øvre Romerike.

Til sammenligning: Sverige 45, Danmark ca. 70 og Finland over 100 områder (lenkeliste fra wolt.com/en/swe, /dnk og /fin). [lest, telling av lenker] Wolt sier selv «nærmere 60 byer» i Norge. [lest]

### foodora i Norge
Liste fra foodora.no/city, lest 21.12.2026. https://www.foodora.no/city

- **De 12 mest bestilte byene:** Bærum, Bergen, Drammen, Fredrikstad, Jessheim, Kristiansand, Lillestrøm, Oslo, Sandnes, Stavanger, Tønsberg, Trondheim.
- **Øvrige byer:** Ålesund, Arendal, Ås, Åsane, Asker, Askim, Bodø, Brumunddal, Bryne, Drøbak, Eidsvoll, Elverum, Førde, Grimstad, Halden, Hamar, Harstad, Haugesund, Heimdal, Holmestrand, Hønefoss, Horten, Kolbotn, Kongsberg, Kongsvinger, Larvik, Lillehammer, Lørenskog, Mo i Rana, Molde, Moss, Mysen, Nesttun, Nittedal-Hakadal, Notodden, Oppegård, Porsgrunn, Sandefjord, Sarpsborg, Ski, Skien, Søgne, Tromsø, Vennesla, Vinterbro.

### Hvor langt ut henter og leverer de?
- **Wolt markedsplass:** «vanligvis opptil 4 km» fra stedet. [lest] For Tøyen Blomster er leveringspolygonet 2–8,8 km. [API]
- **Wolt Drive:** feilmeldingseksemplet sier 8 km maks. POWER bruker 8 km. Henting må skje innenfor Wolts område. [lest]
- **Uber Direct:** vanligvis 5–8 km. [lest]

**Konklusjon for gårder 10–60 km fra byen** [antakelse, basert på tallene over]:
- Gården ligger nesten alltid utenfor både hente- og leveringsområdet. Wolt og foodora kan derfor ikke hente på gården.
- Unntaket er gårder nær de små Wolt-områdene i listen (f.eks. Biri, Bjørkelangen, Ytre Enebakk, Løvstad, Klepp og Bryne). Det må sjekkes adresse for adresse med `delivery-fee` (venueless).

### Det som gjør det mulig: en hub i byen
- **Modell:** Bonden kjører til en hub i byen én gang på dropp-dagen, eller bruker en eksisterende tur. Fra hubben bestilles Wolt Drive, planlagt eller ASAP.
- **Hvem kan være hub:**
  - en blomsterbutikk som allerede er på Wolt (se 1a)
  - en kafé eller gårdsbutikk i byen
  - et lager eller et kjølerom
  - et pakkeskap eller kjøleskap til selvhenting
  - en markedsbod på dropp-dagen
- **Flere bønder kan bruke samme hub.** Wolt Drive støtter mange hentesteder per merchant. Venueless passer for steder med under 5 ordre per dag. [lest]
- **Hubben kan også være et hentested** der kunden henter selv, uten budkostnad.

---

## 5. Hvordan blomsteraktører gjør det i dag

| Aktør | Modell | Leveringspris til kunde | Typisk ordre | Kilde |
|---|---|---|---|---|
| **Interflora** (Floriss m.fl.) | Formidlingsnettverk. Lokal butikk binder og leverer med eget bud | Fra 175 kr «frakt og omkostninger» ved ordinær levering. Tidspunkt-levering koster ekstra. Ny utkjøring 125 kr. «Hente selv» er gratis. Ingen levering søn- og helligdag [lest] | Bukett fra 499 kr [lest] | https://www.interflora.no/om-oss/kjopsbetingelser |
| Interflora-provisjon mellom butikker | Ikke funnet offentlig | – | – | Søkte på interflora.no og i medlemsbutikkenes vilkår |
| **Mester Grønn** | Egen kjede, 156–157 butikker [søk], egen budbil | Prisen beregnes per postnummer. Samme dag ved bestilling innen 13:00 på hverdager. Levering ettermiddag eller kveld, med SMS-ETA. Kan ikke velge tidspunkt [lest]. «Fra 150 kr» og ekspress 420 kr [søk, ikke kontrollert] | Buketter 300–755 kr [lest] | https://www.mestergronn.no/mg/blomster-levert-pa-doren.html · https://www.mestergronn.no/mg/blomster/buketter |
| Mester Grønn på Wolt | Ikke funnet [API] | – | – | – |
| **Floriss** | Interflora-medlem. Egne bud man–lør. Også på Wolt [lest/API] | Via Interflora-vilkår | Fra 299–598 kr [lest] | https://floriss.no/bestill-blomster.535408.no.html |
| **Euroflorist** | Nettformidler med florister. «Levering samme dag i mange norske byer» [lest] | Ikke vist på forsiden | Fra 429–1 249 kr [lest] | https://www.euroflorist.no/ |
| **Blomsterbutikk på Wolt** | Selger i appen, Wolt-bud | 25–100 kr i eksempelet over [API] | – | punkt 1a |
| **Blomsterbutikk på foodora** | Selger i appen | 69 kr + 6,5 % service [lest] | 250–1 895 kr [lest] | punkt 2 |
| **Wolt Market** | Egen mørkebutikk, MIMEA-blomster, flatpakket | Som Wolt | – | punkt 1a |
| **Bloom & Wild / Bloomon** | Postkasseblomster i knopp, levert av Royal Mail. Abonnement. Bloom & Wild kjøpte Bloomon i 2021 | «Free next-day delivery». Fra £19 [søk] | ca. £20–37 [søk] | https://www.bloomandwild.com/best-flower-delivery · https://aiph.org/floraculture/news/letterbox-flower-company-bloom-wild-acquires-dutch-rival-bloomon/ |
| **Sverige, Danmark, Finland på Wolt** | Mange uavhengige blomsterbutikker. Blant de første 100 treffene var det 36 florister i Stockholm, 59 i København og 45 i Helsingfors. Eksempel: «Bunchery by Blomrum» har 3 venues i Stockholm, en blomsterkonsept-kjede med flere hentesteder [API] | – | – | Wolts søk, 21.12.2026 |

**Typisk ordreverdi** [antakelse fra prislistene over]: 300–800 kr for en gavebukett. Det passer med vår ordre på 300–900 kr. Kunden er vant til å betale **150–175 kr** i levering hos florist, og **25–100 kr** i Wolt-/foodora-appen.

---

## 6. Skisse til tjeneste

### Produkter
1. **«Hent på gården»**: gratis. Gården oppgir et hentevindu på dropp-dagen. Ingen kostnad for oss.
2. **«Hent i byen» (hub)**: gratis eller 29 kr. Bonden leverer til hubben, og kunden henter selv i et tidsvindu.
3. **«Levert på dropp-dagen» / «Levert i dag»**: Wolt Drive fra hubben, planlagt i et 1-timesvindu. Kunden velger vindu i kassen. Pris settes av oss.

### Hvem bestiller budet
- Vår kasse (Medusa) gjør kallene. Ingen manuell booking, bortsett fra i piloten.
- **I kassen:** kall `delivery-fee` (venueless) eller `shipment-promises` (venueful per hub). Da vet vi om adressen kan få levering, hva det koster og når det kan komme. Kunden ser vår pris og velger vindu.
- **På dropp-dagen, når hubben har mottatt varene:** kall `delivery-order` / `deliveries` med `scheduled_dropoff_time`, pakkedata og `merchant_order_reference_id`.
- **Status:** webhooks oppdaterer ordren. Wolt sender SMS med sporingslenke. [lest, API-dok]
- **Kontrakten:** Blomsterkollektivet er Drive-merchant. Det er én avtale, én webhook og mange hentesteder. Wolt fakturerer oss månedlig, inkl. mva. [lest]
- **Leveringsgebyret er vår egen tjeneste til kunden.** Det er ikke en del av bondens varesalg. Betalingsflyt og mva for gebyret må sees sammen med betalingsnotatet.

### Kostnad per levering
Wolt Drive-prisen er ukjent, se 1b. Derfor regner jeg med tre scenarier. Alle tall er antakelser unntatt kilometersatsen.

| Post | Lav | Middels | Høy | Grunnlag |
|---|---|---|---|---|
| Wolt Drive per levering (inkl. mva) | 79 | 109 | 149 | [antakelse]. Ankre: Wolt-appens 25–100 kr for blomsterbutikk [API], €5,50–6,90 i Spindl [sekundær], 79 kr i ninitos eksempel |
| Bonde → hub, 2 × 40 km × 3,50 kr/km = 280 kr, fordelt på 20 / 15 / 10 ordre | 14 | 19 | 28 | 3,50 kr/km [lest] https://www.skatteetaten.no/satser/bilgodtgjorelse-kilometergodtgjorelse/. Antall ordre er antakelse |
| Hub-håndtering (vederlag til butikk eller kafé) | 0 | 15 | 25 | [antakelse] |
| Emballasje (vannrør, eske eller pose) | 10 | 15 | 20 | [antakelse] |
| **Sum kostnad per levering** | **103** | **158** | **222** | |

**Hva kunden kan betale:**
- Florist: fra 150–175 kr [lest/søk].
- Wolt/foodora-appen: 25–100 kr, ofte med service- eller småordretillegg [API/lest].
- **Forslag:** 149 kr for «Levert på dropp-dagen» og 199 kr for «Levert i dag (ASAP)» [antakelse].

**Dekningsbidrag per levering ved 149 kr fra kunden:**
- Lav: +46 kr
- Middels: −9 kr
- Høy: −73 kr

**Regel for break-even** [antakelse]: Wolt Drive-pris pluss ca. 45–60 kr i eget håndteringsledd må være ≤ kundepris. Ved 149 kr må Drive-prisen være **≤ ca. 90–100 kr**. Det er det viktigste spørsmålet til Wolt.

**Alternativ: bonden kjører rute selv på dropp-dagen** [antakelse]
- 15 stopp, 60 km og 3 timer. Det gir 210 kr i bil (3,50 kr/km) + 900 kr i tid (300 kr/t) = 1 110 kr.
- Det blir ca. **74 kr per stopp**, uten budavtale.
- Det er billigere enn Wolt når ordrene ligger tett. Men det er ikke «i dag», og ikke skalerbart.

### Inkludert i Premium eller betalt per levering?
**Anbefaling: pris per levering, betalt av kunden.** Premium (3 490 kr/år) gir:
- tilgang til hub og Drive
- mulighet til å subsidiere kundens gebyr, f.eks. ned til 99 kr

Hvorfor ikke inkludere ubegrensede leveringer i Premium: 20 leveringer subsidiert med 50 kr koster 1 000 kr. Hvis vi inkluderer budkostnaden, blir marginen på Premium negativ ved middels volum. [antakelse]

### Minste levedyktige pilot (én by, én hub)
- **By:** Oslo. Der er Wolt tettest, 15 florister er på Wolt, Wolt Market finnes og Boots-piloten viser at Drive brukes. [API/lest]
- **Hub:** én partner i indre øst eller sentrum, f.eks. en blomsterbutikk eller kafé på Wolt. 2–3 bønder innen ca. 40 km leverer dit kl. 10 på dropp-dagen.
- **Teknikk i fase 1: Wolt Drive Web, uten integrasjon.** Hubben bestiller hver levering i nettleseren på drive.wolt.com. Det har ingen bindingstid [lest]. Kassen tilbyr bare levering innen et forhåndsdefinert område (postnumre innen ca. 6–8 km fra hubben), med fast pris.
- **Omfang:** 2 dropp og 50–150 leveringer over 4–6 uker. Gjerne rundt morsdag, som er en topp i blomstersalget [lest, Wolt Market-saken].
- **Mål å måle:**
  - faktisk Drive-pris per levering (fra fakturaen)
  - andel kunder som velger levering
  - skader og reklamasjoner på buketter og plugger
  - hub-tid per ordre
- **Fase 2:** bygg venueless-integrasjon i Medusa (`delivery-fee` → `delivery-order` + webhooks). Lag den bak et leverandørnøytralt grensesnitt, så vi kan legge til foodora GO (NO/SE) og Uber Direct (SE) senere.

---

## Det viktigste

1. **Wolt Drive er riktig produkt. Wolt som markedsplass er det ikke.** Drive har ingen provisjon, fast pris per levering, vår egen kasse, white-label, planlagt levering 60 min–7 døgn frem, mange hentesteder per avtale og venueless for lavt volum. [lest]
2. **Ingen offentlig NOK-pris for Wolt Drive.** Prisen er kontraktsbasert, avhenger av avstand, inkluderer mva og faktureres månedlig. Den må spørres om. [lest]
3. **Gårder 10–60 km ut ligger utenfor området.** Wolt leverer vanligvis innen 4 km fra stedet (opptil ca. 8 km), og henting må skje innenfor Wolts område. En hub i byen er nødvendig. [lest/API]
4. Wolt dekker 63 områder i Norge og foodora ca. 58. Begge er sterkest i Oslo, Bergen, Trondheim, Stavanger og Kristiansand. [lest]
5. Wolt har mange uavhengige blomsterbutikker, Floriss og egne Wolt Market-blomster. **Mester Grønn er ikke på Wolt.** Interflora er bare til stede gjennom medlemmer. [API/lest]
6. **foodora har forlatt Danmark og Finland.** foodora GO (bud med API) finnes i NO og SE, med maks 5 kg. [lest]
7. **Uber Direct finnes ikke i Norge ennå.** Nimber er nedlagt. Tiptapp er ikke i Norge. Porterbuddy dekker byene, men er en nettbutikkavtale med kveldslevering. [lest/søk]
8. Kunder betaler i dag **150–175 kr** for floristlevering og **25–100 kr** i leveringsappene. 149 kr for «Levert på dropp-dagen» er realistisk. [lest/API]
9. **Økonomien går i pluss bare hvis Drive-prisen er ≤ ca. 90–100 kr.** Det gjelder med 149 kr fra kunden og ca. 50 kr i eget hub- og håndteringsledd. [antakelse]
10. **Konkurranserisiko:** Wolt er funnet dominerende i Danmark og brukte prisparitet. Wolt Market selger blomster selv. Integrasjonen bør være leverandørnøytral. [lest]

## Anbefaling for Blomsterkollektivet

1. **Nå (ingen kode):** Hovedløsningen er «Hent på gården» og «Hent i byen (hub)». Det dekker dropp-modellen billigst og passer der kunden uansett venter uker.
2. **Pilot (vår, med morsdag som test):** Be Wolt Drive Norge om tilbud og avtale. Spør spesielt om pris per levering og om venueless. Ta én hub i Oslo og bruk **Wolt Drive Web** manuelt, med fast kundepris 149 kr innen definerte postnumre. Mål faktisk kostnad.
3. **Etter piloten:** Bygg venueless-integrasjon i Medusa bak et leverandørnøytralt grensesnitt. Tilby «Levert på dropp-dagen» som tillegg per levering. Premium kan subsidiere, men leveringer er ikke inkludert.
4. **Ikke legg bøndene ut på Wolt-markedsplassen.** Grunnene:
   - Provisjon på 28–32 % [sekundær] mot vår modell på 2–4 %.
   - Wolt eier kunden.
   - Mulig prisparitet.
   - Wolt selger blomster selv.
   - Venue-eieren blir selger, som bryter med prinsippet om bonden som juridisk selger.
   - Kan revurderes senere for en hub som selger snittblomster i høysesong.
5. **Norden senere:** Wolt Drive finnes i SE, DK og FI. Sverige har også foodora GO, Uber Direct og Airmee. Gordon er aktuell for planlagte, kjølte blomsterflyter i hele Norden.

## Usikkert / må spørres leverandøren om

- **Wolt Drive Norge:**
  - Pris per levering i NOK for 0–8 km. Tillegg for stor eller tung levering og for planlagt levering.
  - Minimumsvolum, oppstartsgebyr, bindingstid.
  - Om venueless er tilgjengelig i Norge for en plattform med mange små hentesteder.
  - Om pickup kan være en gård eller et hentested uten butikk.
  - Maks størrelse og vekt (brett med plugger).
  - Om bud har kjølebag eller kan frakte vann i vase.
  - Leveringstider (helg, kveld).
  - Kanselleringsgebyr.
  - Om Blomsterkollektivet kan være merchant på vegne av flere bønder.
- **Wolt markedsplass:** provisjonssats for florist, krav til venue, maks forhåndsbestilling i dager, og om norske avtaler har prisparitetsklausul.
- **foodora GO:** pris, byer, om API-et er åpent for en plattform som oss, og om 5 kg-grensen er absolutt.
- **Uber Direct:** når det kommer til Norge. Pris i Sverige.
- **Porterbuddy:** om de tar små avsendere og innlevering fra hub, og pris per pakke.
- **Gordon:** pris og minimumsvolum for blomster- og planteflyt i Norge.
- **Interflora:** formidlingsprovisjon mellom butikker. Ikke funnet.
- **Mester Grønn:** gjeldende leveringspris. Bare søketreff («fra 150 kr», ekspress 420 kr).
- **Helthjem, Early Bird og Best Transport:** ikke kontrollert, sidene var utilgjengelige eller feil domene.
- **foodora Finland:** bare ingress lest. Danmark-nedleggelsen er bekreftet av KFST.

## Kildeliste

**Wolt (primær)**
- https://developer.wolt.com/docs/wolt-drive
- https://developer.wolt.com/docs/wolt-drive/endpoints
- https://developer.wolt.com/docs/wolt-drive/error-handling
- https://developer.wolt.com/integration-partners
- https://merchant.wolt.com/no/nor/wolt-drive
- https://merchant.wolt.com/no/nor/learning-center/wolt-drive-web
- https://merchant.wolt.com/en/swe/learning-center/wolt-drive-api
- https://merchant.wolt.com/sv/swe/wolt-drive
- https://merchant.wolt.com/sv/fin/wolt-drive
- https://merchant.wolt.com/en/dnk/wolt-drive
- https://merchant.wolt.com/no/nor
- https://merchant.wolt.com/no/nor/business/flower-shop
- https://merchant.wolt.com/no/nor/business/retailers
- https://merchant.wolt.com/no/nor/product/wolt-app
- https://merchant.wolt.com/no/nor/product/self-delivery
- https://merchant.wolt.com/no/nor/learning-center/wolt-merchant-fees-and-commissions
- https://merchant.wolt.com/no/nor/solution/wolt-plus
- https://merchant.wolt.com/no/nor/wolt-ads
- https://explore.wolt.com/no/nor/wolt-plus
- https://wolt.com/nb/nor
- https://wolt.com/en/swe
- https://wolt.com/en/dnk
- https://wolt.com/en/fin
- https://press.wolt.com/no-NO/261435-salget-av-ferske-blomster-blomstrer-hos-wolt-market/
- https://press.wolt.com/no-NO/273568-wolt-skal-levere-for-boots-apotek-tilbyr-na-kvikklevering-til-nettkunder
- Wolts offentlige forbruker-API: `restaurant-api.wolt.com/v1/pages/search` og `consumer-api.wolt.com/order-xp/web/v1/venue/slug/toyen-blomster/dynamic/` (observert 21.12.2026)

**DoorDash og konkurranse**
- https://ir.doordash.com/news/news-details/2022/DoorDash-Completes-Acquisition-of-Wolt
- https://www.sec.gov/Archives/edgar/data/1792789/000179278925000020/dash-20250930.htm
- https://kfst.dk/media/gaadzn5q/20260826-wolts-misbrug-midlertidig-pdf.pdf

**foodora**
- https://www.foodora.com/local-markets/
- https://www.foodora.no/city
- https://www.foodora.no/shop/uqhr/snitt-blomster
- https://www.foodora.no/shop/gs9k/solstrand-blomster-and-interior
- https://go.foodora.no/
- https://on-demand-rider-docs.deliveryhero.io/
- https://detailwatch.dk/nyheder/dagligvarer/article19018999.ece
- https://www.bt.dk/dagligvarer/fredag-lukker-foodora-helt-i-danmark--kunder-sendes-videre-til-konkurrent

**Andre leverandører**
- https://merchants.ubereats.com/no/en/services/uber-direct/
- https://merchants.ubereats.com/se/en/pricing/
- https://merchants.ubereats.com/dk/da/services/uber-direct/
- https://yle.fi/a/74-20223606
- https://porterbuddy.com/about-us
- https://instabox.com/no-NO
- https://www.bring.no/tjenester/bud-og-ekspress/bud/oslo
- https://jetpak.com/no/
- https://tiptapp.com/en-gb/home/
- https://www.digi.no/artikler/nimber-legger-ned-tapt-avtale-ble-spikeren-i-kista/537100
- https://frava.no/
- https://www.airmee.com/
- https://gordondelivery.com/ovrigt/
- https://bolt.eu/no-no/food/merchant
- https://svosj.no/
- https://pedal.no/

**Integrasjonspartnere og bruk av Wolt Drive**
- https://www.nemtakeaway.no/integrasjon/
- https://page.shopbox.com/no/weorder-wolt-drive
- https://ninito.com/produkter/direktelevering
- https://www.power.no/kundeservice/levering-og-montering/wolt-levering/
- https://www.spindl.app/no/wolt-drive-calculator

**Blomsteraktører**
- https://www.interflora.no/om-oss/kjopsbetingelser
- https://www.mestergronn.no/mg/blomster-levert-pa-doren.html
- https://www.mestergronn.no/mg/blomster/buketter
- https://floriss.no/bestill-blomster.535408.no.html
- https://www.euroflorist.no/
- https://www.bloomandwild.com/best-flower-delivery
- https://aiph.org/floraculture/news/letterbox-flower-company-bloom-wild-acquires-dutch-rival-bloomon/

**Sekundære prisreferanser**
- https://semeny.no/blog/Wolt-Foodora-og-alternativene-Hvor-betaler-restauranten-minst
- https://lastet.no/frakt/ressurser/budbil-pris

**Myndighet**
- https://www.skatteetaten.no/satser/bilgodtgjorelse-kilometergodtgjorelse/
