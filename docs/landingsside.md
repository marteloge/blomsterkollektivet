# Landingssiden: runde 13

2026-12-21. Marte: forsiden er stusselig, har lite innhold, og selger ikke det vi skal kunne levere. Hun ba om tre løp med produkt og design, og sov mens de gikk. Underveis: «Husk at det ikke bare er pluggplanter. Dette er et helt system!», og «DU er designeren og du skal finne ut av disse tingene selv. Hva tilbyr vi og hvem er kunden?»

Alt i runden er skisser i ren HTML under `design/runde13/`. Ingenting er bygget i butikken, og ingenting er lagt ut. Se dem fra denne arbeidsmappen med `python3 tools/forhandsvis.py 4180` og åpne `http://127.0.0.1:4180/runde13/`.

| Side | Adresse | Hva |
|---|---|---|
| Oversikten | `runde13/` | Anbefalingen og de tre retningene ved siden av hverandre |
| **Anbefalingen** | `runde13/anbefalt/` | Retning C med brettet fra A og bondekortene fra B. `?for=bonde` er siden for blomsterbønder, `?tilstand=apent` viser et åpent dropp |
| A, Droppet | `runde13/a/` | Selger selve kjøpet |
| B, Bøndene | `runde13/b/` | Selger menneskene |
| C, Alt på ett sted | `runde13/c/` | Selger hele systemet |

![Toppen i anbefalingen](bilder/runde13-anbefalt-topp.png)

## Hvorfor forsiden var stusselig

Sett på `blomsterkollektivet.no` 2026-12-21:

- Toppen er fin. Under den står tre plugger, og så «Ingen dropp er åpne akkurat nå».
- Det vi skal levere, står som fire små kort med én setning hver.
- Til bønder står det én setning og en e-postlenke.
- Alt som ble tegnet 20. desember, mangler: bondens egen side, følg, kalenderen, kartet, forespørsel, omtaler og admin.

Uttrykket var altså ikke problemet. Innholdet var det. Runden har derfor ikke rørt Blåtrykk: fargene, skriftene og tegningene er Martes valg fra runde 12.

## Hva vi tilbyr

Ett system med to sider.

- **Til den som vil ha blomster:** ett sted å finne blomsterbønder og alt de har. Pluggplanter i dropp, buketter, selvplukk og kurs. Hun følger bonden og får beskjed når noe åpner. Hun handler av bonden, ikke av oss.
- **Til blomsterbonden:** en egen side med kasse, følgere, kalender, forespørsler og omtaler, under sitt eget navn. Hun slipper å bygge nettbutikk og sette sammen fem verktøy.

Det som binder det sammen, er bonden. Sorten i plantebiblioteket peker til bonden som dyrker den. Bondens side har droppene, kursene, selvplukket og åpningstidene. Den som følger, får beskjed. Den som har handlet, kan skrive en omtale. Forespørselen går til bøndene kunden selv velger.

Pluggplanter i dropp er det som åpner først. Det er ikke det Blomsterkollektivet er.

## Hvem kunden er

| | Hvem | Hvorfor |
|---|---|---|
| Den som betaler oss | Blomsterbonden | Inntektene er en andel av droppene og abonnementet, se `prismodell.md` i Dropp-løpet. Sluttkunden betaler bonden |
| Den vi må ha flest av | Hun som vil ha blomster | Hun er grunnen til at bonden vil være her |
| Senere | Hun som skal ha blomster til bryllup eller fest, og blomsterbutikker | Forespørsel kommer i 2027. Butikker står ikke på forsiden |

Tre ting følger av det:

1. **Bøndene er vekstmotoren.** De markedsfører droppene sine selv, og lenken de deler, er sin egen side eller droppet. Kundene kommer mest inn gjennom en bonde. Hver ny bonde er både mer å selge og flere kunder.
2. **Forsiden selger plattformen.** Bondens side og droppet selger varene. Den som står på forsiden, vil se hva mer som finnes, eller lurer på om dette er noe for henne som dyrker.
3. **Kundesiden er salgsargumentet til bonden.** Hun vurderer plattformen etter hvordan den tar imot kundene hennes.

**Valget:** forsiden snakker først til hun som vil ha blomster. Bonden er alltid ett trykk unna, synlig i toppen uten å rulle. Mønsteret er «Privat | Bedrift» fra banken og teleselskapet. Bryllup og fest er ikke en egen inngang, men en del av siden.

## De tre retningene

Løpene fikk samme merkevare og samme fakta, og hver sin idé om hva forsiden skal selge. Hvert løp skrev først hvem siden er for, løftet og innvendingene, og tegnet så. Velgeren mellom hage og bonde er løst på tre måter, så de kan sammenlignes.

| | A, Droppet | B, Bøndene | C, Alt på ett sted |
|---|---|---|---|
| Selger | Selve kjøpet. Det første droppet er hovedpersonen | Menneskene. «Kjøp blomstene av den som dyrker dem» | Hele systemet, som en omvisning i kapitler |
| Overskrift | Blomster fra blomsterbønder, på ett sted | Kjøp blomstene av den som dyrker dem | Alt fra blomsterbøndene, på ett sted |
| Velgeren | «Hage og hobby \| Blomsterbonde» i menyen. Bonden går til en egen side | Ingen bryter. Bonden har en inngang i toppen og en stor del lenger ned | Bytter hele siden mellom to moduser. `?for=bonde` kan sendes til en bonde |
| Den ekte lille utgaven | Brettet: trykk på en sort, tre plugger legges i, rabatt og sum regnes | Følg på bondekortene, og filteret over bøndene | Søket i plantebiblioteket, følg, og forespørselen |
| Best | Brettet. Kortest, mest fart | Den varmeste toppen | Selger systemet tydeligst. Hver del som kommer, har et steg for i dag |
| Svakest | Resten av systemet er mest tekst | Med to bønder bærer siden mye på lite | Den lengste |
| Lengde, 1440 × 900 og 390 × 844 | 5,5 og 9,2 skjermhøyder | 7,4 og 10,1 | 9,0 og 11,7 |

![A](bilder/runde13-a-topp.png)

![B](bilder/runde13-b-topp.png)

![C](bilder/runde13-c-topp.png)

## Kritikken og runde to

To uavhengige agenter gikk gjennom første utgave, én som produkt og salg (hun med hage på mobil, og bonden), og én som design med Martes blikk. Det viktigste de fant, og som er rettet:

- **Sidene motsa seg selv om Scoop.** A og C sa Blom i vase, B sa Blomster i Byen, og skjermbildene av e-postene sa noe tredje. Nå står Blomster i Byen overalt, se «Det Marte må ta stilling til».
- **Systemet var gjemt.** A hadde det i faner man måtte trykke seg gjennom. Nå står det åpent, rett etter toppen.
- **Toppene holdt ikke.** A hadde hodene i et stivt mønster oppå tegningene, B hadde bildene i trapp og en tom stiplet bue, C hadde bare tekst og en rad med symboler. Alle tre er tegnet om.
- **Merkelapper på alt.** Status sto på hver rad. Nå sies den én gang per del.
- **Det som kommer, sto i presens.** Særlig det bonden får. Nå er det skilt mellom det som virker i dag (søke om å bli bonde, profilen, søke om og sette opp et dropp) og det som kommer.
- **For langt.** B var 16,6 skjermhøyder på mobil og er nå 10,1. C var 14,6 og er 11,7.
- **Skjermbilder av skissene i gråbrune bokser, for små til å leses.** De fleste er byttet med små ekte utgaver bygget i siden.
- **Farger utenfor paletten:** en rosa-brun flate i B, en mørk overgang i C, lilla og grønn forhåndsvisning. Alt er tatt bort.

Fra Dropp-løpet samme natt, tatt inn i runde to: «Bakrommet» heter «admin», kartet over bøndene med filter, og de åtte faste tilbudene (pluggplanter, buketter, kurs, selvplukk, marked, åpen hage, bryllup og fest, gårdsbutikk).

## Anbefalingen

Retning C, fordi den svarer på det Marte ba om: den selger systemet og ikke en pluggbutikk, den har velgeren, og toppen er den hun allerede har, med farger og det første droppet lagt til. To deler er hentet fra de andre:

- **Brettet fra A** i kapittelet om dropp. Det er det beste salgsgrepet i runden, og det er «den annerledes, visuelle handleopplevelsen» fra [forste-versjon.md](forste-versjon.md).
- **Bondekortene fra B** i kapittelet om bøndene, med portrett i bue, tilbudene og Følg.

![Brettet i anbefalingen](bilder/runde13-anbefalt-brett.png)

![Bøndene i anbefalingen](bilder/runde13-anbefalt-bondene.png)

Oppbyggingen:

| Del | Hage | Bonde | Status |
|---|---|---|---|
| Toppen | Løftet, det første droppet med bonde og pris, og påmeldingen. Med et åpent dropp: frist og «Bestill Scoop» | «Selg alt du dyrker, under ditt eget navn» og «Søk om å bli med». Rett under: kundene er dine, gratis å starte, lite ekstra arbeid, navnet ditt står på alt | |
| Plantebiblioteket | Søk over 26 sorter, med farge og skrivefeil | Sortene dine ligger her fra før | Søket virker nå |
| Bøndene | Hver bonde har sin egen side. Filter på de åtte tilbudene, og kort med Følg | Slik ser kortet ditt ut | Kartet kommer i 2027 |
| Dropp | Brettet, og svar på hva en plugg er, om den tåler posten og hvorfor bestille nå | Tre steg for å sette opp et dropp | Åpner først |
| Følg | E-posten du får | E-postene går av seg selv | Kommer i 2027 |
| Kurs, selvplukk og buketter | Seks eksempler med filter | Du legger ut tidene | Kommer i 2027 |
| Bryllup og fest | Velg anledning og bønder | Du får forespørslene | Kommer i 2027 |
| Omtaler | Bare fra dem som har handlet | Du kan svare | Kommer i 2027 |
| Til bønder, påmeldingen, engen | | | |

Lengde: 9,4 skjermhøyder på 1440 × 900 og 12,4 på 390 × 844 for hage, 8,3 og 10,4 for bonde. Kapittellinjen står fast øverst, så man kan hoppe.

![Siden for blomsterbønder](bilder/runde13-anbefalt-bonde-topp.png)

## Det Marte må ta stilling til

1. **Hvem selger Scoop?** Skissene sier Blomster i Byen, fordi bondesiden, kartet, e-postene og testdroppet gjør det. Skissen av droppsiden (`design/blaatrykk/dropp.html`) sier Blom i vase, og det er Fjola som importerer. Lenken «Gå til droppet» fører derfor til en side med en annen bonde enn forsiden lover.
2. **Velgeren.** Egen side for bonden (A), ingen bryter (B), eller hele forsiden i to utgaver (C og anbefalingen). Den siste er mest å holde ved like: all tekst finnes to ganger.
3. **Hva som kan loves.** Skissene bruker «virker nå», «åpner først» og «kommer i 2027». Bondens side, følg, kalenderen, kartet, forespørsel og omtaler står som 2027, selv om Dropp-løpet bygger flere av dem nå.
4. **Overskriften.** «Alt fra blomsterbøndene, på ett sted» lover mye med to bønder. Bs «Kjøp blomstene av den som dyrker dem» er den andre kandidaten.
5. **Tekstene.** Alle er forslag.

## Funnet på for å vise designet

- Fristen i et åpent dropp («12 dager igjen», alltid regnet fra i dag), og rabattrinnene (5 % fra 6 plugger, 10 % fra 12, fra skissen av droppsiden).
- At Scoop er Blomster i Byen sitt.
- Hva hver bonde tilbyr, setningen om Fjola, og hvem som dyrker hvilke sorter i søket.
- Alle hendelsene med datoer, tider, priser og plasser. Droppene «Sommerblomster» og «Asters og solhatt» i A.
- E-postene, omtalene og svarene fra bonden.
- Svaret på «Tåler den posten?» bygger på pakkeplanen i [import-scoop.md](import-scoop.md), ikke på noe som er prøvd.
- Bildene fra hager, kurs og marked er fra Unsplash og står for bildene bøndene selv laster opp, se `design/runde13/assets/KILDER.md`.

Hver side har et merke «Skisse» som sier det viktigste.

## Sjekket

Av hovedagenten i Chromium 2026-12-21, etter siste endring: alle fire sidene på 1440 × 900, 1100 × 800 og 390 × 844, med og uten åpent dropp, og C og anbefalingen også som bonde.

| Sjekk | Resultat |
|---|---|
| Rulling sidelengs, brutte bilder, feil i konsollen, forespørsler som feiler | Ingen, på noen av sidene eller størrelsene |
| Like id-er, bilder uten alt-tekst, flere `h1` | Ingen |
| Brettet i anbefalingen | 13 sorter. 3 plugger gir 304 kr, 6 gir 506 kr, 12 gir 889 kr med frakt. «Tøm brettet» gir 0 kr |
| Søket i anbefalingen | «rosa» 9 sorter, «scoop» 13, «xyzzy» ingen treff, «skabjosa» 13 som ligner |
| Påmeldingen | Tomt felt og «kari@» stopper med melding på norsk. Gyldig adresse gir «Takk. Vi sier fra når noe åpner.» og ønskefeltet, og siden ruller 0 piksler |
| Velgeren i anbefalingen | Adressen blir `?for=bonde`, overskriften byttes, «Jobb» velges i påmeldingen. Overskriften man leser, flytter seg høyst 7 piksler ved byttet, målt på ni steder på to størrelser |
| Mindre bevegelse | Ingen overskrifter eller avsnitt er usynlige |

Løpene har i tillegg prøvd brettet, følg, filtrene, fanene og menyen med tastatur, og siden uten skript. Det har jeg ikke gjentatt selv.

Ikke sjekket: Safari, Firefox og en ekte telefon.

## Ikke gjort

- **Ingenting er bygget i butikken.** Dropp-løpet endrer forsiden (`page.tsx`, `droppliste.tsx`, `nyhetsbrev.tsx`) og legger inn språkstøtte samtidig. Forsiden bør bygges etter at de to er flettet, og etter at Marte har valgt.
- **Lenkene til `bonde.html`, `for-bonder.html`, `foresporsel.html` og `folg.html`** svarer ikke i denne arbeidsmappen. Skissene ligger i Dropp-løpet.
- **Skjermbildene av Dropp-skissene** (`design/runde13/assets/skjerm/`) er fra 2026-12-21 og sier fortsatt «Bakrommet».
- **Tre språk.** Skissene er bare på norsk.
