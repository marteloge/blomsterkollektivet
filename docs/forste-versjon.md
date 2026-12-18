# Første versjon: venteliste, slipp og handel

Status: vurdering og forslag 2026-12-15. Retningen ble endret 2026-12-16, se rett under.

## Endret 2026-12-16: rett på forhåndsbestilling

Fra Marte: vi dropper prelanseringen og ventelisten, og går rett på forhåndsbestilling med betaling. Design først, bygging når designet er landet.

| Bestemt | |
|---|---|
| Sortiment | 13 Scoop-sorter, 16 brett, 1 664 plugger. Se [import-scoop.md](import-scoop.md) |
| Pris | 75 kr per plugg. Pakker på 3, 6 og 12 av samme sort, med 5 og 10 % rabatt |
| Frakt | 79 kr per bestilling |
| Betaling | Vipps. Om beløpet kan trekkes ved bestilling, er ikke avklart, se [betaling.md](betaling.md) |
| Selger og importør | Fjola |
| Videresalg | Tillatt |

| Side | Status |
|---|---|
| Landingssiden, `index.html` | Skrevet om til forhåndsbestilling |
| Scoop-slippet, `scoop.html` | Ny. Tretten sorter med pakkevalg, bestillingen samlet nederst |
| Kassen | Ikke tegnet. Venter på svar om betaling og fraktsats |
| Ventesiden, `kommer.html` | Ligger igjen, men det lenkes ikke til den |
| Gamle slippsider, `slipp.html` og `brett.html` | Ligger igjen med den gamle modellen. Ikke i bruk for første slipp |
| Font og uttrykk | Ikke landet. Marte liker ikke landingssiden. Ny retning «Ark» i `design/ark/`, se [design.md](design.md), runde 7 |

Resten av dette notatet er vurderingen fra 2026-12-15 og beskriver ventelisten og den gamle slippsiden.

Fra Marte 2026-12-15:

- Vi skal lage en annerledes, visuell måte å handle planter på.
- Første versjon handler om tre ting: slipp, venteliste og handleopplevelse med handlekurv. Det er det som må på plass for at vi kan ta imot bestillinger på plugger.
- Frø og snitt skjules i de første versjonene.
- Toppen på ventesiden er utgave 7.
- Landingssiden er ikke laget, og skal være mer visuell.
- Fontene har ikke helt landet.
- Vi mangler flere bilder av blomstene, slik vanlige butikker har. Uklart hvordan de skal inn.

Grunnlaget for vurderingen er notatene i denne mappen og mockupen slik den så ut 2026-12-15, sett på i Chromium på 1505 px. Ingen kunder har prøvd noe av dette.

## Reisen fra venteliste til plugger i posten

```mermaid
flowchart LR
  A[Ventesiden] --> B[E-post: nå kan du bestille]
  B --> C[Landingssiden]
  C --> D[Slippet: velg plugger]
  D --> E[Kurv og kasse]
  E --> F[Kvittering]
  F --> G[Fyll på brettet]
  G --> H[Pakkes og sendes]
```

| Steg | Side i mockupen | Hvor langt |
|---|---|---|
| Ventesiden | `kommer.html` | Tegnet. Topp, om Scoop, om pluggen, avstemning med påmelding, om oss |
| E-postene | Ingen | Fire e-poster for ventelisten er skrevet i [venteliste.md](venteliste.md). Ordrebekreftelse, «vi pakker» og «sendt» finnes ikke |
| Landingssiden | `index.html` | Ikke tegnet. Toppen er en fargeflate, og første blomst ligger 1320 px ned |
| Slippet | `brett.html` | Tegnet for et blandet slipp med åtte Scoop-sorter som bare selges i pakke. Ikke tegnet for et slipp med bare Scoop |
| Se nærmere på en sort | `sort.html` | Tegnet. Ett frilagt hode og to små bilder |
| Kurven | `kurv.html` | Skisse av en idé: én kurv delt på flere bønder |
| Kassen: adresse, frakt, betaling | Ingen | Mangler |
| Kvittering | Ingen | Mangler |
| Bestillingen min, fylle på | `brett.html` som «har bestilt» | Tegnet på selve brettet. Veien inn mangler: lenke i e-post eller innlogging |
| Pakkes og sendt | Ingen | Står som tilstander i [slipp.md](slipp.md), ikke tegnet |
| Frakt, vilkår, kontakt | Ingen | Lenkene i bunnen går ingen steder |

## Det vi har som fungerer

- **Brettet.** Kunden ser det hun har valgt som blomster i groper, og tomme groper viser at det er plass til mer. Det er dette som gjør butikken annerledes enn en vanlig produktliste.
- **Frilagte blomsterhoder** som går igjen i lister, på brettet og i pakker.
- **Planteliste med pluss.** Rask når man velger mange sorter.
- **Ventesiden.** Avstemningen gir oss både adresser og tall på hva folk vil ha.
- **Modellen for slipp:** åpent til vi pakker, frakt én gang, fyll på uten ny frakt.
- **Ekte data for Scoop:** 36 sorter i fire typer, med farge, størrelse og to bilder av hver.

## Det som mangler

Ordnet etter hvor mye det stopper oss.

### 1. Første slipp er ikke tegnet slik det blir

- Ventesiden lover Scoop: 36 sorter i fire typer, og spør hvor mange plugger folk ser for seg.
- Slippet i mockupen er noe annet: kornblomst, ringblomst og andre arter, og åtte Scoop-sorter som bare kan kjøpes i ferdig pakke.
- Den som har stemt på French Vanilla og Candy, kommer altså til en side der hun ikke kan velge dem.
- Brettet viser aldri Scoop, fordi pakker ikke ligger på brettet. Det er funn 3 i [designreview.md](designreview.md), og det blir hele siden når slippet bare har Scoop.

Dette må avgjøres før slippsiden tegnes på nytt: selges Scoop plugg for plugg, bare i pakker, eller begge deler?

### 2. Kassen finnes ikke

Fra «Betal» på brettet og ut er ingenting tegnet: adresse, frakt, betaling, kvittering, og hvordan kunden kommer tilbake for å fylle på.

`kurv.html` løser et annet problem, nemlig flere bønder med hver sin betaling. Med ett slipp og én selger trengs det ikke ennå.

### 3. Selve slippet som øyeblikk

- Hva viser siden før den åpner, i det den åpner og når en sort er tom?
- «Få igjen» og «utsolgt» er ikke tegnet. Med et lite parti per sort blir det viktig den første timen.
- Skal ventelisten få komme inn før andre? Står som åpent spørsmål i [venteliste.md](venteliste.md).
- Tak per kunde per sort er ikke bestemt.

### 4. Landingssiden

Se forslaget under.

### 5. Bilder av blomstene

- I dag har en sort ett frilagt hode. Det sier farge og form, men ikke hvordan blomsten ser ut på stilk, i en bukett eller i bedet.
- Vi har et bilde til av alle 36 sortene: tre stilker mot hvit bakgrunn, fra Danziger. Etter at Bedet ble valgt bort som topp, brukes de ingen steder.
- Ingen av bildene er klarert. Se [`../design/assets/KILDER.md`](../design/assets/KILDER.md).

### 6. Fontene

- Ventesiden åpner i Allo. Resten av butikken åpner i Newsreader. Siden har altså to uttrykk i dag, avhengig av hvor man kommer inn.
- 2026-12-11 ble Newsreader valgt til titler. Samme dag: «Jeg liker Allo!» Ingen av delene er bestemt for hele butikken, og Fjola har ikke sett Allo.

### 7. Mobil

På mobil ligger første plugg man kan kjøpe 1993 px ned på slippsiden. Det er funn 1 i designreviewen. Et forslag er vist i mockupen med «Forslag på», men det er ikke bestemt. De fleste kommer fra Instagram på telefon.

### 8. Utenfor designet

Disse stopper en ekte bestilling uansett hvor ferdig designet er. De står som åpne spørsmål i [konsept.md](konsept.md) og [betaling.md](betaling.md):

- Har vi lov til å selge Scoop videre til privatkunder, og bruke Danzigers bilder?
- Import: registrering og plantesunnhetssertifikat.
- Hvem er selger, og hvem får pengene?
- Kan vi trekke beløpet ved bestilling, måneder før sending?
- Frakt av levende planter: hvem, hvor i landet, til hvilken pris?
- Pris per plugg og minste bestilling.
- Vilkår og angrerett for levende planter.

## Det vi bør vurdere

| Spørsmål | Forslag | Hvorfor |
|---|---|---|
| Er ventesiden og landingssiden to sider? | Avgjort 2026-12-15: to sider. Landingssiden forklarer kollektivet og har en stor seksjon om Scoop. Ventesiden er Scoop sin egen side | Marte: landingssiden skal selge konseptet, så flere ser at det er noe de selv kan bruke |
| Trenger vi kurven med flere bønder nå? | Nei. I første versjon er brettet kurven, og «Betal» går rett til kassen | Ett slipp og én selger. Kurven per bonde kommer når en tredje bonde har et slipp |
| Trenger vi «Planlegg» for slipp som ikke har åpnet? | Nei, ikke i første versjon | Avstemningen på ventesiden gjør samme jobb: den viser hva folk vil ha før vi bestiller |
| Trenger vi sidene for art og katalogen «Blomster»? | Sortssiden ja, resten kan vente | Med én art er slippet selv katalogen. Sortssiden trengs til bilder, fakta og QR-koden |
| Skal ferdige pakker være med? | Ja, to eller tre blandinger ved siden av enkeltplugger | For dem som ikke vil velge blant 36 |
| Hvor mange sorter tar vi inn? | Avgjøres av stemmene og av hvordan brettene fra Nederland er satt sammen | Hvis ett brett på 104 er én sort, må vi selge 104 av hver sort vi tar inn |

## Landingssiden

Første utgave er tegnet 2026-12-15 i [`../design/plukket/index.html`](../design/plukket/index.html), og skrevet om til forhåndsbestilling 2026-12-16.

Den har tre oppgaver: forklare hva Blomsterkollektivet er, vise første slipp, og gjøre andre blomsterbønder nysgjerrige på å ha et slipp selv.

| Seksjon | Innhold |
|---|---|
| Toppen | «Blomsterbønder slipper planter sammen», to setninger om kollektivet, og en rad med seks ulike plugger på samme linje, fra lav til høy. Knappen «Forhåndsbestill Scoop» og lenke til «Har du planter å slippe?». Bildene er laget av Marte med ChatGPT, se [pluggbilder.md](pluggbilder.md) |
| Første slipp | Et stort felt i slippets egen farge, rosa: «Scoop», hodene til de tretten sortene, antall sorter, pris, sendemåned og hvem slippet er fra. Knappen «Velg sorter» går til `scoop.html` |
| Neste og ledig | To små kort under: «Neste slipp: ikke bestemt ennå» med felt for e-postadresse, og et stiplet kort, «Ditt slipp?», som peker til seksjonen for bønder |
| Slik fungerer et slipp | Bilde av Scoop-pluggen og fire steg: du forhåndsbestiller, pluggene dyrkes, bonden sender, du planter ut |
| For blomsterbønder | Mørkt felt: «Har du planter å slippe?» med tre punkter (ditt eget navn, én ansvarlig bonde, solgt før du pakker) og «Ta kontakt» |
| Om oss | Samme seksjon som på ventesiden, med en setning om at vi står bak kollektivet og første slipp |

- Menyen før første slipp åpner er kortere: Scoop, Slik fungerer det, For blomsterbønder, Om oss. Brettet og katalogen kommer med butikken.
- Slippsiden (`slipp.html`) har fått det samme stiplede kortet nederst.
- Tekstene er forslag. «Ta kontakt» åpner e-post til `hei@blomsterkollektivet.no`, som er en plassholder.
- Toppen har vært prøvd med ni Scoop-hoder (Marte: toppen skal handle om plugger, ikke Scoop) og med seks plugger klippet ut av inspirasjonsbilder fra Instagram (Marte: ikke gode nok).
- Ikke med ennå: bedet med sortene på stilk, brettet vist stort, og bilder i bruk. De hører til når slippet tegnes.

## Forslag: bilder av blomstene

Det frilagte hodet beholdes som merket for sorten i lister og på brettet. Bildene kommer i tillegg, tre steder:

| Hvor | Hva |
|---|---|
| Sortssiden | Et stort bilde først, og en rekke under: hode, tre stilker, i bukett, hele planten, pluggen |
| I listen på slippet | Trykk på en sort åpner et panel med stort bilde, fakta og pluss-knapp, uten å forlate siden. Det gjør jobben en produktside gjør i en vanlig butikk |
| Landingssiden | Bedet med stilker, og tre store bilder i bruk |

Hvor bildene kan komme fra:

- **Danziger:** hode og tre stilker av alle 36, og stemningsbilder. Krever skriftlig ja. Det er det raskeste vi kan gjøre, og bør spørres om nå, gjennom leverandøren.
- **Egne bilder:** etter bildeoppskriften i [design.md](design.md). Scoop kan tidligst fotograferes sommeren 2027.
- **Bilder laget med KI:** greit som stemning i toppen hvis det står at det er en illustrasjon. Ikke som bilde av en sort eller av pluggen, fordi kunden da ser noe hun ikke får.

Bildene i [blomster.md](blomster.md) har i dag tre roller: portrett, hele planten og pluggen. Forslaget legger til «på stilk» og «i bruk».

## Fonter og farger

Fra Marte 2026-12-15: «Jeg vil at du selv skal tenke hva som vil se bra ut. Det er flere brands som skal selge fra siden, så fint å være litt anonym.»

Valgt og satt som standard på alle sider. Begrunnelsen står i [design.md](design.md), runde 5.

- **Font:** Allo i alt. Titlene er rolige: vekt 600 og bare litt runde, i stedet for tunge og helt runde. Ingen kursiv.
- **Farger:** papir og blekk, og bær til knapper. Fargeflater kommer fra slippet. Scoop er rosa.
- De tunge, runde titlene fra før kan fortsatt velges nederst på sidene («Allo, tung og rund»), så de to kan sammenlignes.

Marte og Fjola har ikke sett dette ennå.

## Rekkefølge

Fra Marte 2026-12-15: landingssiden, fonter, farger og ventesiden først. Slippet etterpå.

1. Landingssiden. Første utgave er tegnet.
2. Fonter og farger. Valgt, venter på Marte og Fjola.
3. Ventesiden ferdig, se listen under.
4. Slippet tegnet på nytt for Scoop, med pakker på 3, 6 og 12 og «en av alle».
5. Kasse, kvittering og veien tilbake til brettet.
6. Bildene: stilkbildene inn på sortssiden og i panelet. Spør om tillatelse parallelt.

## Det som gjenstår på ventesiden

Gjort 2026-12-15: menyen og bunnen er de samme som på landingssiden, «Om oss» peker til landingssiden, og siden har tittel og beskrivelse for deling.

Trenger svar fra Marte og Fjola:

- Hvilke av de 36 sortene leverandøren kan levere. Listen bør kortes til dem.
- Om ordet «ventelisten» skal stå i ingressen, på knappen og i takkemeldingen. Merkelappen «Venteliste» ble tatt ut fordi «det er jo ikke det heller».
- Om spørsmålet om antall plugger og krysset «Si også fra om senere slipp» skal være med.
- Om bildene i toppen og av pluggen, som er laget med KI, skal merkes som illustrasjon eller byttes.
- Fjola må godkjenne bildet av seg selv, og `@blomsteribyen` må bekreftes.

Må lages før siden kan ligge ute:

- En e-posttjeneste som tar imot stemmene, og bekreftelsen på e-post.
- En personvernside. Lenken i bunnen går ingen steder.
- En e-postadresse. `hei@blomsterkollektivet.no` er en plassholder.
- Delingsbildet må ha full adresse.

## Gjort 2026-12-15

- Toppen på ventesiden er utgave 7. De åtte andre og velgeren er tatt ut.
- Frø og snitt er skjult: «Frø» er ute av menyen og ute av kurven. Sidene `fro.html`, `bonde.html` og `foresporsel.html` finnes fortsatt, men det lenkes ikke til dem fra butikken.
- Rettet en feil funnet under gjennomgangen: plantelisten på `blomst.html` og bildevalget på `sort.html` var ødelagt av stilregler for toppen på ventesiden, som brukte de samme klassenavnene.
- Landingssiden er tegnet, og font og farger er satt som standard på alle sider.

## Svar fra Marte 2026-12-15

| Spørsmål | Svar |
|---|---|
| Plugg for plugg eller blandinger? | Ikke sikker. Kanskje pakker på 3, 6 og 12, og én pakke med «en av alle» |
| Er et brett på 104 én sort? | Tror det |
| Én selger? | Én person må stå for betalingen når flere bønder er med. Et slipp har en hovedbonde som kan invitere med seg andre, og som står ansvarlig |
| Kan «Planlegg» vente? | Ja |
| Fontene | Redd jeg låste meg til kursiv og så til Allo. Velg selv. Butikken bør være litt anonym, siden flere merker skal selge der |
| Samme side for venteliste og landing? | Nei, heller to sider. Landingssiden skal selge konseptet |

Følger av svarene:

- Med pakker på 3, 6 og 12 velger ikke kunden sort for sort. Da må avstemningen brukes til å sette sammen pakkene, og siden bør si det, så ingen tror de kan bestille akkurat sortene de stemte på.
- Hvis et brett er én sort, betyr «en av alle» at antall sorter vi tar inn, også er størrelsen på den pakken.
- Hovedbonden står i «Fra» på slippet og er den kunden betaler til. Det forenkler kassen til én betaling per slipp. [blomsterbonder.md](blomsterbonder.md) er ikke oppdatert med dette.
