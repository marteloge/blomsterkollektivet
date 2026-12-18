# Venteliste før første slipp

Status: idé etter spørsmål fra Marte 2026-12-11. Skisset i mockupen (runde 4), ikke bygget. Datoer og tekster er plassholdere.

## Det Marte har sagt

- I første omgang er det bare ett slipp. Vi vil lage litt blest rundt det.
- Vi vil ha en e-postliste som varsler når forhåndsbestillingen av Scoop åpner, og vi vil bygge opp listen.
- I andre kanaler reklamerer vi for at det kommer, og ber folk skrive seg opp.
- Usikker på om dette skal være en generell funksjon eller noe spesielt for denne testen.

## Generelt eller spesielt

Anbefaling: generelt i modellen, spesielt i utførelsen.

- **I modellen** er ventelisten bare tilstanden «kommer» på et slipp. Alle slipp har en tid før de åpner, og da kan man skrive seg på. Maislippet i mockupen er allerede i den tilstanden.
- **I denne testen** finnes det ett slipp, så forsiden er ventesiden. Den trenger ingen butikk bak seg.
- Det som bygges nå, er en enkel side og en e-postliste. Når butikken kommer, blir det samme en del av hvert slipp, og listen følger med.

Med flere bønder senere: listen bør eies av Blomsterkollektivet, ikke av den enkelte bonden. Den som melder seg på et slipp fra Kari, har ikke bedt om e-post fra Kari.

## Siden

Skisset i [`../design/plukket/kommer.html`](../design/plukket/kommer.html). Runde 4, satt sammen av det Marte likte i runde 3.

| Del | Innhold |
|---|---|
| Toppen | Bildet i full bredde, «Scoop kommer», ingressen og én knapp nederst: «Stem på favorittene dine». Knappen er bærfarget med pil ned. Ingen e-postfelt her. Utgave 7 av ni, valgt 2026-12-15, se under |
| Om Scoop | «Runde som iskremkuler» med én stor blomst og to tall: 6–10 cm og 11–21 dager i vase |
| Pluggen | «Slik ser en plugg ut» med bilde av en plugg og tre opplysninger: pluggene kommer fra Nederland i pluggbrett med 104 celler, de kommer til oss i slutten av april og pakkes og sendes videre, og plantene er sterile, setter ikke frø og kan ikke formeres eller formidles videre |
| Avstemningen | «Hvilke gleder du deg mest til?» Alle sortene som en liste med avkryssing, delt i de fire typene. Under listen står et lyst rosa felt med «Få beskjed når forhåndsbestillingen åpner», e-postfelt og den bærfargede knappen «Sett meg på ventelisten». Merkelappen «Venteliste» og stegmerkene «1 Velg favorittene dine» og «2 Skriv deg på ventelisten» er tatt ut igjen |
| Slik blir det | Fire steg: du stemmer, vi bestiller, vi sier fra, vi sender |
| Om oss | Marte (Blomster i Byen) og Fjola (Blom i vase), med bilde av hver i like store, stående rammer, og lenke til Instagram under teksten (`@blomsteribyen` og `@blomivase`). Martes bilde er hennes eget, med utsnittet lagt så hun står helt i høyre kant med halve kroppen utenfor, og hagen fyller resten. Fjolas er hentet fra Instagram-kontoen hennes og må godkjennes av henne |

Påmeldingsfeltet er lyst rosa. Marte var usikker på den mørke bærfargen og valgte rosa blant fem farger (rosa, bær, hvit, mørk og grønn). De fire andre og velgeren er tatt ut.

Toppen er utgave 7: det rosa bildet i full bredde, som toner ut i papiret, med teksten nederst. Marte 2026-12-15: «Vi lander på version 7 av toppen.» De åtte andre utgavene og velgeren «Topp» er tatt ut av mockupen. Tabellen under står igjen som oversikt over det som ble prøvd. Bildene til de andre ligger fortsatt i `design/assets/scoop/`.

| | Topp | `?topp=` | Bilde | Fra |
|---|---|---|---|---|
| | Bedet | `bed` | 18 sorter på stilk i en rad langs bunnen, fra lys til mørk | Danziger |
| 1 | Nærbildet | `bilde` | En bunt French Vanilla tett på | Danziger |
| 2 | I blomst | `felt` | French Vanilla som står og blomstrer ute | Garden Club |
| 3 | I bukett | `bukett` | Én French Vanilla tett på, mellom blå asters | Marginpar |
| 4 | Sommer | `sommer` | Scoop i rosa og mørkt sammen med trommestikker og gullris, ute | Danziger, «Garden to Vase» |
| 5 | Prøvefeltet | `provefelt` | Focal Scoop i Danzigers prøvefelt | Farmer Bailey |
| 6 | Lilla | `lilla` | En bunt Pink Peppermint tett på | Danziger |
| 7 | Rosa, laget med KI | `rosa` | Rosa skabiosa mot lys bakgrunn | Marte, laget med ChatGPT |
| 8 | Rosa, tekst til høyre | `rosadelt` | Samme bilde til venstre, teksten i en spalte til høyre | Marte, laget med ChatGPT |

- Marte: «liker hero til design 1 tror jeg», «om vi skal ha 3, må vi nesten ha French Vanilla og ikke den røde», «heroen kan også være et annet bilde av French Vanilla i blomst», «kan vi se om det er flere andre bilder for heroen?»
- Av French Vanilla fant jeg tre bilder som holder til en topp: 1, 2 og 3. Nummer 3 er bare 1560 piksler bredt og blir mykt på store skjermer.
- 4, 5 og 6 er andre sorter. Nummer 5 er et mobilbilde med en person i kanten.
- Sett, men ikke brukt: flere stemningsbilder fra Danziger og nettmagasinet Thursd (buketter innendørs, en solfugl på en mørk Scoop i 800 × 800, mørke stilleben), og Marginpars bilder fra gården i Kenya, som viser deres folk og deres produksjon. Thursd har også et bilde av Scoop-hoder servert som iskrem i små skåler. Det passer bedre til «Runde som iskremkuler» enn til toppen.
- 7 og 8 er bildet Marte sendte 2026-12-11 for å teste. Filen er merket som laget med ChatGPT samme dag. Det er altså ikke et fotografi av French Vanilla eller en annen ekte sort.
  - Det løser rettighetene til fotografer og firmaer, siden ingen har tatt bildet. Vilkårene til OpenAI er ikke lest.
  - Det viser en blomst som ikke finnes. På en side som selger planter, kan det gi kunden feil bilde av hva som kommer. Brukes det, bør det ikke stå som bilde av en sort, og det bør komme frem at det er en illustrasjon.
  - Merkingen ligger i filen, så tjenester som leser den, kan vise at bildet er laget med KI.
  - Bildet er 1672 × 941 og blir litt mykt på store skjermer.
  - Oppsettet i 8 er nytt og kan brukes med et ekte bilde med rolig, lys bakgrunn.
- Marte 2026-12-11: «Likte 8!!» Topp 8 var standard til 2026-12-15.
- **Marte 2026-12-15: utgave 7.**

«Runde som iskremkuler»: teksten til venstre, og blomsten Marte sendte 2026-12-11 svær til høyre og litt ut av siden.

- Marte 2026-12-11: «tror jeg likte 1 best», og «36 sorter å velge mellom» kan fjernes. De to andre utgavene («Målt» med målestrek, og blomsten på mørk flate) er tatt ut.
- Marte ville ha mykere overgang mellom toppen og denne seksjonen. Toppbildet tones ut nedover i papiret. Med topp 8 var blomsten i tillegg løftet 90 piksler opp i toppen. Det er borte med utgave 7.
- Blomsten er også laget med ChatGPT, samme dag. De samme forbeholdene gjelder som for bildet i toppen: det er ikke en ekte sort, og det bør ikke stå som bilde av en.
- Runden før det hadde fem utgaver med Danzigers bunt, Marginpars enkeltblomst og tre hoder. Marte: bunten har mye hvitt, og «jeg tror vi må gjøre den på ny».

Menyen er skjult. Det finnes ikke noe annet å gå til ennå. Siden bruker Allo hvis man ikke har valgt font selv, og fungerer også i Newsreader.

Tidligere runder:

- Runde 1: midtstilt tittel over en rad med små blomster som ikke var Scoop. Marte: «skikkelig crap».
- Runde 2: «Scoop» på mørk bærfarge, med blomsterhoder som o-er. Marte fikk den med gammelt stilark i Orca, så siden var i praksis ustilet: «siden ser jo ikke ut». Forhåndsvisningen er byttet til `tools/forhandsvis.py`, som ikke lar nettleseren ta vare på gamle filer.
- Runde 3: tre design (Bedet, Menyen, Bildet). Marte likte toppen i 1, kanskje 3, og seksjon to og listen i 3. Menyen er tatt ut.

## Bilder av French Vanilla, og hva vi kan bruke

Fra Marte 2026-12-11: finnes det andre bilder av French Vanilla, via Kolster eller Danziger? Har sett helt nydelige bilder, men er usikker på hva vi kan bruke.

Det jeg fant:

| Kilde | Bilde | Brukt i skissen |
|---|---|---|
| [Danziger](https://www.danzigeronline.com/catalog/cut_flowers_catalog/bon-bon-scoop-french-vanilla/) | Bunt mot hvit bakgrunn, 3712 × 5568 | Ja: nærbildet i toppen |
| Danziger | Tre stilker mot hvit bakgrunn, 1000 × 1000 | Ja: i bedet og i listen |
| [Garden Club](https://gardenclubplants.com/products/scabiosa-bon-bon-scoop-pincushion-flower-french-vanilla) | I blomst ute, 2419 × 3024 | Ja: toppen «I blomst» |
| [Marginpar](https://www.marginpar.com/flowers/scabiosa-bon-bon-scooptm-french-vanilla) | Tre frilagte enkeltblomster, 1696 × 1058, og tre bilder fra blomsterdekoratører | Ja: bryllupsbuketten i toppen «I bukett» |
| [Kolster](https://www.kolster.nl/nl/producten/snijheesters/scabiosa/) | Ingen French Vanilla på siden deres. Flickr-albumet har «Vanilla Scoop» fra en eldre liste | Nei |

Kolsters åpne side viser tolv skabiosa, og navnene stemmer bare delvis med Danzigers liste i dag (blant annet Cherry Vanilla, Cotton Candy, Lollipop og Tutti Frutti). Bon Bon-sortene står ikke der. Om siden er utdatert, vet jeg ikke.

Hva vi kan bruke:

- **Ingen av bildene er klarert.** At et bilde ligger på nettet, gir ikke lov til å bruke det. Fotografen eller firmaet eier det.
- Danzigers [vilkår](https://www.danzigeronline.com/terms-of-use/) sier at ingenting på siden kan kopieres eller publiseres uten skriftlig godkjenning fra dem.
- Marginpars side sier at rettighetene tilhører Marginpar B.V. Flere av bildene deres har navngitt fotograf.
- Garden Club er en annen butikk. Hvem som har tatt bildet deres, vet jeg ikke.
- Jeg fant ingen bilder av Scoop med fri lisens. Søket var ikke grundig.

Veier til bilder vi faktisk kan bruke, den enkleste først:

1. **Spør den dere kjøper pluggene av.** Leverandører har som regel bildemateriell til sortene de selger, og kan sende det eller skaffe lov fra Danziger. Be om en skriftlig bekreftelse på at bildene kan brukes på nett og i sosiale medier.
2. **Spør Danziger direkte.** De har «Marketing Resources» med nedlastingsknapper på hver serieside, så bildene er laget for å brukes av dem som selger sortene. Vilkårene krever likevel godkjenning.
3. **Spør den som har tatt de nydelige bildene.** En melding til dyrkeren eller fotografen, med hva bildet skal brukes til og tilbud om navn ved bildet. Ta vare på svaret.
4. **Egne bilder** når plantene blomstrer.

Send meg gjerne lenker til bildene du har sett, så ser jeg hvem som eier dem.

## Scoop hos Danziger

Fire typer, 36 sorter. Hentet fra Danzigers sider for [Scoop](https://www.danzigeronline.com/series_cut_flowers/scoop/), [Focal Scoop](https://www.danzigeronline.com/series_cut_flowers/focal-scoop/), [Bon Bon Scoop](https://www.danzigeronline.com/series_cut_flowers/bon-bon-scoop/) og [Hoop Scoop](https://www.danzigeronline.com/series_cut_flowers/hoop-scoop/), og siden til hver sort, 2026-12-11. Fargeordene er oversatt fra deres beskrivelser.

| Type | Sorter | Danziger sier |
|---|---|---|
| Scoop | 15 | Blomster på 6–7 cm |
| Focal Scoop | 11 | Blomster på 8–10 cm, lang og sterk stilk, over 12 dager i vase |
| Bon Bon Scoop | 9 | Fylte, kulerunde blomster. Slipper ikke pollen. Holder 3–4 dager lenger enn annen skabiosa |
| Hoop Scoop | 1 | Tofarget med mønster |

**Scoop**

| Sort | Farge | Blomst | Vase |
|---|---|---|---|
| Banana | lys gul | 6 cm | 14+ dager |
| Coconut | hvit | 7 cm | 14+ dager |
| Milky | ikke oppgitt, hvit på bildet | ikke oppgitt | ikke oppgitt |
| Mascarpone | lys lavendel, «French Vanilla style» | 6,5 cm | 11 dager |
| Marshmallow Improved | rosa og hvit | 6 cm | 14+ dager |
| Candy | rosa | 6 cm | 14+ dager |
| Lavender | pastell lavendel | 6 cm | 14+ dager |
| Blueberry | lys lavendel, halvfylt | ikke oppgitt | ikke oppgitt |
| Raspberry | fuksia | 6 cm | 14+ dager |
| Raspberry Ripple | klar rød | 7 cm | 14+ dager |
| Red Apple | klar rød | 6 cm | 14+ dager |
| Dark Cherry | mørk rosa | 7 cm | 14+ dager |
| Red Velvet | mørk lilla | 7 cm | 14+ dager |
| Sweet Cherry | mørk lilla | 7 cm | 14+ dager |
| Blackberry | svart | 6 cm | 14+ dager |

Vasetallene for Scoop er fra forrige gjennomgang, der de fleste sto som «+14 days». De er ikke lest på nytt per sort.

**Focal Scoop**

| Sort | Farge | Blomst | Vase |
|---|---|---|---|
| White Improved | hvit | 9 cm | 18 dager |
| Lilac | pastell lilla | 8 cm | 14 dager |
| Lavender | pastell lavendel, lys blå | 8,5–9 cm | 14 dager |
| Bicolor Pink | mørk rosa og hvit | 8 cm | 14 dager |
| Popsicle | sterk rosa | 8,5 cm | 18 dager |
| Hot Pink | klar rød (Danziger skriver «bright red») | 8 cm | 14 dager |
| Berrybliss | magenta | 8 cm | 14 dager |
| Dark Purple | lilla | 8 cm | 14 dager |
| Purple Lace | lilla og hvit | 9 cm | 14 dager |
| Sugarplum | mørk lilla (står også som magenta) | 8 cm | 11 dager |
| Cranberry | svart | 8 cm | 14 dager |

**Bon Bon Scoop**

| Sort | Farge | Blomst | Vase |
|---|---|---|---|
| French Vanilla | hvit med rosa skjær («white blush») | 7 cm | 18 dager |
| Sweetness | lys lavendel | 9 cm | 18 dager |
| Punch | rosa og hvit | 7 cm | 18 dager |
| Pink Peppermint | pastell lilla. Tåler varme | 8 cm | 14 dager |
| Dark Lavender | mørk lavendel | 6,5–7 cm | 18 dager |
| Teaberry | mørk lavendel | 7 cm | 21 dager |
| Ube | mørk lavendel, «remarkably big» | 10 cm | 18 dager |
| Merlot | burgunder | 8,5 cm | 18 dager |
| Maraschino Cherry | svart. Trenger kjølig klima | 6 cm | 18 dager |

**Hoop Scoop**

| Sort | Farge | Blomst | Vase |
|---|---|---|---|
| Strawberry | rosa og hvit | 6 cm | 14 dager |

- Tallene er Danzigers egne for snitt, ikke fra en norsk hage.
- Danziger skriver «Pink Perppermint» på siden. Bildefilen heter Peppermint, og det er brukt her.
- Siden skriver «nesten svart» der Danziger skriver «black».
- **Hvilke sorter dere tar inn, er ikke bestemt.** Siden viser alle 36, og avstemningen er laget for å finne det ut. Resten av mockupen har fortsatt åtte Scoop.
- Om leverandøren deres faktisk kan levere alle 36 som plugger, vet jeg ikke. Listen bør kortes til det som kan bestilles.
- Bildene er Danzigers og er ikke klarert, se [`../design/assets/KILDER.md`](../design/assets/KILDER.md).

## Avstemningen er påmeldingen

Fra Marte 2026-12-11:

- De som skriver seg på, skal krysse av for minst én sort de gleder seg mest til.
- En knapp i toppen sender dem til «hvilken sort gleder du deg til», og det er et skjema som henter inn e-post.
- Det skal være tydelig at dette er en avstemning for å finne ut hva folk helst vil ha, og at det ikke binder til noe.
- E-postlisten er til for å si fra når pluggene kan bestilles.

```mermaid
flowchart LR
  A[Knapp i toppen] --> B[Kryss av for minst én sort]
  B --> C[E-post og Sett meg på ventelisten]
  C --> D[Du står på ventelisten]
  D --> E[Bekreft i e-posten]
```

Slik er det løst i skissen:

- **Ett skjema.** Sortene er avkryssingsbokser, e-postfeltet står nederst. Ingen e-postfelt andre steder på siden.
- **Minst én.** Sender man uten å ha krysset av, står det «Kryss av for minst én sort», og siden går tilbake til listen. Ugyldig e-postadresse stopper også.
- **Tre løfter over listen:** «Du binder deg ikke til noe», «Vi bruker stemmene når vi bestiller», «Du får e-post når pluggene kan bestilles». Det samme står igjen ved e-postfeltet: «Stemmen er ikke en bestilling».
- **Ordene skal ikke ligne en bestilling.** Marte: «Du har valgt 15 sorter» høres ut som en handlekurv. Nå står det «Dette gleder du deg mest til», og linjen nederst sier «3 favoritter».
- **Vinklingen Marte likte:** «Vi bruker stemmene når vi velger hvilke sorter vi tar inn.» Den står i «Slik blir det» og er tatt inn i teksten i toppen.
- **En linje nederst** viser hvor mange favoritter man har, og knappen «Sett meg på ventelisten» fører til e-postfeltet. Den forsvinner når feltet er i syne.
- **Påmeldingen skal synes.** Marte mente avstemningen trengte en tydeligere oppfordring til å sette seg på venteliste. Derfor er påmeldingen et mørkt felt med stor overskrift, og knappen sier hva man får («Sett meg på ventelisten»), ikke hva man sender.
- **Etterpå:** «Du står på ventelisten», takk for stemmen, hva man gleder seg mest til, og en lenke å dele.

### Hvor mange plugger

Marte spurte om vi kan få en pekepinn på hvor mange plugger folk vil ha, så vi tar inn nok, men lurte på om det er for mye å be om.

Løst som ett valgfritt spørsmål med ett trykk, ved siden av e-postfeltet: «Omtrent hvor mange plugger ser du for deg?» Svarene følger pakkene: noen få (3–6), rundt 12, 24 eller flere, vet ikke ennå. Under står det «Bare så vi tar inn nok. Du bestiller ingenting nå.»

- Antall per sort er ikke med. Det ville blitt en bestilling i praksis.
- Tallet sier noe om forholdet mellom sortene og om størrelsesordenen. Det er ikke et salgstall. Folk svarer gjerne mer enn de kjøper, så det bør brukes forsiktig.
- Spørsmålet kan tas ut uten at resten endres.

Stemmene er ikke lenger en plan på brettet. Siden lover ikke at det man stemte på, ligger klart når butikken åpner.

## Hvorfor skrive seg på nå

En liste uten fordel er bare et nyhetsbrev. Forslag: **listen får bestille et døgn før alle andre.** Dette står ikke på siden i runde 4. Der er listen bare til for å si fra, slik Marte beskrev den. Forslaget står fortsatt som åpent spørsmål.

- Det er en ekte fordel når antallet er begrenset.
- Det gir noe konkret å si i andre kanaler: «skriv deg på, så får du bestille først».
- Det gir to anledninger til å lage oppmerksomhet: når listen åpner, og når alle andre slipper til.

Et fast klokkeslett, for eksempel søndag kl. 19, gjør åpningen til et øyeblikk.

Ikke foreslått nå: plass i kø, premier for å verve, eller en teller som viser hvor mange som står på listen. En teller hjelper først når tallet er stort.

## E-postene

| Når | Emne | Går til |
|---|---|---|
| Med en gang | Takk for stemmen. Bekreft adressen din | Den som stemte |
| Når sortene er valgt | Disse Scoop-sortene tar vi inn | Alle bekreftede |
| Når det åpner | Nå kan du forhåndsbestille Scoop | Alle bekreftede |
| To dager før vi stenger | Siste dager for Scoop | Bare de som ikke har bestilt |

- Fire e-poster er nok. Folk har bedt om beskjed, ikke om et nyhetsbrev.
- E-post nummer to er ny. Den viser hva avstemningen ga, og gir en grunn til å skrive før salget.
- Etter slippet går bare de som krysset av for senere slipp, over i den faste listen.

## Samtykke

Markedsføring på e-post krever samtykke på forhånd, etter markedsføringsloven § 15. Forbrukertilsynet har en [veileder](https://www.forbrukertilsynet.no/lov-og-rett/veiledninger-og-retningslinjer/forbrukertilsynets-veiledning-markedsforing-via-e-post-sms-o-l), og Datatilsynet skriver om [nyhetsbrev og e-postlister](https://www.datatilsynet.no/personvern-pa-ulike-omrader/kundehandtering-handel-og-medlemskap/nyhetsbrev-epostlister-og-sms). Jeg har ikke lest dem i detalj.

Slik skissen er satt opp:

- Skjemaet sier hva man får: beskjed når pluggene kan bestilles. Det sier også at stemmen ikke er en bestilling.
- Senere slipp er et eget kryss, og det er ikke krysset av på forhånd.
- Adressen bekreftes med en lenke i første e-post. Det gir færre feilskrevne adresser og et bevis på at personen selv meldte seg på.
- Hver e-post har «Meld deg av».
- Vi tar vare på når og hvor samtykket ble gitt, og hvilken tekst som sto der.

Tekstene bør leses mot veilederen før siden går ut.

## Måling

Hver kanal får sin egen lenke, for eksempel `blomsterkollektivet.no/scoop?fra=instagram`. Da ser vi hvor påmeldingene kommer fra, og hvilken kanal det lønner seg å bruke tid på.

Tre tall holder: besøk, påmeldte og bekreftede, per kanal. Senere: hvor mange på listen som faktisk bestilte.

## Hva som trengs for å få den ut

Ventesiden trenger ikke butikken. Den kan ligge ute lenge før Medusa er satt opp.

| Trengs | Kommentar |
|---|---|
| Én side på blomsterkollektivet.no | Det som er skisset, som en vanlig nettside |
| En e-posttjeneste | Tar imot stemmer og adresser, sender bekreftelse og de fire e-postene. Må kunne lagre hvilke sorter hver adresse stemte på, og kanal, og eksportere listen |
| Lov til å bruke bildene | Skissen bruker Danzigers produktbilder av Scoop. De må klareres med Danziger eller leverandøren, eller byttes med egne |
| En dato | Når forhåndsbestillingen åpner |

Hvilken e-posttjeneste er ikke undersøkt.

Når butikken kommer, flyttes listen dit.

## Åpne spørsmål

Til Marte og Fjola:

- Hvilke av de 36 sortene kan leverandøren faktisk levere som plugger? Listen bør kortes til dem.
- Hvilken topp: Bedet, Nærbildet eller I blomst?
- Skal spørsmålet om antall plugger være med?
- Når åpner forhåndsbestillingen, og skal det være et fast klokkeslett?
- Skal listen få forsprang, og hvor lenge?
- Skal man kunne stemme på så mange man vil, eller for eksempel høyst fem?
- Skal siden si hvor mange brett det er, eller bare «begrenset antall»?
- Hvem står som avsender av e-postene? Det henger sammen med hvem som er selger, se [blomsterbonder.md](blomsterbonder.md).
- Hvilke kanaler skal brukes, og hvem av dere poster hvor?
