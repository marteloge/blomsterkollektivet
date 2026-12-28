# Landingssiden: runde 13

2026-12-21. Marte: forsiden er stusselig, har lite innhold, og selger ikke det vi skal kunne levere. Hun ba om tre løp med produkt og design, og sov mens de gikk. Underveis: «Husk at det ikke bare er pluggplanter. Dette er et helt system!», og «DU er designeren og du skal finne ut av disse tingene selv. Hva tilbyr vi og hvem er kunden?»

Skissene ligger i ren HTML under `design/runde13/`. Se dem fra denne arbeidsmappen med `python3 tools/forhandsvis.py 4180` og åpne `http://127.0.0.1:4180/runde13/`.

**Bygget og lagt ut 2026-12-22.** Anbefalingen er bygget i butikken og ligger på `blomsterkollektivet.no`. Se «Bygget i butikken» nederst. Skissene er fortsatt stedet å prøve nye ting.

| Side | Adresse | Hva |
|---|---|---|
| Oversikten | `runde13/` | Anbefalingen og de tre retningene ved siden av hverandre |
| **Anbefalingen** | `runde13/anbefalt/` | Retning C med brettet fra A og bondekortene fra B, i fjerde utgave: toppen fra dagens forside med én stor knapp, et brett per dropp som kan planlegges og lagres, og en pitch i seks seksjoner for bonden. `?for=bonde` er siden for blomsterbønder, `?tilstand=apent` viser et åpent dropp |
| Alle dropp | `runde13/anbefalt/alle-dropp.html` | Egen side som forklarer hva en plugg og et dropp er, med Martes animerte plugger, og viser droppene. Knappen i toppen av anbefalingen går hit |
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

Retning C, fordi den svarer på det Marte ba om: den selger systemet og ikke en pluggbutikk, og den har velgeren. To deler er hentet fra de andre:

- **Brettet fra A** i kapittelet om dropp. Det er det beste salgsgrepet i runden, og det er «den annerledes, visuelle handleopplevelsen» fra [forste-versjon.md](forste-versjon.md).
- **Bondekortene fra B** i kapittelet om bøndene, med portrett i bue, tilbudene og Følg.

### Andre utgave

Marte, 2026-12-21, etter å ha sett alternativene: «Jeg liker egentlig heroen litt som den er, men likte toggle og at siden endrer seg deretter. Ellers er det mye burgunder tekst, så vi må få inn noe mer lekende eller visuelt.»

- **Toppen er dagens forside**, urørt: `.toppen` fra `blaatrykk.css`, med overskriften, teksten, knappen og blomstene som faller ut når man ruller. Lagt til: velgeren over overskriften. Påmeldingen og det første droppet er tatt ut av toppen.
- **Halvparten så mange burgunder overskrifter.** Åtte kapitler er blitt fem. Følg, kurs, forespørsel og omtaler er samlet i ett.
- **Sortene er en klynge blomsterhoder**, ikke et rutenett med navn under. Navnet kommer fram når man holder over eller velger.
- **Det som kommer i 2027, står på et blått felt**, «På tegnebrettet»: Blåtrykk snudd, med lyse tegninger på trykkfargen. Kursene og selvplukket er fotografier lagt på skrå.
- **Tegninger og bilder der det sto tekst:** stempel med navnet på bondekortene, bondens side i et vindu med høydepunktene som runde bilder, pluggen, pakkingen og blomsten som bilder ved svarene, og Martes plugger og snittblomster ved overskriftene.
- **Bevegelse:** tegningene vaier, rasler når man bytter mellom hage og bonde, og bildene retter seg når man holder over. Alt står stille med «mindre bevegelse».

### Tredje utgave

Marte, samme dag, om siden for hagen: «Liker det i grunn, men er veldig spesifikk informasjon nå.» Hun savnet de animerte pluggene, ville ha «Dyrker du blomster?» nederst, og mente «Finn blomsten din» hørtes ut som et bibliotek. Om siden for bonden: «Var ikke like bra. Her må vi tydelig selge hva vi kan levere og pitche fordelene enda bedre.»

For hagen:

- **Blomstene** heter «Hvem dyrker favoritten din?». Et trykk på en blomst viser bonden som dyrker den, og raden går til siden hennes. Latinsk navn og serie er tatt ut.
- **Bøndene:** flisen har bølgete kanter, og bildet er firkantet (Marte: «usikker på om jeg liker buet bilde»). Hele flisen går til bondens side, med knappen «Se siden til Marte», og løfter seg når man holder over. «Er det deg?» er like høy som de andre og har en anemone. «Se alle bøndene» står ved overskriften. Filteret, tegningene til høyre og «Hver bonde har sin egen side» er tatt ut.
- **Pluggene** fra dagens forside står på en egen side, «Alle dropp», urørt: strektegning som blir til foto mens man ruller. Siden forklarer hva et dropp er i tre steg, og viser droppene. «Se første dropp» og «Hva er en plugg?» i toppen går dit, og «Dropp» i menyen.
- **Dropp** er delt opp etter bonde. Hvert dropp er et kort med sortene som blomsterhoder og et lite brett man kan fylle. Ingen priser, ingen rabatt og ingen regning. De samme kortene står på «Alle dropp».
- **Det blå feltet** heter «Dette kommer i 2027». Under «Det skjer hos bonden» står hendelsene uten bondenavn, pris og plasser, som eksempler på hva en bonde kan arrangere. Bildet over forespørselen til bryllup er tatt ut. «Si fra når det åpner» står på en lys stripe nederst i feltet.
- **«Dyrker du blomster?»** står helt nederst, etter påmeldingen.

For bonden er siden en egen salgsside. Blomstene, droppene og det blå feltet er felles med hagen, resten er hennes:

- **Toppen:** «Mer tid til blomstene». Blomster tar tid, og nettbutikk og nettside skal ikke ta resten.
- **Derfor Blomsterkollektivet:** ferdig nettbutikk, markedsplass der blomsterfolk leter, salg av det vanlige nettbutikker ikke er laget for, og eget navn. Under: siden hennes i et vindu.
- **Synlighet:** klyngen med blomster, «Blomsterfolk finner deg her».
- **Pluggplanter:** «Selg pluggplanter før sesongen starter», tre steg, og droppene slik kundene ser dem.
- **Arrangementer:** det blå feltet, «Selg kurs, selvplukk og bryllup», som et system laget for blomstergården.
- **Assistenten:** «Spør fra åkeren». Bonden kobler sin egen AI til butikken og snakker eller skriver fra mobilen. Ikke bygget.
- **Forhandlere:** «Norske snittblomster til butikkene». Salg av bunter til butikker, som i dag er manuelt. Ikke bygget og ikke lovet, se [stilker.md](stilker.md).
- «Slik møter kundene deg» er tatt ut.

### Fjerde utgave

Marte, 2026-12-22. Om hagen: én blomst skal ta én plass i brettet, og «bør dropp egentlig ha en planlegg, sånn at en kan lagre et brett en kan kjøpe når det lanseres?» Bølgene på flisene var «veldig knotete», knappen mistet fargen når man holdt over, og toppen trengte «lokale» og «en knapp som inviterer til å klikkes på». Om bonden: «Derfor Blomsterkollektivet» var stusselig, «Blomsterfolk finner deg her» og pluggkapitlet var ikke relevante, og hun savnet «en seksjon for seksjon som TYDELIG viser hva vi løser for dem. Som en pitch mens en scroller nedover.» Bildet ved forhandlerne så ikke bra ut.

For hagen:

- **Toppen:** «Planter og blomster fra lokale blomsterbønder», og én knapp: «Se hva du kan plante» (med et åpent dropp: «Se hva du kan bestille»). Den går til «Alle dropp», som forklarer plugg og dropp. Knappen har tre blomsterhoder som nikker og en pil som glir, og beholder fargen når man holder over. «Hva er en plugg?» er tatt ut.
- **Bøndene:** bølgene er myke, åtte lange og lave rundt hele flisen (`bolge.svg`). Holder man over, legger det seg et slør over bildet med «Se hva Marte tilbyr» og en pil. Knappen «Se siden til Marte» beholder fargen.
- **Brettet:** tolv plasser, og én blomst tar én plass. Et fullt brett bytter ikke ut noe av seg selv.
- **Planlegg:** svaret på spørsmålet er ja. Med noe i brettet står «Lagre brettet» i stedet for «Si fra når det åpner». Første gang skrives e-posten inn, etter det holder ett trykk. Brettet kommer tilbake på e-post når droppet åpner, klart til å bestille. Det gir påmeldingen en grunn, og bonden ser hva folk vil ha før hun sår. Skissen husker brettet i nettleseren, så det står igjen etter en ny lasting og er det samme på forsiden og på «Alle dropp». Ingenting sendes.

For bonden er siden en pitch i seks seksjoner. Hver har et tall, linjen «I dag» med det som er tungvint, overskriften med det hun får, og et bilde. Blomstene og droppene fra hagen er tatt ut:

| | I dag | Det hun får | Bildet | Status |
|---|---|---|---|---|
| 01 | Nettbutikk, nettside og markedsføring tar tiden | «Du dyrker blomstene. Butikken står klar.» | Seks lapper med det hun slipper, som strykes én og én, og siden hennes i et vindu. Under: fire løfter | En enkel side virker nå |
| 02 | Hun når dem som alt følger henne | «Blomsterfolk finner deg» | Fire veier inn, som alle ender på siden hennes | Droppene virker nå, resten 2027 |
| 03 | Hun sår først og håper det blir solgt | «Selg pluggplantene før du sår» | Det hun ser i et dropp: bestilt per sort, som søyler | Virker nå |
| 04 | Påmelding i meldinger, betaling på Vipps | «Selg kurs, selvplukk og bryllup» | Det blå feltet | 2027 |
| 05 | Hun må inn på en PC | «Spør fra åkeren» | Samtale på en telefon | Ikke bygget |
| 06 | Bunter avtales på melding | «Norske snittblomster til butikkene» | Arbeidstegning med stiplet kant: listen hun legger ut for uka, og en bestilling fra en butikk | Ikke bygget |

Knappen i toppen for bonden er «Se hva du får», som ruller til første seksjon. Søknaden står i seksjon 03 og nederst.

![Butikken står klar](bilder/runde13-anbefalt-bonde-butikken.png)

![Fire løfter](bilder/runde13-anbefalt-bonde-lofter.png)

![Synlighet](bilder/runde13-anbefalt-bonde-synlighet.png)

![Pluggplanter](bilder/runde13-anbefalt-bonde-pluggsalg.png)

![Arrangementer](bilder/runde13-anbefalt-bonde-arrangementer.png)

Velgeren: det blå feltet og bunnen er felles. Står leseren der, holdes siden på samme sted. Ellers begynner den andre siden fra første kapittel.

![Blomstene i anbefalingen](bilder/runde13-anbefalt-blomstene.png)

![Bøndene i anbefalingen](bilder/runde13-anbefalt-bondene.png)

![Droppene i anbefalingen](bilder/runde13-anbefalt-dropp.png)

![Dette kommer i 2027](bilder/runde13-anbefalt-tegnebrett.png)

![Stripen nederst i det blå feltet](bilder/runde13-anbefalt-tegnebrett-bunn.png)

Siden «Alle dropp»:

![Alle dropp](bilder/runde13-anbefalt-alle-dropp-topp.png)

![Pluggene](bilder/runde13-anbefalt-plugger.png)

![Droppene på Alle dropp](bilder/runde13-anbefalt-alle-dropp-droppene.png)

Oppbyggingen:

| Del | Hage | Bonde | Status |
|---|---|---|---|
| Toppen | «Planter og blomster fra lokale blomsterbønder» og «Se hva du kan plante». Med et åpent dropp: «Se hva du kan bestille» | «Mer tid til blomstene» og «Se hva du får» | |
| Butikken | | Lappene, siden hennes i et vindu og fire løfter | En enkel side virker nå |
| Synlighet | | Fire veier inn til siden hennes | Droppene virker nå, resten 2027 |
| Pluggplanter | | Bestilt per sort, tre steg og søknaden | Virker nå |
| Blomstene | «Hvem dyrker favoritten din?» Klynge med 26 sorter, søk, og bonden bak hver blomst | | Søket virker nå. Hvem som dyrker hva, kommer i 2027 |
| Bøndene | Tre fliser, «Se siden til …», Følg og «Se alle bøndene» | | Følg og kartet kommer i 2027 |
| Dropp | «Planlegg brettet ditt»: tre dropp fra to bønder, med ett brett hver som kan lagres | | Åpner først. Å lagre brettet er ikke bygget |
| Dette kommer i 2027 | Det skjer hos bonden, e-posten du får når du følger, forespørsel til bryllup og fest, en omtale med svar | «Selg kurs, selvplukk og bryllup» | Kommer i 2027 |
| Assistenten | | Samtale på en telefon | Ikke bygget |
| Forhandlere | | Listen for uka og en bestilling | Ikke bygget |
| Påmeldingen, til bønder, engen | | | |

Lengde på 1440 × 900: 7,5 skjermhøyder for hagen og 8,8 for bonden. På 390 × 844: 11,0 og 13,4.

![Siden for blomsterbønder](bilder/runde13-anbefalt-bonde-topp.png)

![Assistenten](bilder/runde13-anbefalt-bonde-assistent.png)

![Forhandlere](bilder/runde13-anbefalt-bonde-forhandlere.png)

## Det Marte må ta stilling til

1. **Hvem selger Scoop?** Skissene sier Blomster i Byen, fordi bondesiden, kartet, e-postene og testdroppet gjør det. Skissen av droppsiden (`design/blaatrykk/dropp.html`) sier Blom i vase, og det er Fjola som importerer. Lenken «Gå til droppet» fører derfor til en side med en annen bonde enn forsiden lover.
2. **Velgeren.** Egen side for bonden (A), ingen bryter (B), eller hele forsiden i to utgaver (C og anbefalingen). Den siste er mest å holde ved like: all tekst finnes to ganger.
3. **Hva som kan loves.** Skissene bruker «virker nå», «åpner først» og «kommer i 2027». Bondens side, følg, kalenderen, kartet, forespørsel og omtaler står som 2027, selv om Dropp-løpet bygger flere av dem nå.
4. **Toppen sier ikke hva som åpner.** Den er dagens forside, så påmeldingen og det første droppet står ikke der lenger. Knappen heter «Se hva du kan plante» og tar leseren bort fra forsiden, til «Alle dropp».
5. **Tekstene.** Alle er forslag.
6. **Assistenten og forhandlerne.** Begge står på siden for bonden som noe vi bygger eller jobber mot. Ingen av dem finnes. Samtalen er et eksempel.
7. **Blomstene lover en kobling som ikke finnes.** Vinklingen «Hvem dyrker favoritten din?» trenger at hver sort er knyttet til bøndene som dyrker den. I dag virker bare søket.
8. **Droppene står to steder.** De samme tre kortene er på forsiden og på «Alle dropp». Skal forsiden bare peke videre, kan kapitlet der kortes ned.
9. **Bølgete kanter** er bare på flisene i «Møt bøndene» og på flisen i seksjonen om synlighet. Droppkortene og resten har rette kanter.
10. **Å planlegge og lagre et brett** er ikke bygget. «Planlegg» fantes i Plukket-skissen (et slipp som ikke har åpnet, der alt blir plan, se [design.md](design.md)), og Marte satte det på vent den gangen. Det må avklares om pluggene skal velges én og én: i design.md er enheten for Scoop tre plugger av samme sort. Det samme gjelder hvor mange plasser et brett har, og om et lagret brett skal gi kunden noe, for eksempel å få bestille først.
11. **Tallene i pitchen** er funnet på: 214 plugger fra 38 kunder i Scoop, bestillingene per sort, og buntene i listen for uka. «Gratis å starte. Du betaler først når du selger» og «bunt med ti stilker» må stemme med det som blir bestemt.

## Funnet på for å vise designet

- Fristen i et åpent dropp («12 dager igjen», alltid regnet fra i dag).
- Droppene «Sommerblomster» og «Sensommer» i anbefalingen, og at Blom i vase selger pluggplanter.
- Samtalen med assistenten og tallene i den.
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

Andre utgave av anbefalingen er sjekket på nytt i Chromium etter siste endring, på 1440 × 900, 1100 × 800 og 390 × 844, som hage, som bonde og med åpent dropp:

| Sjekk | Resultat |
|---|---|
| Rulling sidelengs, brutte bilder, feil i konsollen, forespørsler som feiler, like id-er, bilder uten alt-tekst | Ingen |
| Toppen | Blomstene faller ut mens man ruller, og er borte når tre firedeler er rullet forbi. Det første kapitlet toner inn i mellomtiden. Velgeren står på én linje, målt på 1280, 1399 og 1400 piksler. Knappene ligger over tegningene også på 375 × 667 |
| Velgeren | Adressen blir `?for=bonde`, overskriften blir «Selg under ditt eget navn», «Jobb» velges i påmeldingen. Byttet nede på siden flytter overskriften man leser 2 piksler |
| Brettet, søket, følg, filteret, fanene, forespørselen og påmeldingen | Samme tall og meldinger som i første utgave |
| Mindre bevegelse og uten skript | Toppen står ikke fast, kapittellinjen er synlig, og ingenting er usynlig |

Tredje utgave er sjekket i Chromium etter siste endring, på 1440 × 900, 1100 × 800 og 390 × 844, som hage, som bonde og med åpent dropp:

| Sjekk | Resultat |
|---|---|
| Rulling sidelengs, brutte bilder, feil i konsollen, like id-er, bilder uten alt-tekst | Ingen |
| Pluggene, på «Alle dropp» | Raden står fast mens man ruller 2,9 skjermhøyder, og seksjonen er én skjermhøyde etterpå. «Hva er en plugg?» i toppen av forsiden lander på pluggene, «Se første dropp» lander på droppene og hopper forbi dem |
| Brettene | To trykk gir «6 plugger fra Scoop i brettet». Fullt etter fire, og det femte skyver ut det eldste. Hvert dropp har sitt eget brett. «Tøm brettet» tømmer |
| Blomstene | Kosmos Sensation viser to bønder og droppet Sommerblomster. «rosa» gir 9 sorter, «skabjosa» 13 som ligner, «fjola» 9 |
| Flisene med bøndene | Tre fliser på 377 × 551 piksler med firkantet bilde, og knappene på samme linje. Et trykk midt på flisen treffer «Se siden til Marte». Følg virker for seg |
| Stripen i det blå feltet | Knappen er burgunder på lys bunn, og fører til påmeldingen med markøren i e-postfeltet. For bonden: «Søk om å bli med» |
| «Alle dropp» | Brettene og påmeldingen virker som på forsiden. Med åpent dropp: «Åpne og kommende dropp» og «Gå til droppet» |
| Velgeren | I droppene flytter overskriften seg 0 piksler. Fra assistenten og fra bøndene begynner den andre siden på første kapittel |
| Påmeldingen | Tomt felt stopper med melding. Gyldig adresse gir takk |
| Mindre bevegelse | Ingenting er usynlig. Pluggene står som foto, og boblene i samtalen står |

Løpene prøvde i første utgave brettet, følg, filtrene, fanene og menyen med tastatur. Det er ikke gjentatt for andre eller tredje utgave.

Ikke sjekket: Safari, Firefox og en ekte telefon.

## Bygget i butikken

2026-12-22, natt. Marte: «Kan du bygge alt vi har avtalt til nå?», med orden på menyen, en prisside, og alt ut når det er ferdig. Bygget oppå `main` etter at Dropp-løpet var flettet inn, og lagt ut på `bk-1`.

![Forsiden på blomsterkollektivet.no](bilder/bygget-forside-topp.png)

| Side | Adresse | Hva som er bygget | Koden |
|---|---|---|---|
| Forsiden | `/` | Toppen med velgeren og én knapp. «Hvem dyrker favoritten din?», «Møt bøndene», droppene, «Mer enn planter», nyhetsbrevet og «Dyrker du blomster?» | `app/(butikk)/page.tsx`, `modules/bk/forside/`, `styles/forside.css` |
| For bønder | `/for-bonder` | Pitchen i seks seksjoner, «Slik kommer du i gang» og to knapper: søk om å bli med, og prisene | `app/(butikk)/for-bonder/page.tsx`, `modules/bk/forbonder/`, `styles/for-bonder.css` |
| Priser | `/priser` | Nivåene, tabellen per salg, et regnestykke man kan dra i, sammenligningen med Wix og Shopify, og spørsmålene. Tallene kommer fra de samme komponentene som `/admin/abonnement` | `app/(butikk)/priser/page.tsx`, `modules/bk/forbonder/regneeksempel.tsx`, `styles/priser.css` |
| Alle dropp | `/dropp` | Martes animerte plugger (flyttet fra forsiden), «Slik virker et dropp», og droppene | `app/(butikk)/dropp/page.tsx`, `modules/bk/alledropp/`, `styles/alle-dropp.css` |
| Droppkortene | på `/`, `/dropp` og bondens side | De åpne som kort med toppbildet, hodene i én rad og «Se droppet», de som kommer som lave rader. På bondens side står ikke hennes eget merke, bare «Sammen med …» for de andre bøndene. Hele kortet går til droppet | `modules/bk/alledropp/droppflis.tsx`, `styles/droppflis.css` |
| Kontovinduet | på droppet, før det åpner | «Lagre brettet» uten innlogging åpner vinduet for ny konto, med bølgekant og slør | `modules/bk/dropp/kontovindu.tsx`, `styles/kontovindu.css` |
| Droppet før det åpner | `/bonde/<bonde>/dropp/<dropp>` | Planflaten fra skissen: fliser med sortene, «Brettet ditt» uten grense, og e-posten man får når droppet åpner. Bygget 2026-12-23, se under | `modules/bk/dropp/planflate.tsx`, `planklart.tsx`, `styles/planflate.css` |

Det som er felles for forsiden og siden for bønder, ligger i `modules/bk/landing/` og `styles/landing.css`: toppen, velgeren, kapittellinjen og skriptet som lar blomstene falle ut.

### Menyen

- **Toppmenyen lenker bare til andre sider:** Dropp, Planter, Bønder, For bønder og Min side. På smale skjermer ligger de bak «Meny».
- **Kapittellinjen er sidens egen meny.** Den står fast øverst når toppen er rullet forbi, og understreker kapitlet man leser. På mobil står bare navnet på kapitlet.
- **Velgeren** «For deg med hage | For blomsterbønder» står i toppen og i kapittellinjen. De to er hver sin side (`/` og `/for-bonder`), ikke én side i to utgaver som i skissen. Da har hver sin adresse for søkemotorene, og teksten finnes ett sted.

![Kapittellinjen og blomstene](bilder/bygget-forside-blomstene.png)

### Ekte data, og tomme tilstander

Alt som ser ut som data, kommer fra Medusa. `bk-1` har i dag 13 sorter, ingen bønder og ingen dropp, så forsiden viser dette:

- **Blomstene:** de 13 Scoop-sortene. Trykker man på en, står det «Ingen bonde selger den her ennå», med lenke til sorten, der man kan følge den. Ny rute i Medusa: `GET /store/plantebibliotek/dyrkere`. En bonde dyrker en sort når den står under «Det som vokser her» på siden, eller selges i et dropp som er planlagt, kommer eller er åpent.
- **Bøndene:** «De første bøndene er på vei», og flisen «Er det deg?». Med bønder vises høyst tre fliser, de med åpent dropp og bilde først.
- **Droppene:** «Ingen dropp er åpne eller på vei akkurat nå», med lenke til nyhetsbrevet.
- **Pitchen:** uten bønder står «Eksempelgården», merket «Eksempel». Med en bonde vises den ekte siden i vinduet.

![Bøndene på mobil, uten bønder](bilder/bygget-forside-mobil-bondene.png)

### Det som er annerledes enn skissen

- **Det blå feltet heter «Mer enn planter»,** ikke «Dette kommer i 2027». Kurs med påmelding, følg, forespørsel og omtaler er bygget, så feltet lenker dit: kartet med filter (`/bonde?tilbud=kurs`), `/bonde` og `/foresporsel`. E-posten er et eksempel uten navn. Det står ingen oppdiktet omtale.
- **Merkene i pitchen sier det som er sant i dag:** dropp virker, betalingen kommer. Påmelding til kurs virker, betaling for kurs kommer. Assistenten er «Bygget, ikke åpnet ennå». Salg til butikker er «Kommer».
- **Tallene i pitchen** («214 plugger fra 38 kunder») står under «Eksempel».
- **Lagringen av brettet før droppet åpner** er Dropp-løpets (PR #2): én e-post når droppet åpner, og «Lagre med bare e-post» virker fortsatt ved siden av kontovinduet. Siden selv er skissens fra 2026-12-23, se «Droppet før det åpner».
- **«Fortsett på brettet ditt»** på kortet har ikke antallet i parentes. Kortet vet at et brett er lagret, ikke hvor mange plugger pakkene i det inneholder.
- **Om bonden står det «bonden»,** aldri «hun» eller «henne» (Marte 2026-12-22).

### Sjekket

Lokalt (testdata) og på `blomsterkollektivet.no` (tom butikk), i Chromium på 1440 × 900 og 390 × 844, 2026-12-22.

| Sjekk | Resultat |
|---|---|
| `/`, `/for-bonder`, `/priser`, `/dropp` på domenet | 200. Ingen feil i konsollen, ingen rulling sidelengs |
| Toppmenyen | Dropp `/dropp`, Planter `/blomst`, Bønder `/bonde`, For bønder `/for-bonder`, Min side `/konto`. På mobil åpner «Meny» fem lenker, og Escape lukker |
| Kapittellinjen | Står på toppen og viser Blomstene, Bøndene, Dropp og Mer enn planter etter tur. På mobil står «Bøndene» alene |
| Velgeren | Fra kapittellinjen på `/` til `/for-bonder`, som åpner i toppen med «Mer tid til blomstene». «Se hva du får» lander på «Butikken» |
| Blomstene | 13 sorter på domenet. `GET /store/plantebibliotek/dyrkere` gir 13 sorter, ingen med bønder |
| Kontovinduet (lokalt) | Åpner med markøren i Fornavn. Escape og et trykk på sløret lukker bare vinduet. For kort passord stopper. Ny konto gir «Brettet er lagret …», raden i `planlagt_brett` har kunden, og kortet på `/` og `/dropp` sier «Fortsett på brettet ditt» |
| «Jeg har konto fra før» (lokalt) | Seks plugger på brettet følger med til innloggingen og tilbake |
| Regnestykket på `/priser` | 40 000 kr og 2 dropp: 2 000 kr med Gratis, 2 690 med Pro, 4 290 med Premium |
| Språk | Engelsk fra språkvelgeren på domenet. Den sendte før til `https://0.0.0.0:8000/`, rettet samme natt |
| Uavhengig gjennomgang | Tre funn rettet: «Meny»-regelen skjulte en knapp i `/admin/siden`, teksten om assistenten lovet for mye, og en tom liste viste seg |

Ikke sjekket: Safari, Firefox og en ekte telefon. Svensk og dansk er ikke lest på skjerm. Kontovinduet er ikke prøvd på domenet, for det finnes ingen dropp der.

### Droppet før det åpner

2026-12-23. Marte: «Kan sikkert bygge det, så kan vi evt. bare skjule det senere.» Når droppet er planlagt eller kommer, viser droppsiden skissens side (`design/runde13/anbefalt/dropp.html`) i stedet for hyllene og skuffen. Toppen med bildet, bøndene og «Åpner 1. januar» er den samme som før.

![Planflaten](bilder/bygget-planflate.png)

- **Flisene:** én per sort, med blomsterhodet, navnet og fargen. Et trykk legger én enhet i brettet, og hodet flyr dit. Merket i hjørnet viser hvor mange plugger av sorten som står i brettet. Ferdige pakker står i en rad under.
- **Brettet ditt** står fast til høyre, og nederst på skjermen på mobil. Én plass per plugg, seks i bredden (åtte på mobil), to rader fra start og en rad til når det trengs. Et trykk på en plugg tar ut en enhet av sorten, eller pakken.
- **Lagringen** er den samme som før: kontovinduet uten innlogging, «Lagre med bare e-post», «Lagre endringene» og «Slett brettet». «Tøm brettet» er ny.
- **«Når droppet åpner, er brettet klart»:** tre steg og e-posten man får. Den følger brettet mens man fyller det. Med tomt brett står de første sortene som «Eksempel».

Det som er annerledes enn skissen:

- **Én enhet per trykk, ikke én plugg.** Medusa lagrer bare hele enheter av en sort (tre i Scoop), fordi det er det som kan bestilles når droppet åpner. Over flisene står «Selges 3 og 3 av samme sort».
- **E-posten på siden er den ekte.** Tekstene er de samme som i `apps/backend/src/lib/epost/planlagt-brett.ts`: emnet «Scoop har åpnet, brettet ditt venter», linjene uten bilder og knappen «Hent brettet og bestill». Endres e-posten, må `planflate.epost.*` i `dropp.json` endres likt.
- **Endringer lagres ikke av seg selv.** Knappen blir «Lagre endringene».
- **Ingen priser** før droppet åpner, som i skissen. Prisene finnes i Medusa og kan vises hvis Marte vil.
- **Bondens forhåndsvisning av et utkast** (`/forhandsvis/<id>`) viser fortsatt hyllene med priser, ikke planflaten.

Skal siden skjules igjen: i `droppside.tsx` avgjør `planlegges` om planflaten eller hyllene vises. Skuffen med «Lagre brettet» nederst ble tatt ut, og ligger i historikken (før 2026-12-23).

### To bønder i ett dropp

2026-12-23. Marte: Scoop selges av Blom i vase og Blomster i Byen, «så dropp må kunne vise 2 bønder». Betalingsløpet hadde bygget medbonde (hovedbonden eier droppet og er selgeren, medbonden har plugger av noen sorter), men bare for bonden selv i admin. Nå vises medbøndene for kunden:

![Kortet med to bønder](bilder/bygget-to-bonder-kort.png)

- **Droppkortene** på `/` og `/dropp`: begge portrettene og «Blom i vase og Blomster i Byen».
- **Droppsiden:** begge bøndene i toppen, «Fra …» for hver nederst, og tittelen «Scoop fra Blom i vase og Blomster i Byen».
- **Medbondens egen side:** droppet står blant droppene, med «Sammen med Blom i vase», og lenken går til adressen under hovedbonden.
- **«Hvem dyrker favoritten din?»:** medbonden står på sortene medbonden har plugger av (fordelingen i `/admin/dropp/<dropp>/fordeling`).
- **Listen over bønder:** et åpent dropp bonden er medbonde i, teller som bondens eget.

Medbonden legges til av hovedbonden i `/admin/dropp/<dropp>/fordeling`. Kassen, kvitteringen og e-postene til kjøperne nevner bare hovedbonden, som er selgeren.

#### Kontaktpunktene

Marte 2026-12-23: «Gå over alle kontaktpunkter der en bonde nevnes med dropp og sjekk at begge er med om det er to bønder.» Regelen som er fulgt: der teksten sier **hvem droppet er fra**, står alle bøndene, hovedbonden først. Der teksten sier **hvem kunden handler av**, står hovedbonden alene, for hovedbonden er selgeren: den som får bestillingen, sender pakken, svarer på spørsmål og står med foretak og organisasjonsnummer. Medbøndene leses ett sted (`apps/backend/src/lib/medbonde.ts`), og merkene settes sammen ett sted i butikken (`merkene` i `modules/bk/felles/bondemerke.tsx`) og ett i e-postene (`merkene` i `lib/varsel.ts`).

| Kontaktpunkt | Med to bønder |
|---|---|
| Droppkortene på `/` og `/dropp` | Begge portrettene, «Blom i vase og Blomster i Byen» |
| Droppsiden: toppen, «Fra …» nederst, tittelen i fanen | Begge |
| Delingsbildet til droppet | «Scoop», og begge merkene under |
| Listen i `/dropp` for søkemotorer, og `llms.txt` | Begge |
| Plantebiblioteket: «Dropp med …» på sorten og slekten, og svaret på «Hvor kan jeg kjøpe …?» | «Scoop fra Blom i vase og Blomster i Byen» |
| «Hvem dyrker favoritten din?» på forsiden | Medbonden står på sortene medbonden har plugger av |
| Medbondens side, og widgeten på medbondens egen nettside | Droppet står der, med «Sammen med Blom i vase» |
| Listen over bønder (`/bonde`) | Åpent dropp teller for begge |
| Planflaten: e-posten som vises, og siden som sletter et lagret brett | Begge |
| E-post: «Scoop har åpnet, brettet ditt venter» | Begge øverst og i teksten. Avsenderen er hovedbonden |
| E-post til følgere: droppet er åpent, og tre dager før fristen | Begge. Avsenderen er bonden mottakeren følger |
| Kassen: «Scoop fra …» over brettet | Begge |
| Kvitteringen og «Min side»: «Scoop fra …» over linjene | Begge |
| E-post: kvitteringen, overskriften over linjene | Begge |
| E-post: «Mer er lagt til i Scoop» | «Blom i vase og Blomster i Byen har lagt til mer» |
| Kassen: «Du bestiller fra …», kortet «Selger», «Med posten fra …», «Du kjøper av …» | Bare hovedbonden, som er selgeren |
| Kvitteringen: «Bestillingen er tatt imot av …», «Skriv til …», selgeropplysningene | Bare hovedbonden |
| E-post: emnet «Kvittering: bestilling 11 fra …», «… har fått bestillingen din», «Pakken fra … er sendt», «… har endret når droppet sendes», «Du har bestilling hos …» | Bare hovedbonden |
| E-post etter sending: «Kom pluggene fra … fint fram?», og omtalen | Bare hovedbonden. Omtalen gjelder selgeren |
| Søkemotorene: selgeren i tilbudet på droppsiden, og brødsmulene | Bare hovedbonden. Droppet ligger under hovedbondens adresse |

Ikke rørt: kalenderen og «Det skjer» på bondens side nevner droppet uten bonde. Bondens egne sider i admin, API-et og MCP er ikke gått gjennom. Varsel til bonden om en ny bestilling går bare til hovedbonden.

Sett lokalt 2026-12-23, med Testgården og Blomster i Byen i samme dropp: alle radene over med begge bøndene er lest på siden eller i e-posten, bortsett fra påminnelsen før fristen, som ble flyttet til neste morgen. Kassen, kvitteringen og «Min side» med en ekte bestilling (nr. 11, testbetaling). Brett-e-posten gikk av seg selv da droppet åpnet kl. 12.45 UTC. Kvitteringen og «Mer er lagt til» er laget fra den ekte bestillingen og lest, uten å sendes på nytt.

**Følgerne til medbonden får varsel** (Marte 2026-12-23): når droppet åpner og tre dager før fristen går e-posten til følgerne av alle bøndene i droppet. Prøvd lokalt med jobbene som går av seg selv: Scoop ble åpnet kl. 11.25, og den som bare fulgte medbonden Testgården, fikk «Scoop er åpent hos Blomster i Byen og Testgården» fra «Testgården via Blomsterkollektivet», med «Du får denne e-posten fordi du følger Testgården». Den som fulgte begge, fikk én e-post, fra hovedbonden. Reglene står i [folg-og-varsler.md](folg-og-varsler.md), «Hvem lytter».

### Sjekket 2026-12-23

Lokalt, i Chromium på 1440 × 900 og 390 × 844, med Scoop satt til «kommer» og Testgården som medbonde.

| Sjekk | Resultat |
|---|---|
| Flisene | To trykk på Banana Scoop gir 6 plugger, merket «6» og «6 plugger i brettet.». En pakke legger til pluggene sine. 15 plugger gir tre rader |
| Ta ut og tøm | Et trykk på en plugg tar ut tre av sorten, og fokus blir i brettet. «Tøm brettet» tømmer |
| E-posten | Linjene følger brettet. Tomt brett gir «Eksempel» |
| Uten innlogging | «Lagre brettet» åpner kontovinduet med markøren i Fornavn. Ny konto gir «Brettet er lagret. Vi sender det til l•••@test.local …». «Lagre med bare e-post» virker, også «Lagre endringene» og «Slett brettet» |
| «Jeg har konto fra før» | Ni plugger følger med til innloggingen og tilbake, og lagres uten vindu |
| Kortene | «Fortsett på brettet ditt» på `/dropp` for begge droppene med lagret brett |
| To bønder | Kortet: to portretter og «Blomster i Byen og Testgården». Droppsiden: to bønder i toppen, «Fra Blomster i Byen» og «Fra Testgården», tittelen «Scoop fra Blomster i Byen og Testgården». Testgårdens side: «Sammen med Blomster i Byen», med lenke til `/bonde/blomster-i-byen/dropp/scoop` |
| Åpent dropp | Hyllene og skuffen som før. Tre Banana Scoop legges på brettet, 213 kr med frakt |
| Bondens forhåndsvisning | Hyllene uten knapper, ingen planflate |
| Mindre bevegelse | Ingen hoder som flyr |
| Engelsk | «Opening soon», «3 plugs in the tray.», «Scoop is open, your tray is waiting» |
| Feil i konsollen, rulling sidelengs | Ingen |
| Uavhengig gjennomgang | Fem funn rettet: klassen `.bondene` fantes fra før og ga luft over tittelen etter et trykk fra forsiden, nye plugger havnet i en rad som ikke syntes på mobil, to områder med samme navn for skjermlesere, lenker til medbondens adresse, og sorteringen på frist i listen over bønder |

Ikke sjekket: Safari, Firefox og en ekte telefon. Svensk og dansk er ikke lest på skjerm.

## Ikke gjort

- **Varsel til bonden om en ny bestilling** går bare til hovedbonden. Medbonden ser salget i rapporten (`/admin/dropp/<dropp>/fordeling`).
- **Blomstermarked** er bare skisse, se [blomstermarked.md](blomstermarked.md).
- **Svensk, dansk og engelsk** er oversatt av agenten og må leses av noen med språket som morsmål.
- **Skjermbildene av Dropp-skissene** (`design/runde13/assets/skjerm/`) er fra 2026-12-21 og sier fortsatt «Bakrommet».
