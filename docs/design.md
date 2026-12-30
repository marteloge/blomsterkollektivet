# Design

Mål: rent og nordisk. Bildene skal bære uttrykket, designet rundt skal være stille.

## Referanser fra Fjola

Fonter og farger er lest ut av sidene 2026-12-10.

| Side | Typografi | Farger | Det som virker |
|---|---|---|---|
| [Aesme](https://www.aesme.co.uk/) | Serif i versaler med stor sperring (Serlio, Cormorant Garamond) | Hvit, varm brun tekst, én terrakottaflate | Stor tittel som overlapper bildet. Mye luft. |
| [New Botanic](https://www.newbotanic.se/) | Jost, geometrisk grotesk. Serif kun i logo | Kremgul bakgrunn `#F4ECDB`, nesten svart tekst | To store bildefliser som forside. Enkel meny. |
| [Zetas](https://zetas.se/collections/) | Montserrat | Off-white `#FAF8F4`, svart | Sentrert logo. Delt flate: tekst på farge, bilde kant i kant. |
| [Botania](https://botania.dk/) | Lett grotesk, titler i versaler med sperring | Hvit, svart | Fullbredde bilde. Produktkort uten ramme. |
| [Alma Proust](https://www.milliproust.com/garden-studio) | Cormorant Garamond, Playfair | Varm hvit, brun tekst `#645547` | Botaniske illustrasjoner. Enkel produktliste. |

Felles: lys varm bakgrunn, én font eller ett fontpar, nesten ingen pynt, store bilder. To leire: serif og romantisk (Aesme, Alma Proust) eller grotesk og stram (New Botanic, Zetas, Botania).

## Runde 1: tre retninger

Klikkbare mockups i [`../design/`](../design/index.html). Alle viser samme innhold: forside, «slik fungerer det», produktliste, produktside og «min bestilling».

Tilbakemelding 2026-12-10: usikker, alt så litt AI-generert ut, likte litt fra alle. Se runde 2 under.

### 1. Herbarium

Romantisk og klassisk, som en botanisk plansje.

- **Font:** Cormorant Garamond (titler i sperrede versaler, latinske navn i kursiv, brødtekst). Instrument Sans til små etiketter og knapper.
- **Farger:** papir `#FBF8F2`, lin `#EFE7DA`, rosestøv `#C8A49B`, salvie `#8C947D`, terrakotta `#6F463A`, umbra `#3F2A22`.
- **Kjennetegn:** terrakottaflate med tittel som overlapper bildet, stående bilder 4:5, tynne linjer, sentrert tekst.
- **Risiko:** serif i liten størrelse er tyngre å lese på mobil. Krever dempede bilder for å henge sammen.

### 2. Lysning

Stram nordisk minimalisme.

- **Font:** Jost i lett og normal vekt, ingenting annet.
- **Farger:** kalk `#FAF8F4`, havre `#F0EADC`, linje `#DEDAD0`, stein `#8B877E`, mose `#56614A`, kull `#1E1E1C`.
- **Kjennetegn:** sentrert ordmerke, delt forside, kvadratiske bilder kant i kant, fargeprikker som filter, tabell for plantefakta.
- **Risiko:** ligner mange nordiske nettbutikker. Særpreget må komme fra bildene.

### 3. Fargekart

Moderne og leken. Fargene hentes fra blomstene.

- **Font:** Instrument Serif (store titler, kursiv som aksent) og DM Sans.
- **Farger:** krem `#F7F2E8`, marshmallow `#F0D4CF`, lavendel `#CDC4E3`, smør `#F1DE9C`, blad `#2E4A3B`, bjørnebær `#4A1C33`.
- **Kjennetegn:** hver sort får sin egen fargeflate, buede bilder, runde knapper, «velg etter farge» som hovedinngang. Spiller på is-navnene i Scoop-serien.
- **Risiko:** lengst unna «enkelt». Fargeflatene konkurrerer med bildene hvis bildene er urolige.

## Runde 2: Plukket

Mockup: [`../design/plukket/`](../design/plukket/index.html). Første versjon var én side. Runde 3 under gjorde den om til flere.

### Hvorfor runde 1 så generert ut

- Arkivbilder med ulik stil, lys og bakgrunn. Referansene til Fjola lever av én gjennomført bildestil.
- Samme oppskrift i alle tre: stort toppbilde, tre punkter, rutenett med kort. Bare farger og fonter var byttet.
- Fonter og former som er overalt akkurat nå (Cormorant, Jost, Instrument Serif, avrundede pastellkort).
- Ingenting i designet kom fra produktet. Det kunne vært en hvilken som helst butikk.

### Ideen

Blomstene er designet. Frilagte blomsterhoder ligger på papir, som når man plukker og legger på bordet. Alt annet er papir, blekk og tynne linjer.

- **Forsiden** er et bord med blomsterhoder og sortsnavn i kursiv. Det er også fargekartet.
- **Pakken er et brett.** Kunden fyller groper med blomster, 6, 12 eller 24. Tomme groper viser at det er plass til mer. Det gjør «legg til frem til sending» til noe man ser, ikke noe man må lese seg til.
- **Sortimentet er en liste**, ikke et rutenett. Folk som kjøper plugger velger mange sorter på én gang, og da er en planteliste med pluss-knapp raskere enn å gå inn og ut av produktsider.
- **Vekst som tidslinje:** frøblad, knopp, blomst, stilk. Viser hva som skjer fra bestilling til sending.

Fra runde 1: serif, kursiv og plansjefølelsen fra Herbarium. Roen, linjene og fraværet av bokser fra Lysning. Farge som inngang og is-kulene fra Fargekart, men med ekte blomster i stedet for fargeflater.

### Font og farger

- **Font:** Sorts Mill Goudy (alt av tekst, kursiv til latinske navn og sortsnavn). Schibsted Grotesk til små etiketter og knapper. Schibsted Grotesk er norsk.
- **Farger:** papir `#F5F1E8`, kartong `#E9DFCB`, linje `#DAD2C3`, dus `#8A8175`, bær `#6B2138`, blekk `#26221E`. Bær brukes bare ved hover. Fargene kommer fra blomstene.

### Bildeoppskrift

Uttrykket står og faller på at alle blomstene er tatt på samme måte. Det er enkelt å gjøre selv:

1. Klipp blomsten, legg eller hold den mot en rolig bakgrunn. Skygge eller overskyet, ikke direkte sol.
2. Ta bildet rett ovenfra for blomsterhoder, rett fra siden for hele stilker. Mobil holder.
3. Frilegg med `tools/frilegg` (se toppen av [`../tools/frilegg.swift`](../tools/frilegg.swift)). Den bruker samme funksjon som «løft motiv» i Bilder på Mac.

Blomstene i mockupen er frilagt slik fra bilder på Wikimedia Commons. Scoop-sortene er fra 2026-12-11 Danzigers egne produktbilder, frilagt på samme måte. De er ikke klarert for bruk, se [`../design/assets/KILDER.md`](../design/assets/KILDER.md).

### Risiko

- Krever ett bilde per sort i samme stil. Uten det faller uttrykket.
- Frilegging gir av og til en hard kant. Må sees over per bilde.

## Runde 3: slipp

Mockup: [`../design/plukket/`](../design/plukket/index.html). Tilbakemelding 2026-12-10: begynner å ligne noe. Bygg rundt slipp, lag egne sider for slipp og plugger, fjern tidslinjen, forsiden kan være mer om blomster og pluggplanter.

| Side | Fil | Innhold |
|---|---|---|
| Landingssiden | `index.html` | Ny 2026-12-15: forklarer kollektivet, viser første slipp og inviterer flere blomsterbønder. Se [forste-versjon.md](forste-versjon.md). Før det: «Plugger i april, buketter i juli» med slippene under |
| Slipp | `slipp.html` | Alle slipp med status, sendeuke og sorter. Sist sluppet øverst |
| Ett slipp | `brett.html?slipp=april` | Brettet til venstre. Ferdige pakker og enkeltplugger til høyre |
| Planlegg | `brett.html?slipp=mai` | Samme side for et slipp som ikke har åpnet. Alt blir plan |
| Blomster | `blomst.html` | Alt vi driver frem, ordnet etter art |
| Én art | `art.html?id=…` | Alle sortene, dyrkeråd og QR-merkelapp |
| Én sort | `sort.html?id=…` | Plantefakta, slipp, søskensorter, tre bilder og QR-merkelapp |
| Frø | `fro.html` | Skjult i første versjon fra 2026-12-15. Skisse av en idé: plukk og miks, liten og stor pose, kurven vist som poser med blomsterportrett, filter med fire felt. Se [fro.md](fro.md) |
| Ventesiden | `kommer.html` | Siden før første slipp. Topp med bilde og knapp, om Scoop, om pluggen, og en avstemning over 36 sorter som også er påmeldingen. Se [venteliste.md](venteliste.md) |
| Kurven | `kurv.html` | Skisse av en idé: én kurv delt per slipp, med egen frakt og egen betaling til bonden som har slippet. Se [blomsterbonder.md](blomsterbonder.md) |
| Bonden | `bonde.html` | Skjult i første versjon fra 2026-12-15. Skisse av en idé, designrunde 2: denne uken som blomster på rad, sesongen som kalender eller hjul, ukeliste med filter, deling. Kan vises som besøkende, butikk eller bonde. Se [stilker.md](stilker.md) |
| Forespørselen | `foresporsel.html` | Skjult i første versjon fra 2026-12-15. Skisse av en idé: forespørsel på stilker som dialog med versjoner, «Send endring», godkjenning fra begge og e-post. Se [stilker.md](stilker.md) |

Endret fra runde 2:

- Tidslinjen er fjernet.
- Forsiden: toppen er en ren fargeflate inntil videre. Fargen settes med `--topp` i `plukket.css`. Jobbes med senere.
- Brettet har tre tilstander som vises ulikt: bestilt, ny (rød prikk) og planlagt (stiplet og blek).
- Brettet vokser med en rad når det fylles. Faste størrelser er borte, de ferdige pakkene gir 3, 6 og 12.
- Ferdige pakker ligger øverst i slippet, enkeltpluggene under, gruppert på ettårige og flerårige.
- Valgte pakker står som egne linjer under brettet. Brettet viser bare enkeltplugger og har fokus.
- Scoop selges bare i pakke i mockupen, se [slipp.md](slipp.md).
- Sortimentet i mockupen er bredere enn skabiosa. Scoop er én serie blant flere.
- Nederst i mockupen kan man bytte mellom «ny kunde» og «har bestilt».

### Font

Tilbakemelding 2026-12-11: Sorts Mill Goudy er for tynn, og prisene blir utydelige. Goudy har også gammeldagse tall som står ujevnt på linjen.

- Priser og beløp står nå i Schibsted Grotesk med jevne tall, uansett hvilken font resten har.
- [`../design/plukket/fonter.html`](../design/plukket/fonter.html) viser samme tekst i ni valg: Goudy, Newsreader, Literata, Fraunces, Vollkorn, Newsreader med grotesk brødtekst, bare grotesk, og to med Allo.
- Fonten kan byttes fra velgeren nederst på alle sidene. Valget huskes i nettleseren.
- Bestemt 2026-12-11: Newsreader til titler. Font til resten er ikke bestemt. Anbefaling i [designreview.md](designreview.md).

### Allo

Marte spurte 2026-12-11 hvordan [Allo](https://allo.joshpuckett.me/) kan fungere, og åpnet for å tenke nytt.

Hva fonten er, fra [spesimenet](https://allo.joshpuckett.me/) og [kildekoden](https://github.com/joshpuckett/allo):

- En rund grotesk av Josh Puckett, tegnet på nytt med Inter som utgangspunkt. Laget for skjerm og grensesnitt.
- Gratis, SIL Open Font License 1.1. Kan brukes kommersielt og legges på egen server. Ligger ikke på Google Fonts.
- Variabel i vekt (100 til 900) og rundhet (0 skarp, 50 vennlig, 100 rund). Optisk størrelse stilles automatisk.
- Jevne tall, brøker, piler og symboler som ✕ → ✓ ★ ♥. Egne tegnede skråsnitt i hver vekt.
- Har æ, ø og å.

To forsøk i mockupen, begge i fontvelgeren:

| Valg | Hva som skjer | Uttrykk |
|---|---|---|
| Allo (hele siden) | Én font til alt. Titler er tunge og helt runde, tekst er vanlig vekt og halvrund. Kontrasten i overskrifter lages med vekt i stedet for kursiv. Knapper, brett, poser og hjørner er rundet for å følge bokstavene | Vennlig, ung, moderne butikk. Mindre herbarium |
| Newsreader + Allo | Titler som før. Allo erstatter Schibsted Grotesk i brødtekst, småtekst, knapper og priser | Som i dag, litt mykere i det lille |

Vurdering:

- Hele siden i Allo fungerer bedre enn ventet. De frilagte blomstene og tunge, runde titler står godt sammen, og siden ser mindre generert ut enn med serif og kursiv på kremhvitt.
- Det som taper seg er det botaniske. Latinske navn og plantefakta føles mer som en app enn som en frøkatalog.
- I lister og småtekst ligger Allo tett på Inter. Der er den lettlest, men ikke særpreget. Særpreget kommer i stor størrelse, tung vekt og full rundhet.
- Rund font krever runde former. Med skarpe knapper og bokser ser den feilplassert ut.
- Filen er stor: 952 kB for hele den variable fonten. Med fast rundhet er den 385 kB. Skal vi ha to rundheter, bør vi lage et eget utsnitt før lansering.
- Fonten er ny (første versjon november 2026) og oppdateres ofte. Vi bør låse en versjon og ha filene selv.

Marte 2026-12-11: «Jeg liker Allo!» Ikke bestemt for hele siden ennå, og Fjola har ikke sett den.

### Logo i Allo

Marte ba om lek med logoen i Allo. [`../design/plukket/logo.html`](../design/plukket/logo.html) viser forsøkene, hvert på lyst, på farge og i liten størrelse. De fleste kan velges og står da i toppen på alle sidene. Numrene står fast.

Runde 1:

| Nr | Navn | Idé |
|---|---|---|
| 1 | Tung og lett | «Blomster» tung, «kollektivet» lett. Vektene bytter plass når man holder over |
| 2 | Små bokstaver | Ett ord, tungt og helt rundt |
| 3 | Stablet | To linjer, til esker og etiketter |
| 4 | Blomst som o | Den første o-en er et frilagt blomsterhode som byttes ut. Logoen kan følge slippet eller sesongen |
| 5 | Brettet som merke | Åtte prikker som gropene i brettet, to av dem plantet. Merket kan stå alene |
| 6 | Vokser | Vekten øker bokstav for bokstav |
| 7 | Stempel | Rundt merke med blomst i midten, til klistrelapper og profilbilde |
| 8 | Monogram | «bk» i sirkel, til nettleserfanen |

Vurdering:

- Nr. 4 er den som er vår egen. Den bruker det samme som resten av siden, frilagte blomsterhoder, og den kan forandre seg uten at logoen slutter å være gjenkjennelig.
- Nr. 1 eller 2 er de trygge. De tåler alle størrelser og trenger ikke bilde.
- Nr. 5 knytter logoen til brettet, men prikkene blir fort utydelige når logoen er liten.
- En logo er sjelden bare én variant. Et rimelig sett er ordmerke (1, 2 eller 4), stablet til trykk (3), stempel (7) og monogram (8).
- Blomsten i nr. 4 og 7 må være et bilde. På trykk i én farge trengs en variant uten, altså nr. 1 eller 2.
- Teksten i stempelet, «plugger og frø», er funnet på.

Runde 2, etter at Marte pekte på at Allo har flere måter å leke på. Hvert forsøk bruker noe fonten selv kan:

| Nr | Navn | Fra fonten | Idé |
|---|---|---|---|
| 9 | Hale på l | Alternativ l med hale | De tre l-ene får en liten hale, som spirer |
| 10 | Blomst på i-en | i uten prikk | Prikken over i-en er et blomsterhode |
| 11 | Prikk som o | Sirkelrund o ved full rundhet | O-ene er fargeprikker. Virker uten bilde |
| 12 | Springer ut | Rundhet og vekt i bevegelse | Fra tynn og kantet til tung og rund. I toppen én gang per sidelasting |
| 13 | Eng | Vekt per bokstav, i bevegelse | Vekten ruller gjennom ordet. I toppen står bølgen stille til man holder over |
| 14 | Rett og skrå | Tegnet skråsnitt | «Blomster» tung og rett, «kollektivet» lettere og skrå |
| 15 | Årgang | Hevede tall | Årstallet som hevet tall, til frøposer og esker |
| 16 | Med piler | Piler som oppstår av `->` | Ordmerke med undertekst: frø → plugg → bukett |
| 17 | Bonde ✕ bonde | Symbolet ✕ | Signatur for et slipp to bønder lanserer sammen |
| 18 | b med blomst | Tung, rund b | Ikon der blomsten er buen i b-en |

Vurdering av runde 2:

- Nr. 11 løser svakheten ved nr. 4. Den har samme idé, en o som er noe annet, men trenger ikke bilde og tåler trykk og små størrelser. De to kan være samme logo i to utgaver: blomst på skjerm, prikk på trykk.
- Nr. 12 og 13 er det bare en variabel font kan gjøre. De er for skjerm. Begge trenger en stillestående form til alt annet, og den formen er nr. 2 og nr. 6.
- Nr. 17 er ikke en logo for butikken, men et system for slipp. Den passer til ideen om blomsterbønder i [blomsterbonder.md](blomsterbonder.md).
- Nr. 9 er den roligste. Halen gir særpreg uten bilde, farge eller bevegelse.
- Nr. 10 og 18 er svakest. Blomsten på i-en blir en liten flekk i liten størrelse, og i nr. 18 dekker blomsten buen helt, så b-en er vanskelig å lese.
- Underteksten i nr. 16 og årstallet i nr. 15 er funnet på.

Modellen bak står i [slipp.md](slipp.md) og [blomster.md](blomster.md).

## Runde 5: en nøytral butikk

2026-12-15. Marte: fontene har ikke landet. Hun var redd jeg hadde låst meg til kursiv og så til Allo, og ba meg velge selv. Flere merker skal selge fra siden, så butikken bør være «litt anonym».

Det endrer oppgaven. Blomsterkollektivet er stedet, ikke stemmen. Stemmen er bonden som har slippet, og blomstene.

### Font

Seks utgaver ble satt opp med samme innhold: tittel, undertittel, ingress, en rad med sort og pris, knapp og småtekst.

| Utgave | Vurdering |
|---|---|
| Allo, tung og helt rund (slik den var) | Sterkest personlighet. Vennlig og ung, men det er butikkens stemme, ikke bondens |
| **Allo, vekt 600 og litt rund** | Rolig og tydelig. Fortsatt litt myk, så den ikke ser ut som en hvilken som helst grotesk. Valgt |
| Allo, vekt 500 og ikke rund | Helt nøytral, men ligner Inter og alt annet |
| Schibsted Grotesk | Bredere og mer avisaktig. Tar mer plass i titler |
| Instrument Sans | Ryddig, litt smal. Ingenting galt, ingenting eget |
| Hanken Grotesk | Den mest anonyme. For lite igjen |

Valgt: Allo i alt, med rolige titler.

- Titler: vekt 600, rundhet 30, tett sperring. Hierarkiet kommer fra størrelse, ikke fra tunge og lette ord om hverandre.
- Brødtekst og småtekst: som før, rundhet 30 i stedet for 50.
- Ingen kursiv. Merkenavnene til bøndene står rett og i lettere vekt.
- Logoen er uendret: «Blomster» tung, «kollektivet» lett.
- Én font som kan ligge på egen server. Mockupen laster fortsatt Google Fonts for de andre valgene i fontvelgeren.

Grunnen til å bli i Allo og ikke bytte: Marte liker den, lister, priser og knapper var allerede gode, og det som gjorde den høylytt var innstillingene, ikke fonten.

I mockupen er dette standard på alle sider. «Allo, tung og rund (før)» står i fontvelgeren nederst, så de to kan sammenlignes. Fontprøvene i `fonter.html` viser begge.

### Farger

| Farge | Kode | Brukes til |
|---|---|---|
| Papir | `#F5F1E8` | Bakgrunn |
| Blekk | `#26221E` | Tekst, og mørke felt som «For blomsterbønder» |
| Dus | `#6A6257` | Sekundær tekst. Mørkere enn før (`#8A8175`), som bare ga 3,4:1 mot papiret. Nå 5,3:1 |
| Linje | `#DAD2C3` | Tynne streker |
| Kartong og grop | `#E9DFCB`, `#DCCFB5` | Brettet |
| Bær | `#6B2138` | Butikkens egen farge: hovedknapper og lenker ved hover |
| Rosa | `#F3D9DF` | Scoop-slippets farge |

Regelen: butikken er papir, blekk og bær. Fargeflater kommer fra slippene. Hvert slipp har én farge hentet fra blomstene sine, og den brukes på slippets felt på landingssiden og på påmeldingsfeltet på ventesiden. Neste slipp får sin egen.

Det gir bøndene plass til å være forskjellige uten at butikken skifter utseende.

## Runde 6: Marte er ikke fornøyd med Allo

2026-12-16. Marte: «Jeg er fortsatt ikke fornøyd med fonten Allo.» Hun har ikke sagt hva som skurrer.

Fem alternativer er lagt i fontvelgeren nederst på sidene. Alle bruker samme oppsett som Allo: runde knapper, vekt som hierarki, ingen kursiv. Bare skriften er byttet.

![Toppen på landingssiden i seks fonter](bilder/fontforslag-forside.png)

| # | Font | Hva den gir | Adresse |
|---|---|---|---|
| 1 | Allo | Slik siden er i dag. Tett og litt rund | `?font=allo` |
| 2 | Schibsted Grotesk | Norsk, rett og nøytral. Minst personlighet, mest «anonym» | `?font=schibsted` |
| 3 | Albert Sans | Geometrisk og åpen. Lettere og luftigere enn Allo | `?font=albert` |
| 4 | Familjen Grotesk | Svensk. Litt egenart i a og g, og smalere | `?font=familjen` |
| 5 | Bricolage Grotesque | Mest karakter av groteskene. Tung og litt kantete | `?font=bricolage` |
| 6 | Newsreader i titler, Schibsted i tekst | Serif i overskriftene og grotesk i alt annet. Roligere og mer som en bok om planter | `?font=serif-grotesk` |

Min vurdering:

- 2, 3 og 4 ligger nær Allo. Bytter dere til en av dem, er forskjellen liten, og det som skurrer i dag, blir trolig med.
- 6 er det eneste som endrer uttrykket. Serifen står godt til pluggbildene, og siden ligner mindre på andre nye nettbutikker.
- Jeg ville valgt 6 hvis Allo oppleves for teknisk eller for lik alt annet, og 2 hvis den oppleves for rund eller leken.

Ikke bestemt. Allo står fortsatt som standard.

Logoen er tegnet i Allo. Byttes fonten, må logoen ses på igjen.

## Runde 7: Ark

2026-12-16. Marte liker fortsatt ikke landingssiden, og tror ikke hun liker fonten. Hun viste til [milliproust.com](https://www.milliproust.com/garden-studio/p/cutting-garden-collection-mydkx): «Er noe med illustrasjonene og følelsene.» Tre krav:

- Butikken skal ta lite plass, fordi flere bønder og merker selger her. Den skal likevel være elegant.
- Siden handler om pluggplanter generelt, ikke om Scoop.
- Den skal ikke se KI-laget ut.

Mockup: [`../design/ark/index.html`](../design/ark/index.html). Bare landingssiden er tegnet.

![Toppen på landingssiden i retningen Ark](bilder/ark-forside.png)

### Hva forbildet gjør

| Hos Milli Proust | Hos oss til nå |
|---|---|
| Lett serif (Cormorant Garamond), varm brun tekst på nesten hvitt | Tung, rund grotesk, nesten svart |
| Fotografier i dagslys, tatt av dem selv | KI-bilder og frilagte blomsterhoder med skygge |
| Håndtegnede blomster på frøposene | Ingen tegninger |
| Lite navnetrekk i versaler, midtstilt | Logo og stor overskrift som selger |
| Rette hjørner og tynne linjer | Runde knapper, runde kort og fargefelt |

### Hva Ark gjør

- **Butikken er papir, én serif og tynne linjer.** Navnet står lite, i sperrede versaler. Ingen logo, ingen farge som er butikkens egen.
- **Plansjene er det første man ser.** Fem håndkolorerte plansjer fra 1787 til 1897, av planteslag som selges som plugger. De er ekte trykk og i det fri, se `design/assets/KILDER.md`.
- **Slippene står som en liste, ikke som kort.** Én rad per slipp: hva, hvem det er fra, fakta, og lenke. Bonden har sin egen kolonne. Scoop er én rad blant flere.
- **Bøndene har sin egen seksjon** med portrett og merkenavn. Det er der merkene får plass.
- **Ingen KI-bilder.** Pluggraden og det rosa Scoop-bildet er ikke med.
- **Font:** EB Garamond i alt. Etiketter i små, sperrede versaler. Kursiv bare på latinske navn.
- **Farger:** papir `#FAF7F2`, blekk `#33291F` (varm brun), dus `#7B6C5D`, linje `#DED5C7`, rosa `#F0E2DC` til varsellinjen.

### Lærdom fra runde 1

Herbarium i runde 1 brukte også serif og plansjefølelse, og så generert ut. Grunnene står under runde 2: arkivbilder i ulik stil, samme oppskrift som alle andre, og fonter som er overalt. Ark skiller seg på tre punkter:

- Bildene har én stil og er ekte: trykk fra samme tradisjon.
- Oppskriften er en katalog med rader, ikke toppbilde, tre punkter og kort.
- EB Garamond i stedet for Cormorant, som var en av fontene som var overalt.

### Det jeg ikke kan lage

Følelsen hos Milli Proust kommer mest fra egne fotografier og egne tegninger. Det kan ikke jeg lage.

| Vei | Hva det gir | Hva det krever |
|---|---|---|
| Gamle plansjer i det fri | Tegnet uttrykk med en gang, gratis | Ingen. Men andre kan bruke de samme |
| Egne fotografier i dagslys | Det sterkeste mot KI-preg: en hånd som holder en plugg, en bukett, bedet | At dere tar dem. Plugger finnes tidligst i april |
| En tegner | Eget uttrykk, slik Milli Proust har | Penger og tid |
| Danzigers stilkbilder | Ekte bilder av sortene, brukt som plansjer | Tillatelse, Martin er spurt |

### Ikke gjort

- Slippsiden og kassen er ikke tegnet i Ark. `ark/index.html` lenker til `plukket/scoop.html`, som har det gamle uttrykket.
- Bildet under «Hva er en plugg?» er et arkivbilde fra Unsplash.

Marte 2026-12-16: «Var litt flatt.» Se runde 8.

## Runde 8: hodene bærer siden

2026-12-16. Jeg spurte hva som var flatt, i stedet for å gjette en gang til. Svarene:

| Spørsmål | Svar |
|---|---|
| Hva var flatt? | Ingen ekte bilder, ingenting som lever. Og «alt?» |
| Hva har du likt best til nå? | Blomsterhodene, runde som iskremkuler |
| Egne bilder? | Lite. Nye må tas til våren |

Det hun liker, er altså det eneste i mockupen som er ekte fotografier med farge og dybde. Plansjene var tegninger og landingssidene før det var KI-bilder.

Samme ramme som i runde 7, men bildene er byttet:

![Toppen på landingssiden med blomsterhoder](bilder/ark-forside-2.png)

- **Et bord med blomsterhoder øverst.** 23 hoder av mange planteslag, fra hvitt via gult, rosa og rødt til blått. De ligger litt over hverandre, går ut over kantene og flytter seg litt i ulik fart når man ruller.
- **Scoop stablet som kuler** i slippet: én øverst, så tre, fire og fem. Tretten sorter.
- **Et hode over hvert steg** i «Slik fungerer det».
- **Plansjene er tatt ut.** Filene ligger igjen i `design/assets/plansjer/`.
- **Arkivbildet av pluggbrett er tatt ut**, og seksjonen «Hva er en plugg?» med det. Den kommer tilbake når det finnes et eget bilde av en plugg.

Hodene som ikke er Scoop, er fra Wikimedia Commons med lisenser som krever navngivelse. Scoop-hodene er Danzigers. Ingen er klarert, se `design/assets/KILDER.md`.

Åpent: fonten. Marte krysset ikke av for den, men hun har sagt at hun ikke tror hun liker den.

Marte 2026-12-16: «Neineinei.» Se runde 9.

## Runde 9: fire forslag uten føringer

2026-12-16. Marte ba om å starte nesten på ny: fire designere, ingen innspill fra henne om utseende, både landingsside og bestilling. «Dette skal være en annerledes måte å selge OG kjøpe pluggplanter på.»

Hver designer fikk de samme faktaene (hva som selges, hvem som selger, slippet, priser, bildene som finnes) og forbud mot å se på de gamle mockupene. KI-bildene fikk de ikke bruke. Jeg ga hver av dem ett startpunkt, for at de ikke skulle ende på samme sted: pluggen, bedet, bøndene og tiden. Det var mitt valg, ikke Martes.

Oversikt: `design/runde9/index.html`. Hvert forslag har `index.html`, `bestill.html` og `NOTAT.md`.

| | Idé | Kjøpet |
|---|---|---|
| A | «Kjøp en plass i brettet.» Slippet er et brett med én kolonne per sort | Pakkene fyller «Ditt brett», som kan vises i april eller som blomst. Foreslår å bytte 6 + 3 + 3 til én pakke på 12 |
| B | «Hva vil du klippe i juli?» Et bed sett ovenfra, som kan dras gjennom året | Pakkene planter i «Bedet ditt». Tre ferdige forslag til bed, og fargefilter |
| C | «Ta plass i bondens brett.» Slippene som liste med bondens navn | Hver sort viser hele beholdningen som ruter, én per plugg |
| D | «Kjøp våren før den finnes.» Et brett som kan dras gjennom tiden | Pakkene fyller «Ditt brett». Kvitteringen er en planteetikett |

Det jeg ser:

- **De fire ligner hverandre.** Alle har mørk brun bakgrunn, tung grotesk og én sterk farge. A, C og D har samme idé, brettet. Bare B har en annen. Startpunktene hjalp lite.
- **Felles for alle:** kurven er byttet ut med noe du fyller og ser, og antall plugger igjen vises per sort. Det er dette som er annerledes ved kjøpet.
- **Alle bestillingene virker** fra valg til kvittering, med rabatt, 79 kr frakt og sperre når en sort er tom. Jeg har åpnet alle åtte sidene på 1505 og 390 piksler: ingen brutte bilder, ingen rulling sidelengs. Selve gjennomklikkingen har designerne gjort, ikke jeg.
- **Brettene og spirene er tegnet**, ikke fotografert. Blomsterhodene er de samme Danziger-bildene som før, ikke klarert.

Funn underveis: 104 plugger går ikke opp i pakker på 3, 6 og 12. To plugger per brett blir stående igjen, 23 i hele slippet. De kan være reserve for planter som dør.

Marte 2026-12-16: liker ingen av dem. Vil ha rent og nordisk, og ikke tegnede illustrasjoner. Blomsterkollektivet skal være en side som formidler andres produkter. Hun spør hvordan vi kan få hjelp av noen som kan grafisk design.

## Runde 10: Ren

2026-12-16. Marte pekte på et skjermbilde av to produktkort (`kilder/referanse-kort-2026-12-16.png`) og sa at fonten var fin: **Instrument Serif** i overskrifter og logo, **Manrope** i brødtekst og knapper. Hvor skjermbildet er fra, vet jeg ikke.

Dette er første gang uttrykket kommer fra noe hun har pekt på, og ikke fra noe jeg har funnet på. `design/ren/index.html` følger skjermbildet tett:

![Kortene i retningen Ren](bilder/ren-kort.png)

| | Valg | Hentet fra |
|---|---|---|
| Skrift | Instrument Serif og Manrope | Marte |
| Farger | Bunn #FAF8EE, tekst #17311E, grønn #1C4026, dus #566552, linje #CDD2C0 | Målt i skjermbildet |
| Kort | Bilde med runde hjørner og rund pluss-knapp, navn og pris på én linje, tynn strek, to fakta nederst | Skjermbildet |
| Bilder | Danzigers bilder av tre stilker, frilagt, på en ensfarget flate (#E2DACA) | Mitt valg. Skjermbildet har fotografier på murpuss |

Siden har navnetrekk, én overskrift, slippet med de 13 kortene, bøndene og en invitasjon til nye bønder. Ingen tegninger. Pluss-knappen legger til tre plugger, og en stripe nederst viser antall og sum med frakt.

Ikke gjort: kassen. Toppen har ingen bilder, fordi vi ikke har noe eget å sette der.

## Runde 11: tre deler, tre forslag

2026-12-16. Marte luket i innholdet. Landingssiden skal ha tre deler og ikke mer:

1. En topp som sier hva siden er: en felles side der blomsterbønder selger blomster og planter til flere i Norge, store og små.
2. En seksjon med en plugg: hva det er, og hvorfor kjøpe det.
3. En liste med åpne og kommende dropp.

Hun vil jobbe med logo, skrift, farger og innhold. Rent og nordisk. Ordet er nå «dropp», ikke «slipp».

`design/runde11/index.html` viser tre forslag side om side, med logo, skriftprøve og farger. `side.html?v=a`, `b` og `c` er hele siden.

![Oversikten i runde 11](bilder/runde11-oversikt.png)

| | Logo | Skrift | Farger | Topp |
|---|---|---|---|---|
| A | Ett ord i serif | Instrument Serif og Manrope (Martes valg i runde 10) | Krem og mørk grønn | «Planter og blomster fra blomsterbønder», stående bilde til høyre |
| B | Små bokstaver, tett grotesk | Host Grotesk i alt | Kritthvit og svart | «Én butikk for planter fra mange blomsterbønder», seks plugger på rad |
| C | To linjer i serif | Hedvig Letters Serif og Sans (svensk) | Sand og støvet blå | «Pluggplanter og blomster, rett fra bonden», liggende bilde i full bredde |

Alle tre har samme tekst i pluggseksjonen og samme liste med dropp: Scoop (åpent) og «Neste dropp» med e-postfelt.

Det som ikke er avklart:

- **«Store eller små»** har jeg lest som kundenes hager. Det kan også bety bøndene.
- **Bildene er plassholdere.** Buketten og skabiosaene er arkivbilder fra Unsplash. Pluggene er laget i ChatGPT. Egne bilder må inn.
- **Påstandene om plugger** er mine: at de blomstrer tidligere enn frø sådd ute, og at noen sorter bare finnes som planter. De bør leses av en som dyrker.
- **Hedvig Letters** finnes bare i én vekt, så forslag C har ingen fet skrift.

## Ny start: referanser

2026-12-17. Marte lurer på om vi har gått oss opp i et hjørne, og vil starte på ny med research. Ingen nye skisser før hun har sagt hva hun liker ved andres sider. Se `referanser.md`.

## Runde 12: Blåtrykk

2026-12-17. Marte la en mappe med tegninger i Downloads, `blaatrykk`, og ba om en landingsside bygget på dem. Det er første gang hun kommer med et ferdig uttrykk selv.

![Toppen i retningen Blåtrykk](bilder/blaatrykk-forside.png)

Siden er `design/blaatrykk/index.html`. Tegningene ligger i `design/assets/blaatrykk/` med README-en som fulgte med.

| | Valg | Hentet fra |
|---|---|---|
| Tegninger | Kosmos og skabiosa nede til venstre, erteblomst øverst, valmue, revebjelle og saks nede til høyre | Martes mappe, plassert som README-en beskriver |
| Farger | Trykket blått #1546BD, bunnen fersken #FFEDE0, tekst svart #000000, overskrifter aubergine #3B1F33, knapper som teksten | Marte, valgt i lekepanelet 2026-12-17. Hun prøvde grønt trykk og gikk tilbake til blått |
| Skrift | Gloock i overskrifter og logo, Manrope i brødtekst | Marte, valgt i lekepanelet 2026-12-17 |
| Innhold | Toppen, «Hva er en plugg?», «Åpne og kommende dropp», og en invitasjon til bønder nederst | Marte, runde 11 |

Mine tillegg:

- **Blomstene som selges, står i farger.** Scoop-bildet i dropplisten.
- **Den andre tegningen** (matrem og løvemunn) står nederst ved invitasjonen til bønder.
- **På mobil** står teksten øverst og tegningene under. Erteblomsten er tatt ut der, som README-en foreslår.

Rettet etter Martes tilbakemelding samme dag:

- **Toppen fyller nøyaktig ett skjermbilde.** Den fulgte bredden før og ble høyere enn vinduet. Tegningene skaleres nå etter høyden.
- **Bare trykket er blått.** Først var all tekst og alle knapper blå.
- **Pluggen er klistremerket hennes, brukt som det er**, med den hvite kanten (`assets/blaatrykk/plugg-klistremerke.webp`). Først farget jeg et annet pluggbilde blått, og så prøvde jeg å tegne klistremerket om til strek. Hun ville ha selve bildet.
- **Bevegelse:** når man ruller ned fra toppen, viker tegningene til sidene og teksten toner ut. Resten av innholdet toner inn når det kommer til syne. Slått av for dem som har bedt om mindre bevegelse.

Sjekket i Chromium på 1505 × 780, 1505 × 700, 1920 × 1080, 1100 × 800, 390 × 844 og 375 × 667: toppen er like høy som vinduet, teksten ligger mellom tegningene, ingen brutte bilder og ingen rulling sidelengs.

Ikke avklart: hvem som har tegnet tegningene og hvilken lisens de har. Droppsiden og kassen er ikke tegnet i denne retningen.

### Blomstene hver for seg, pluggen over hele skjermen, droppene som kort

2026-12-17, etter at Marte hadde valgt skrift og farger («tror vi starter der»).

![Pluggseksjonen](bilder/blaatrykk-plugg.png)

![Droppene som kort](bilder/blaatrykk-dropp.png)

- **Trykket er delt i enkeltblomster.** De seks filene var én sammenhengende sti hver. Jeg har skilt ut 13 blomster etter hvilke streker som henger sammen: kosmos, knopp, skabiosa, to blader, erteblomst, valmue, revebjelle, en kosmos til, saks, løvemunn, valmue nummer to og matrem. Hver ligger i `design/assets/blaatrykk/blomster/` og kan ha sin egen farge. Fra start følger alle trykkfargen.
- **Blomstene beveger seg hver for seg.** De vaier litt hele tiden, i ulik takt. Når man ruller, viker de én og én rundt stilkfestet, hver i sin retning.
- **Pluggen fyller hele skjermbildet.** Scenen står stille mens man ruller, og fire utsagn markeres ett om gangen. Knappen «Se kommende dropp» ruller ned til droppene.
- **Overganger mellom alle seksjonene.** Hver seksjon toner og glir inn mens den kommer opp, og ut mens den forlater bildet.
- **Droppene er kort** med navn, bonde, om bestillingen er åpen eller når den åpner, når det sendes, blomsterhodene som er med, og en knapp til droppet.
- **«Sommerblomster» er et eksempel.** Droppet finnes ikke. Navnet, datoene og blomstene er funnet på for å vise et dropp som ikke har åpnet.

Sjekket i Chromium på 1505 × 780, 390 × 844 og 375 × 667: toppen er like høy som vinduet, pluggscenen får plass på én skjerm, ingen brutte bilder og ingen rulling sidelengs. Med «mindre bevegelse» slått på i systemet står ingenting fast, og alle fire utsagn er markert.

### Pluggen byttes, og droppene får frist, bonde og tagger

2026-12-17, etter ny tilbakemelding fra Marte.

- **Trykket er blått igjen.** «Jeg tror faktisk jeg likte best at alle illustrasjonene var blå.»
- **Pluggseksjonen er laget om.** Hun likte ikke overskriften «Hva er en plugg?», syntes klistremerket ikke passet inn, og at teksten var kjedelig å rulle gjennom. Nå er overskriften borte. For hvert steg byttes pluggen, og ett utsagn står alene i stor skrift, med fire streker som viser hvor langt man har kommet.
- **Pluggen vises i egne farger.** Jeg farget den først blå som trykket. Det var feil tolkning av «passer ikke inn»: «Pluggen skal ikke være blå! Den skal bare være som den er.» Lekepanelet har en rad, «Pluggen», for å bytte mellom frilagt og klistremerke med hvit kant.
- **Droppene er brede kort.** Blomsterhodene til venstre, bonden og det praktiske til høyre. Det hun ba om:
  - En merkelapp som sier hvor mange dager det er igjen å bestille. Under to uker får den sterk farge.
  - Bondens navn, merke og et lite portrett. Ingen av dem har en logo jeg har tilgang til, så merkenavnet står som tekst.
  - En kort tekst fra bonden i stedet for feltet «Blomster».
  - Tagger for hva slags planter det er, og for levering: «Sendes i Norge» og «Lokal henting».
  - Knappen går over hele bredden.
  - Hodene ligger på en dempet flate og ikke på hvitt, og skyggen jeg hadde lagt på dem er tatt bort.

Funnet på for å vise designet: fristen på Scoop (alltid 12 dager frem), hele droppet «Sommerblomster», og taggene.

### Flyt mellom seksjonene

2026-12-17, tre rettelser etter at Marte prøvde siden.

![Blomstene faller ut mens pluggen kommer inn](bilder/blaatrykk-overgang.png)

- **Blomstene i toppen kuttes ikke lenger.** Før fulgte de med toppen oppover, og da ble kanten der tegningen slutter en rett strek. Nå står tegningene fast mot skjermen mens resten ruller. Hver blomst faller ned og ut til sin side, og er borte når tre firedeler av toppen er rullet forbi. Pluggseksjonen venter med å tone inn til blomstene er på vei ut.
- **Pluggene glir over i hverandre.** Byttet følger rullingen i stedet for å slå over på ett punkt. To plugger toner over i hverandre, og utsagnet toner helt ut før det neste kommer. Bevegelsen har litt treghet, så den glir også med musehjul.
- **«Se åpne dropp» går rett til droppene.** Før rullet den gjennom hele pluggseksjonen på veien. Nå toner siden kort ut, hopper og toner inn. Det samme gjelder «Dropp» i menyen. Knappen «Se kommende dropp» i pluggseksjonen ruller fortsatt mykt.
- Streken over den siste seksjonen er tatt bort.
- **Teksten i toppen løses opp på stedet.** Marte likte ikke at overskriften tonet ut mens den gled oppover. Nå står hele toppen fast mot skjermen, også menyen. Teksten blir svakere, litt mindre og uskarp, og er borte før halve toppen er rullet forbi.
- **Blomstene i droppkortene viser hva de heter.** Marte ville holde over blomstene for å få mer, i stedet for at hele boksen reagerer. Hver blomst er nå en knapp som løfter seg og viser navn, serie og farge når man holder over den eller trykker på den. Kortet løfter seg ikke lenger.
- **Veien til droppet er en lett rad med pil** i stedet for en svart knapp. Pilen glir til siden når man holder over.
- **Ingen flate bak blomstene i droppkortene.** Marte likte ikke den dempede bakgrunnen. Blomstene ligger nå rett på kortet. Merkelappen har fått en tynn kant, siden den ikke lenger har en flate å stå mot.
- **Blomsterhodene er renset.** Kantene var ujevne, med lyse og mørke render fra frileggingen, og flere Scoop-hoder var kuttet rett av under (for eksempel Bon Bon Punch). De nye filene i `design/assets/blaatrykk/hoder/` er de samme bildene med omrisset krympet noen piksler, myk kant og buet underkant. Dette er en automatisk reparasjon, ikke nye bilder. Oppløsningen er den samme som før (Scoop-hodene er 320 til 460 piksler brede).
- **Sirkler ble prøvd og valgt bort.** Blomstene vises frilagt. Bryteren og sirkelvisningen er fjernet fra siden og lekepanelet.
- **Hvite droppkort uten kant.** Marte prøvde blå kant og syntes det mørkeblå ble vanskelig sammen med resten. Kortet løftes nå av en bred, lav skygge i en varm tone avledet av bunnfargen (`--skygge`), så den går i ett med bakgrunnen. Skygge i blått og skygge under hver blomst ble prøvd og valgt bort. Blått er forbeholdt tegningene.
- **«Gå til droppet» står øverst til høyre i kortet**, på linje med bonden. På mobil ligger lenken nederst som en egen rad, fordi den ikke får plass ved siden av bonden og er lettere å treffe der.
- **Merkelappen og navnelappen har sidens bunnfarge** og svart tekst. Plommefarget, blå og svart ble prøvd og valgt bort. Merkelappen ser lik ut enten fristen er nær eller ikke, det er teksten som sier det.
- **Alle pluggene samlet på én skjerm.** Marte ville se alt i pluggseksjonen samlet, og heller la pluggene bevege seg når man ruller. Før sto scenen fast mens man rullet gjennom fire steg med én plugg om gangen. Nå står pluggene på rad med hvert sitt utsagn under (under hverandre på mobil, med pluggen til venstre), og ingenting festes. Mens man ruller forbi, løfter og vrir hver plugg seg i sin egen takt, og de står rett og på linje når seksjonen er midt i bildet. Stegtelleren «1 / 4» og framdriftsstrekene er borte. Siden er om lag tre skjermhøyder kortere.
- **Tre utsagn, ikke fire.** «Sorter som ikke finnes som frø» er tatt ut, sammen med pluggen som hørte til (`flikblad.webp` ligger fortsatt i `assets/plugg/`).
- **Blomstereng i avslutningen.** Marte syntes invitasjonen til bønder var kjedelig, og ville ha flere blomster på begge sider og noen i footeren. Teksten står nå midtstilt. Langs bunnen av siden står sju av enkeltblomstene, høyest ytterst og lavere inn mot midten, og bunnteksten står i åpningen mellom dem. Hver blomst vaier litt. Første forsøk hadde ti blomster som gikk oppå hverandre, og de til høyre vendte samme vei. Nå står de ved siden av hverandre uten at strekene krysser, og tre er speilvendt. På mobil står fem blomster i en rad under bunnteksten. Skjermbilde: `bilder/blaatrykk-slutt.png`.

### Pluggene tegnes fram (v5)

Marte la `Blomsterkollektivet-v5` i Downloads 2026-12-18: en ferdig demo av pluggseksjonen med bilder, tegninger og skript. Seksjonen er bygget om etter den.

![Pluggseksjonen halvveis](bilder/blaatrykk-plugg-underveis.png)

- **Tre lag per plugg:** fotoet, en blå strektegning av samme plugg, og dekor. Strektegningen vises først. Fotoet kommer fram nedenfra og opp mens tegningen viskes ut.
- **Dekoren tegnes etterpå:** røtter og en pil under den første pluggen, en spade som graver en grop den andre senkes ned i, og tre blomster som åpner seg rundt den tredje. Ruller man opp, går alt baklengs.
- **Raden står fast igjen** på skjermer som er bredere enn 900 og høyere enn 680 piksler, mens man ruller 190 % av skjermhøyden. De tre pluggene starter på 0, 29 og 58 % av den strekningen. På mobil og lave skjermer festes ingenting, og hver plugg følger sin egen plass i vinduet. Det er motsatt av forrige punkt («ingenting festes»), og er slik demoen er laget.
- **Tall og rekkefølge er fra demoen.** Det jeg har endret: tegningene har sidens trykkfarge i stedet for demoens `#2049AB`, slik at de følger lekepanelet. Skriftene er sidens. De tre blomstene er delt i egne filer (`blomst-1.svg` til `-3.svg`) og brukt som masker, som de andre tegningene. Bevegelsen har litt treghet, som før. Knappen «Se kommende dropp» står under raden.
- **Teksten er demoens:** «Blomstrer tidligere» (før «Blomster tidligere») og «Du får den i posten og planter den ut når frosten er over» uten komma.
- **På mobil** står pluggene under hverandre med teksten midtstilt under. Før sto pluggen til venstre for teksten, men dekoren trenger bredden.
- **Lekepanelet:** valget «Pluggen» er tatt ut. Strektegningene passer bare til disse tre bildene.
- **Med «mindre bevegelse»** vises sluttbildet: foto med ferdig dekor, og ingenting festes. Skjermbilde av sluttbildet: `bilder/blaatrykk-plugg.png`.
- **Nye strektegninger samme dag.** Marte sendte tre nye (`01.svg` til `03.svg`). De er tegnet etter bildene: bladene har samme form og nerver, og rotklumpen er jord med røtter. De forrige hadde en glatt klump som lignet et glass. De nye ligger nøyaktig over fotoene, så byttet ser ut som samme plante. Skjermbilde av starten: `bilder/blaatrykk-plugg-start.png`.
- **Uten festing starter byttet senere enn i demoen:** når pluggen står midt i vinduet, ikke ved 79 %. Med demoens tall var den første tegningen ferdig byttet til foto før seksjonen hadde tonet inn på mobil.
- **Forløpet spilles én gang.** Marte syntes det var irriterende å rulle gjennom hver gang man går opp og ned. Et kort som er spilt ferdig, blir stående som foto. Når alle tre er spilt, blir seksjonen én skjerm høy og festes ikke mer, og rullingen flyttes like langt som seksjonen krymper, så ingenting hopper. Lenker til noe nedenfor pluggene, og sider som lastes med `#dropp`, regner forløpet som spilt før nettleseren ruller. Det gjelder til siden lastes på nytt. Demoen spiller baklengs når man ruller opp.

### Toppen på smale, høye skjermer

![Toppen på en skjerm som er 1507 × 1280](bilder/blaatrykk-forside-hoy.png)

- **Løs strek ved kosmosen er tatt ut.** Den var enden av erteblomstens stilk. Da tegningen ble delt i enkeltblomster, havnet den i `kosmos.svg`, og fulgte kosmosen i stedet for erteblomsten. Den er også borte fra engen nederst.
- **Flere blomster når skjermen er høy.** Stykkene nederst blir ikke høyere enn bredden tillater, så på en høy skjerm sto feltet over dem tomt, og erteblomsten ble alene øverst. Første forsøk var en løvemunn og en matrem fra de gamle tegningene, lent inn fra sidekantene. Det viste seg ikke på Martes skjerm (1522 × 1280), fordi grensen var satt etter sideforhold.
- **Martes snittblomster.** Hun laget tolv nye tegninger (`assets/blaatrykk/snittblomster/`) og pekte på sju. Seks brukes, i tre trinn etter hvor høyt feltet over stykkene er:
  1. Fra 230 piksler: et stort georginehode beskåret mot overkanten, i åpningen mellom erteblomsten og menyen, og en ranunkel og en tulipan nederst i midten, under teksten.
  2. Fra 340 piksler: også en pion med stilkfestet i venstre kant, lent inn, og et ranunkelhode beskåret mot høyre kant.
  3. Fra 520 piksler: også et asterhode øverst til venstre. De andre blir mindre.
- **Hvorfor trinn.** Første utgave viste pionen og et hode ved høyre kant fra 230 piksler. På 1568 × 1152 ble de rundt 240 piksler og så små ut ved siden av kosmosen, og erteblomsten var fortsatt alene øverst. Et hode som er beskåret mot overkanten, kan være stort selv om feltet er lavt, fordi nesten halvparten ligger utenfor skjermen.
- **Smalere enn 1100 piksler** er åpningen mellom erteblomsten og menyen for trang til georginehodet. Det vises da bare på trinn 3, beskåret mot høyre kant.
- **Strekene er tynnere** i de nye tegningene enn i de gamle. Det synes når de står ved siden av hverandre, mest på de to stilkene nederst.
- **Ikke brukt:** den nye erteblomsten (den gamle henger fortsatt øverst), og anemone, aster, georgine, løvemunn og matrem med stilk.
- **Større tekst i toppen på høye skjermer.** Der står teksten ved siden av bare den øverste delen av stykkene, hvor åpningen mellom dem er bredest. Spalten er 34 % av bredden (mot 26 %), overskriften opptil 64 piksler og brødteksten opptil 19. På 1151 × 1279 ble overskriften 53 piksler, mot 46.
- **Erteblomsten står aldri over logoen.** På skjermer rundt 920 piksler brede gjorde den det.
- På mobil er ingenting endret: der vises verken erteblomsten eller de nye.

Sjekket i Chromium på 1505 × 780, 1000 × 760, 1280 × 640, 390 × 844 og 375 × 667. Ikke sjekket i Safari eller på en iPhone. Demoens README ber om det før publisering.

### Droppsiden

2026-12-18. `design/blaatrykk/dropp.html` er siden man kommer til fra «Gå til droppet» på Scoop-kortet. Tredje utgave samme dag.

Første utgave ble laget etter fire svar fra Marte: hun var usikker på hvordan antall skal velges, ville ha et visuelt pluggbrett for det man har valgt og vanlige produktbilder i butikken, både pakker og enkeltsorter, og «få igjen» når en sort nærmer seg tom. Etter å ha sett den ba hun om en annen modell for pakker og antall, synlig rabatt, et dytt mot neste rabattrinn og mer informasjon ved trykk på et kort. Det er den som beskrives her.

![Droppsiden med sortene til venstre og brettet til høyre](bilder/blaatrykk-droppside.png)

- **Toppen:** et bilde bonden velger selv, dekker hele toppen i full bredde, også bak logoen. Det er duset ned med en flate i bunnfargen (58 %), så teksten står oppå: vei tilbake til alle dropp, bonden, navnet «Scoop», en kort tekst og tagger. Først sto bildet i en rute til høyre for teksten. Marte ville ha det heldekkende. Under bildet står tre fakta på rad: frist med dager igjen, sendetid og frakt. Prisen står ikke her, for den kan variere mellom sortene (Marte 2026-12-18). Den står på hvert kort. Bildet er `scoop/topp-rosa.webp`, det rosa Scoop-bildet Marte laget med ChatGPT 2026-12-11. Det er ikke et foto av en ekte sort. Det er speilvendt her (`--speil`), så de tetteste blomstene står til høyre for teksten. Den blå skabiosategningen som sto i toppen, er tatt ut. Skjermbilde: `bilder/blaatrykk-droppside-topp.png`.
- **Kortene er små**, etter at Marte syntes pakkene og sortene tok for mye plass i høyden: fire sorter i bredden når vinduet er rundt 1 500 px eller bredere, tre når det er smalere, to på mobil. Under navnet står bare fargen. Det serien sier om blomsten, står i boksen med mer informasjon.
- **En ferdig pakke er kuratert:** fast innhold og fast pris, satt av bonden, for eksempel «En av alle» med én plugg av hver sort. Den legges til et antall ganger («Legg til», og så «2 pakker» mellom minus og pluss). Kortet viser de første blomstene, antall plugger, navn og en setning. Skjermbilde: `bilder/blaatrykk-droppside-pakker.png`.
- **Enkeltsortene selges i en enhet bonden velger for droppet.** For Scoop er det tre plugger av samme sort (`enhet` i skriptet). Kortet har Danzigers bilde av tre stilker, serie, navn og farge, og «Legg til 3 · 225 kr». Etterpå står antall og pris mellom minus og pluss, og hvert trykk er tre plugger. Prisen på kortet er uten rabatt. Hver sort har sin egen pris i skriptet, så den kan variere.
- **Rabatten regnes av totalen** (Marte 2026-12-18): hvor mange plugger kunden har valgt selv til sammen, på tvers av sorter. Pakker har fast pris og er ikke med. Bonden kan ta en sort ut av rabatten (`utenRabatt` i skriptet). En slik sort teller ikke og får ikke avslag, og kortet og linjen i brettet sier «uten rabatt». Trinnene i skissen er 5 % fra 6 plugger og 10 % fra 12. De er tallene fra den gamle regelen per sort og er ikke bestemt for den nye. Med dem får alle som kjøper fire enheter, 10 %.
- **Rabatten står samlet i brettet**, som én linje under varelinjene: prosenten i en liten fylt lapp, «Du har 12 plugger», og avslaget i kroner. Varelinjene står uten rabatt. Avslaget rundes til hele kroner.
- **Dyttet** står over «Til bestilling»: «Du har 9 plugger. Bare 3 til, så får du 10 % rabatt i stedet for 5 %.» Ligger det pakker eller sorter uten rabatt på brettet, står det at de ikke teller. Det vises ikke på øverste trinn.
- **Mer informasjon:** et trykk på kortet (bildet, navnet eller teksten) åpner en boks over siden. For en sort: stort bilde, farge og serie, hvordan den selges, når den sendes, hvor mange som er igjen hvis det er få, og rabattstigen med sortens pris per plugg på hvert trinn. Trinnet man står på med det som ligger på brettet, er merket. En sort uten rabatt har en setning om det i stedet for stigen. For en pakke: alle pluggene på en flate, listen over hva som er i den, og at prisen er fast. Antall kan endres i boksen. En liten «i» i hjørnet av kortet viser at det er mer å lese. Boksen er en `<dialog>`, så Escape og et trykk utenfor lukker den, og fokus går tilbake til kortet. Skjermbilder: `bilder/blaatrykk-droppside-sort.png` og `bilder/blaatrykk-droppside-pakke.png`.
- **Brettet er en skuff i høyre kant av vinduet**, over siden, med tre nivåer (Marte 2026-12-18). *Lukket:* bare en flik i kanten med «Brettet ditt», antall og sum skrevet nedover. Hyllene har hele bredden, seks sorter i bredden på en bred skjerm. *Vanlig:* skuffen er ute, 392 px bred, og dekker de ytterste kortene. *Full:* skuffen er opptil 1 180 px bred, siden bak er sløret, og alle pluggene står store til venstre, én rute per plugg, med linjene og summen til høyre. «Se stort» og «Mindre» bytter mellom vanlig og full, «Skjul» lukker, og et trykk på fliken tar skuffen ut. Escape går ett nivå ned. Skuffen er lukket fra start og kommer ut av seg selv første gang noe legges til, så man ser brettet fylles. Etter det står den slik kunden setter den, og fliken dulter når noe legges til mens den er lukket. Skjermbilder: `bilder/blaatrykk-droppside-skjult.png` (lukket), `bilder/blaatrykk-droppside.png` (vanlig) og `bilder/blaatrykk-droppside-stort.png` (full).
- **Kunden velger hvor skuffen står:** i høyre kant eller langs bunnen (Marte 2026-12-18, fordi skuffen i kanten dekker mange kort på en liten skjerm). Knappen med ikon i skuffen bytter, og valget huskes i nettleseren (`bk-brett-plass`). Uten et lagret valg står den langs bunnen når vinduet er smalere enn 1280 px. Langs bunnen er fliken en liten lapp midt på bunnkanten, og vanlig er en stripe i full bredde: navnet og knappene, rutene på rad, dyttet på brede skjermer, summen og «Til bestilling». Med én rad er den 109 til 135 px høy. Får ikke rutene plass i bredden, brytes de til flere rader, og stripen vokser med dem, opp til 46 % av vinduet. Etter det ruller rutene. De tomme rutene vises bare mens brettet er tomt. Linjene med pluss og minus vises bare på full. Stripen dekker ingen kort fra siden, men mer av siden nedenfra jo høyere den blir. Skjermbilde: `bilder/blaatrykk-droppside-bunn.png`.
- **Første gang noe legges til**, glir skuffen ut over 0,4 sekunder, og pluggen spretter inn når skuffen er på plass.
- **I skuffen, vanlig:** én rute per sort, seks i bredden, på en flate i bunnfargen. Den blå streken rundt er tatt bort, Marte likte den ikke. Hver rute viser blomsterhodet til sorten med antall plugger i et lite tall oppe til høyre (Martes ønske 2026-12-18, før var det én rute per plugg). Tomme ruter er stiplet. En ny sort spretter inn, og tallet spretter når antallet endres. Enkeltsortene står samlet, og hver pakke har sin egen rad med navnet over, så pakkens plugger ikke blandes med de andre (Martes ønske 2026-12-11). Under står linjene med pris. Hver linje har minus og pluss rundt antallet, og et kryss som tar bort hele linjen. Det som skal betales, dyttet og knappen står alltid synlig, resten ruller hvis det blir høyt.
- **I skuffen, full:** én rute per plugg, rundt 70 px. Sortene man har valgt selv står først, og hver pakke har sin egen flate med navnet over og innholdet skrevet under. Linjene kan endres her også, og rutene følger med.
- **Få igjen:** en lapp på bildet når det er 24 eller færre igjen. Pluss stopper på det som er igjen.
- **På mobil** er det én spalte med to sorter i bredden. Fliken er byttet ut med en linje nederst på skjermen, som viser antall plugger og pakker og hva som skal betales. Et trykk på linjen tar skuffen opp over hele skjermen, med «Se stort» og «Lukk» øverst. Den kommer ikke opp av seg selv. Mens den er oppe, er resten av siden satt ut av spill. Skjermbilder: `bilder/blaatrykk-droppside-mobil.png` og `bilder/blaatrykk-droppside-mobil-brett.png`.
- **Nederst:** tre korte punkter om betaling, sending og hva en plugg er, og litt om bonden.

Funnet på for å vise designet: fristen, de tre pakkene («En av alle», «De lyse», «De mørke»), hva som er i dem og prisen på dem (antall plugger ganger 75 kr), at Sweet Cherry og Popsicle har få igjen, og at Focal Scoop White er uten rabatt. Alle tekster er forslag.

Ikke gjort: kassen («Til bestilling» sier at den ikke er tegnet), oppsettsiden der bonden velger enhet, pakker, bilde, rabattstige og hvilke sorter som er uten rabatt, og Sommerblomster-droppet. En sort som ligger i en valgt pakke, trekkes ikke fra det som er igjen av sorten enkeltvis.

Sjekket i Chrome, hodeløst, på 1505 × 780, 1568 × 1152, 1151 × 1279, 1000 × 760, 390 × 844 og 375 × 667. Rabatten: 3 plugger gir ingen, 6 gir 5 % (450 kr, −23 kr), 9 gir 5 % (675 kr, −34 kr), 12 gir 10 % (900 kr, −90 kr). Tre Focal Scoop White og en pakke i tillegg endrer ikke avslaget. De tre nivåene på skuffen virker med knappene, fliken, sløret og Escape, og antall og sum i fliken oppdateres mens skuffen er lukket. Skuffen flyttes mellom høyre kant og bunnen, valget ligger der etter ny lasting, og langs bunnen ligger ingen kort bak den. Første gang ble skuffens kant målt underveis fra 1521 til 1113 px over 450 ms. På mobil tar linjen skuffen opp over hele skjermen, og Escape og «Lukk» lukker den. Boksen åpner fra bildet og fra navnet og lukker med Escape, krysset og trykk utenfor. Ingen brutte bilder, ingen rulling sidelengs og ingen feil i skriptet. Ikke sjekket i Safari.

### Lekepanel

Nede til venstre på siden ligger et panel, «Skrift og farger» (`design/blaatrykk/lek.js`). Det er et verktøy i skissen og ikke en del av designet.

![Lekepanelet på blåtrykk-siden](bilder/blaatrykk-lek.png)

- **Skrift:** 24 til overskrifter og 15 til brødtekst. Pilene blar til neste. Alle er fra Google Fonts. Sue Ellen Francisco, Yuyu og Zen Loop er lagt til etter ønske fra Marte.
- **Logo:** kan ha egen skrift, eller følge overskriftene.
- **Farger:** tekst, overskrifter, trykket og bunnen, med ferdige forslag og fritt valg.
- **Overskrifter, logo og knapper er burgunder** (`#5E1A2B`) fra 2026-12-18. Marte ville bort fra svart knapp, likte ikke aubergine (`#3B1F33`, som overskriftene hadde) helt, og foreslo burgunder. Panelet har også vinrød (`#701C32`), dyp burgunder (`#4A1522`) og den gamle fargen. Sammenligning: `bilder/blaatrykk-knapper.png`.
- **Knapper:** form (fylt, bare kontur, eller hvit som droppkortene) og farge (som overskriftene, eller en egen).
- **Overskriften i toppen krymper** hvis det lengste ordet er for bredt for spalten mellom tegningene. Med Gloock blir den 53 piksler på en skjerm som er 1505 bred.
- Valgene lagres i nettleseren. «Kopier valgene» gir en tekst som kan limes inn i samtalen.

## Kommer: siden før butikken åpner

2026-12-20. Marte vil ha en side på `blomsterkollektivet.no` før butikken åpner. I dag ligger en skisse av en floristtjeneste der («Knopp»), som ikke skal bygges.

**Skissen ble ikke en egen side.** Samme dag valgte Marte å la forsiden være forsiden: de fire kortene står nederst på den og på «Om oss», og påmeldingen står i bunnen av forsiden. Se [medusa.md](medusa.md), «Nyhetsbrevet, hva som kommer og Om oss». Skissen står igjen som kilden til kortene og skjemaet.

![Siden «kommer»](bilder/skisse-kommer.png)

Skissen er `design/blaatrykk/kommer.html`, med eget stilark i `kommer.css` oppå `blaatrykk.css`. Se den på `http://127.0.0.1:4173/blaatrykk/kommer.html`.

Det Marte ba om:

| Ønske | Løst slik |
|---|---|
| Fange flest mulig på e-postlisten | Påmeldingen står i toppen, midt mellom tegningene, med ett felt, ett valg og én knapp. Knappen hos bøndene nederst fører tilbake dit |
| Vite om blomster er jobb eller hobby | Ett valg i påmeldingen: «Jobb» eller «Hobby». Det må velges |
| Love alle delene, i løpet av 2027, uten dato | «Kommer i 2027» over overskriften. Fire kort: pluggplanter, snittblomster, selvplukk og kurs |
| Selge at her får du alt | Overskriften «Alt av blomster fra blomsterbønder», og seksjonen «Alt på ett sted» |
| Kontaktskjema eller ønsker | Etter påmeldingen kommer ett felt: «Er det noe du ønsker deg?» Det er valgfritt |
| Egen nettside for bonden, og betaling og frakt av snitt, ligger lenger fram | Står under «Senere» i seksjonen for bønder, uten årstall |

![Etter påmeldingen](bilder/skisse-kommer-takk.png)

Mine valg:

- **Samme topp som forsiden**, med Martes tegninger på hver side. Her står den stille: tegningene faller ikke ut når man ruller, og toppen kan bli høyere enn skjermen når skjemaet trenger plassen.
- **Ønsket kommer etter påmeldingen, ikke i samme skjema.** Hvert felt til koster påmeldinger. Den som har meldt seg på, er mest villig til å skrive noe.
- **Overskriften følger bredden på spalten**, så «blomsterbønder» aldri stikker ut i tegningene. På forsiden gjør et skript det samme.
- **Tegningene i de fire kortene er Martes**: pluggen, tre snittblomster, kosmos med saksen, og knoppen. Ingen nye bilder.
- **Valget er to hvite piller** med svart kant og prikk når de er valgt. Burgunder er bare på knappen.
- **Et svart merke nede til venstre** sier at dette er en skisse og at påmeldingen ikke lagres. Det tas bort når skjemaet er koblet til noe.

![Mobil](bilder/skisse-kommer-mobil.png)

Sjekket i Chrome på 1440 × 900, 1440 × 700, 1100 × 800, 1000 × 900, 920 × 1100, 1280 × 1100, 1920 × 1080, 2560 × 1300, 390 × 844, 375 × 667 og 360 × 740: ingen rulling sidelengs, overskriften holder seg i spalten, og ingen tegning ligger over skjemaet. Skjemaet er prøvd med mus og tastatur: tomt felt, ugyldig adresse og manglende valg stopper, og siden ruller ikke når takken kommer. Med «mindre bevegelse» slått på er alt synlig uten inntoning.

Ikke gjort:

- **Ingenting lagres.** Skjemaet er ikke koblet til noe. Det må bestemmes hvor adressene skal ligge og hvor siden skal kjøre.
- **Tekstene er forslag**, også de fire setningene om hva som kommer. Setningen om selvplukk sier at bonden legger ut tider og at man melder seg på. Det er min tolkning av «eventsystem».
- **Meldingene når et felt mangler** er nettleserens egne, på nettleserens språk.
- **`hei@blomsterkollektivet.no` står nederst** og er ikke opprettet.
- **Setningen om hva adressen brukes til** er ikke lest av noen som kan personvern.

## Bondens side

2026-12-20. Marte vil at bøndene markedsfører droppene sine selv, og at hver bonde har en åpen side med det hun dyrker, droppene og hendelsene. «Det må se smashing ut!» Adressene står i [sidekart.md](sidekart.md).

Skissen er `design/blaatrykk/bonde.html`, med eget stilark `bonde.css` oppå `blaatrykk.css`. Se den på `http://127.0.0.1:4174/blaatrykk/bonde.html`.

Ingen blå tegninger på bondens side (Marte 2026-12-20). Siden er hennes, så det er bildene hennes som pynter.

Siden er bondens egen (Marte 2026-12-20, tredje utgave). Den har ingen topp med Blomsterkollektivet og ingen brødsmuler. Kollektivet står i én linje nederst: «Siden og butikken er en del av Blomsterkollektivet», med «Lag din egen side». Under navnet står tittelen hun har valgt selv («Urban blomsterbonde», ikke alle er blomsterbønder) og stedet. Begge fylles ut i Toppen i admin.

![Toppen på bondens side](bilder/skisse-bondeside.png)

| Del | Hva | Hvorfor |
|---|---|---|
| Toppen | Navnet stort, tittelen og stedet under, ingressen, knappene «Se åpent dropp», «Følg» og «Del», og Instagram og «Neste: siste dag å bestille Scoop, 31. januar». Tre oppsett, se under | Bildene er hennes. Oppsettet velger hun etter bildene hun har |
| Høydepunkter | Runde snarveier rett under toppen, som på Instagram: Scoop (åpent), Sommerblomster (snart), Det skjer (et kalenderblad med datoen for det neste), Gården, Buketter, Kurs, Plugger, Marked, Besøk (grønn ring når noe er åpent nå) og Blomstene. Et dropp går til droppet, et album åpner bildene i serie | Marte 2026-12-20: snarveier til alt bonden har, oppe, og noe som ser kult ut. Bøndene kjenner formen fra Instagram |
| Snarveier | Tilbud, Bilder, Det skjer, Dropp, Blomstene, Sesongen, Om gården, Besøk, Spørsmål, og Del. Står fast øverst med navnet når toppen er rullet forbi | Siden er lang. På mobil ruller raden til den delen man er i |
| Hos Blomster i Byen | Det hun tilbyr, som en meny i to spalter: pluggplanter, buketter, kurs, selvplukk, marked og åpen hage. Rundt bilde, navnet stort, én linje, og en lapp med det som gjelder nå («Scoop er åpent», «Neste 13. mars», «Fra 1. juni», «Åpent nå») | Marte 2026-12-20: fakta om hva de tilbyr. Lappene regnes ut av hendelsene og åpningstidene, så de aldri blir stående gamle |
| Fra gården | Bondens egne bilder i en stripe som ruller sidelengs: gården, buketter, kurs, plugger og marked, med album og en kort tekst under hvert. Piler på bred skjerm | Marte 2026-12-20: mer bilder fra bonden, tidlig på siden, som en bildeserie |
| Det som skjer | Dropp, kurs og dager i hagen i én liste etter dato. Det neste står stort i et burgunder kort til venstre, med datoen som på et kalenderblad og «Om 42 dager», og blir stående mens man ruller lista. Lista er gruppert etter måned, med fem først og «Vis hele året». Filter: Alt, Dropp, Kurs, Besøk. Hver rad kan legges i kalenderen, og «Legg alt i kalenderen» gir hele året | Marte 2026-12-20: en kalender eller liste med det neste som skjer, enten det er kurs eller dropp. Erstatter «Kom innom» |
| Dropp | Det åpne som på forsiden, men med «Åpent for bestilling» i stedet for bonden. Under: kommende, og tidligere dropp som «Sendt mai 2026 · Utsolgt» | Tidligere dropp viser at hun leverer, og siden beholder innholdet |
| Det som vokser her | Blomsterhodene på bordet, med navn og latinsk navn som på en herbarielapp, og «I Scoop nå» på dem som er i et åpent dropp. Filter øverst. Hvert hode går til sorten i plantebiblioteket | Hodene er det Marte har likt best hele veien |
| Sesongen | Én rad per slekt og en strek over månedene den blomstrer, i blomstens egen farge. En stiplet strek der pluggene sendes. Strekene tegnes ut når man ruller dit | Viser hele veien fra brett til bukett. På mobil står hele året på én skjerm, med månedene som én bokstav |
| Om gården | To bilder lagt over hverandre, et sitat og tre avsnitt om hagen, hvordan hun dyrker og hvorfor sortene i droppene er prøvd. Under: «I korte trekk» med seks fakta: bonde, hagen, siden, dyrker, slik, sender | Marte 2026-12-20: tekst om gården. Faktaene er felt hun fyller ut, så de står likt hos alle og kan leses av søkemotorer og KI-tjenester |
| Besøk gården | «Åpent nå» eller «Stengt nå» stort, og når det åpner neste gang («Standen på torget åpner lørdag 1. mai kl. 9»). Et bilde fra boden, stedet og Veibeskrivelse. Til høyre: åpningstidene per sted (boden, selvplukk, torget), med dager, klokkeslett, sesong og en liten årsstrek med månedene det er åpent | Marte 2026-12-20: åpningstider. Sesongen gjentar seg hvert år, så bonden fyller den ut én gang |
| Ta kontakt | Svartid, Instagram og telefon til venstre. Til høyre et skjema: hva det gjelder (bryllup og fest, kurs for en gruppe, et dropp, noe annet), navn, e-post og melding. Skjemaet går gjennom oss til bondens e-post, med kundens adresse som svaradresse, så hun ikke må vise sin egen. E-post og telefon vises bare om hun slår dem på | Marte 2026-12-20: en egen del bonden kan slå av |
| Spørsmål og svar | Sju spørsmål som åpnes, også når man kan komme på besøk og hvor kursene er. Svarene lages av opplysningene om henne, droppene og åpningstidene | For kunden, og for søkemotorer og KI-tjenester |
| Følg og del | Følg med e-post. Del med QR-kode og lenken | De to tingene hun vil at besøkende skal gjøre |
| Selger | Foretak, org.nr., sted, e-post, lite og nederst | Kunden handler av bonden |
| Bunnen | Bondens navn, og én linje om Blomsterkollektivet med «Lag din egen side» | Siden er hennes. Kollektivet står bare her |

**Toppen har tre oppsett** (Marte 2026-12-20). Siden foreslår det som passer bildet hun laster opp, og hun kan bytte:

| Oppsett | Når | Hva |
|---|---|---|
| Bue | Hun har et godt portrett | Portrettet i en bue til høyre, et bilde lagt skrått inntil, og stempelet med initialene |
| Bredt bilde | Hun har et bredt bilde av hagen eller åkeren | Bildet over hele bredden, og teksten på et kort som går opp i bildet, med et lite rundt portrett |
| Logo | Hun har en logo | Logoen stort i midten, alt midtstilt, og tre bilder under. Uten logo står initialene |

![Oppsettet Bredt bilde, med fargene Skog og skriften Myk](bilder/skisse-bondeside-bredt.png)

![Oppsettet Logo, med fargene Lyng og skriften Lett](bilder/skisse-bondeside-logo.png)

**Farger og skrift.** Fargene er en palett med fem felt: bakgrunn, kort og felt, overskrifter, knapper og tekst (`--bunn`, `--kort`, `--tittelfarge`, `--knapp`, `--blekk`). Hun kan sette hvert felt selv. Åtte ferdige forslag fyller ut feltene: Burgunder, Rosa, Hvit, Beige, Skog, Hav, Solsikke og Lyng. Det er Marte sitt valg 2026-12-20, og det erstatter de fem faste temaene. Egne farger står rett på `<body>` med `data-tema="egen"`. Fire skriftpar for overskriftene (Klassisk med Gloock, Myk med Fraunces, Lett med Instrument Serif, Moderne med Bricolage Grotesque). Brødteksten er Manrope i alle. I skissen: `bonde.html?topp=bredt&tema=beige&skrift=myk`.

**Hva kundene sier** (Marte 2026-12-20) står mellom Besøk og Ta kontakt. Snittet med fordelingen til høyre, og filteret Alle, Sorter, Marte, Kurs og Hendelser. Hver omtale har stjerner, et merke for hva den gjelder (sorten med hodet), teksten, bildene, fornavn og sted, kjøpet den kommer fra, og svaret fra bonden. Fire står først, og «Vis flere» viser resten. Linjen over sier at bare de som har handlet, får spørsmål, og at bonden ikke kan skjule dem. Omtalene er også i de strukturerte dataene (`aggregateRating` og `review`). Antallet følgere står ikke på siden, bare i admin. Se [vurderinger.md](vurderinger.md).

![Hva kundene sier](bilder/skisse-bondeside-omtaler.png)

![Ta kontakt](bilder/skisse-bondeside-kontakt.png)

![Bredt bilde på mobil](bilder/skisse-bondeside-mobil-bredt.png)

![Hos Blomster i Byen](bilder/skisse-bondeside-tilbud.png)

![Det som skjer](bilder/skisse-bondeside-skjer.png)

![Om gården, i korte trekk](bilder/skisse-bondeside-om.png)

![Besøk gården](bilder/skisse-bondeside-besok.png)

![Høydepunktene og bildene](bilder/skisse-bondeside-bilder.png)

**Serien.** Et trykk på et album eller et bilde åpner bildene over hele skjermen, som en historie på Instagram: en strek per bilde øverst, bondens navn og albumet, og teksten nederst. Den går videre etter fem sekunder, og til neste album når et album er ferdig. Trykk til høyre for neste, til venstre for forrige, hold inne for å stoppe. Piltastene og Escape virker. Ringen rundt et album er farget til man har sett det, og dempet etterpå (huskes til fanen lukkes). Med «mindre bevegelse» går den ikke videre av seg selv.

![Serien](bilder/skisse-bondeside-historie.png)

![Sesongen](bilder/skisse-bondeside-sesong.png)

**Del-boksen** viser lenken med «Kopier», nettleserens egen deling der den finnes (mobil), QR-koden til nedlasting, og delingskortet slik det ser ut i en melding: bildet hennes, navnet og «Åpent dropp: Scoop». Kortet er forslaget til delingsbildet (`og:image`).

![Del-boksen](bilder/skisse-bondeside-del.png)

**På mobil** står bildet over teksten, og en mørk stripe nederst peker til det åpne droppet når toppen er rullet forbi. Den skjules mens droppkortet er i bildet og helt nederst.

![Mobil](bilder/skisse-bondeside-mobil.png)

På mobil ruller høydepunktene sidelengs ut til kanten, under knappene, og serien fyller hele skjermen.

![Høydepunktene på mobil](bilder/skisse-bondeside-mobil-hoydepunkter.png)

På mobil står det neste over lista, og raden får knappene under seg. I besøkskortet står statusen øverst og tidene under, ett sted om gangen.

![Besøk på mobil](bilder/skisse-bondeside-mobil-besok.png)

**Kalenderen.** Kalenderknappen gir en `.ics`-fil med tidspunkt i Europe/Oslo. Selvplukk, boden og torget gjentas hver uke eller hver dag til sesongen er slutt, så de står riktig i kalenderen med én fil. I butikken bør det bli en adresse man kan abonnere på, `/bonde/<bonde>/kalender.ics`, så nye kurs kommer inn av seg selv.

Mine valg: buen, stempelet, at sesongen har blomstenes egne farger, den mørke stripen på mobil, grønn prikk for det som er åpent, høydepunktene som runde snarveier i stedet for fire tall (de sto der i første utgave), serien som historie, det neste i et burgunder kort, tilbudene som en meny, og at den nøyaktige adressen bare står i bekreftelsen etter påmelding, fordi hagen er hjemmet hennes.

Funnet på for å vise designet: hvilke blomster Marte dyrker og når de blomstrer, «Sommerblomster» og det tidligere droppet, hendelsene og datoene deres, åpningstidene, tilbudene, sitatet, teksten om gården og faktaene (400 m², Storhaug, 2021), org.nr. og e-post. Bildene fra gården er fra Unsplash og står for bondens egne, se `design/assets/KILDER.md`. Albumene og bildetekstene er funnet på. Instagram-navnet `@blomsteribyen` er ikke bekreftet. Et svart merke sier at det er en skisse.

Sjekket i Chromium på 1440 × 900 og 390 × 844 (mobil): ingen rulling sidelengs, ingen brutte bilder, ingen tegninger igjen, filteret i «Det som vokser her» viser riktige blomster, Del-boksen åpner og lukker med Escape, og den markerte snarveien rulles inn i raden på mobil. Med «mindre bevegelse» er alt synlig uten inntoning. Serien: Plugger gikk videre til Marked etter fem sekunder og lukket seg etter Marked, høyre piltast blar, Escape lukker, og ringene ble dempet for de albumene som var sett. Pilen ved stripa ruller den. «Det som skjer»: filteret Kurs viser de tre kursene, «Vis hele året» viser alle ni under det neste, «Kurs» i tilbudene velger filteret Kurs, og kalenderfila for «Fra plugg til bukett» har riktig tid og sted. Åpningstidene med klokka satt til lørdag 3. juli 2027 kl. 11: «Åpent nå», med alle tre stedene og når de stenger, grønn ring på Besøk, og «Åpent nå» på buketter, selvplukk og marked. Onsdag 2. juni 2027 kl. 22.30: «Boden åpner torsdag 3. juni kl. 8». Ikke sjekket i Safari eller på en ekte telefon.

Bygget 2026-12-21 i butikken på `/bonde/<bonde>` (før `/bonder/<bonde>`, som sendes videre), med innholdet fra «Siden din» i admin. Kalenderen er `/bonde/<bonde>/kalender.ics`. Droppet ligger fortsatt på `/dropp/<dropp>`, ikke under bonden. Se [sidekart.md](sidekart.md).

## Følge og varsler

2026-12-20. Reglene, modellen og e-postene står i [folg-og-varsler.md](folg-og-varsler.md). Skissene:

| Skisse | Hva |
|---|---|
| `bonde.html` | «Følg» i toppen åpner en boks: tre valg (dropp åpner, fristen nærmer seg, kurs og dager i hagen), e-postadressen, og en tom boks for nyhetsbrevet. Etterpå: «Du følger Blomster i Byen», og en velkomst-e-post. Ingen bekreftelse (Marte 2026-12-20). Skjemaet nederst gjør det samme. Med `?innlogget` følger knappen med ett trykk og blir «Følger», med en meny: «Velg hva du får» og «Slutt å følge» |
| `folg.html` | Toppen på `/blomst/skabiosa` med «Følg skabiosa», og «Følg» ved hver sort. Samme boks, og etterpå «Du følger skabiosa». Under: de fem e-postene i en ramme som et e-postprogram, med når og til hvem ved siden av |
| `konto-varsler.html` | `/konto/varsler`: adressen og «Stopp all e-post», bøndene med tre brytere og «Slutt å følge» (med «Angre»), plantene, nyhetsbrevet med jobb eller hobby, og hvor ofte. Alt lagres med en gang. `?fra=epost` er samme side åpnet fra en e-post, uten innlogging. `?tom` er hvordan den ser ut før man følger noe. «Ta en pause» (1 uke, 30 dager, 3 måneder) står under «Stopp all e-post» |
| `varsler-av.html` | Siden etter avmelding med ett trykk: «Du får ikke flere e-poster om Blomster i Byen» med «Angre», så «Vil du heller …» (bare nye dropp, samlet én gang i uka, pause i 30 dager), «Meld av alt fra Blomsterkollektivet», og et valgfritt «Hvorfor?». `?type=frist`, `plante` og `nyhetsbrev` gir tilpassede valg |

![Følg på bondens side](bilder/skisse-folg-bonde.png)

![Følger og varsler](bilder/skisse-varsler.png)

![Følge en plante](bilder/skisse-folg-plante.png)

![E-posten når et dropp åpner](bilder/skisse-epost-dropp.png)

![Etter avmelding](bilder/skisse-varsler-av.png)

Valg i skissene: velkomst-e-posten har «Var det ikke deg? Meld av med ett trykk» midt i teksten, ikke bare nederst, fordi det er den som rydder opp når noen har skrevet inn en annens adresse. Plantevarselet melder av planten, ikke bonden. Er «Stopp all e-post» på, er resten dempet og låst til den slås av igjen.

## Siden din i admin

2026-12-20. Marte: alt på bondens side skal være deler bonden kan redigere, hun skal velge hva som vises, og kanskje rekkefølgen. Skissen er `design/blaatrykk/bakrommet-siden.html` (`/admin/siden`), i fargene fra admin i butikken.

Bygget 2026-12-21 på `/admin/siden` (`apps/storefront/src/modules/bk/siden`). Valg tatt: toppen, omtalene, «Følg» og «Selger» kan ikke skjules, fargene må være fargekoder, og Pro-delen er Sesongen, som i skissen. Uten Pro vises egne farger som nærmeste fargeforslag, og fargene slettes ikke. Tilbudene er åtte faste typer (pluggplanter, buketter, kurs, selvplukk, marked, åpen hage, bryllup og fest, og gårdsbutikk) som hun slår av og på.

![Siden din](bilder/skisse-bakrommet-siden.png)

- **Delene til venstre, siden til høyre.** Til høyre står bondens side slik kundene ser den, på datamaskin eller mobil. Den endrer seg mens hun skriver, før hun lagrer.
- **Én rad per del**, i samme rekkefølge som på siden, med hva den har («6 tilbud», «10 hendelser, neste 31. januar», «Fylles ut av droppene dine») og en bryter for vis eller skjul. En del uten innhold sier «Tom: vises ikke før du fyller ut».
- **Rekkefølgen** (Martes valg): Toppen står alltid først, og «Følg og del» og «Selger» alltid sist, med en lås og grunnen. Alt imellom kan dras, eller flyttes med «Flytt opp» og «Flytt ned» i menyen og med piltastene. «Tilbakestill rekkefølgen» gir standarden tilbake.
- **Lagring** (Martes valg): endringer i en del er ute på siden når hun trykker «Lagre». Til da står «Ikke lagret» på raden. Å skjule eller flytte en del lagres med en gang, med «Angre».
- **Hver del har sitt eget skjema:** Toppen (ingressen, bildene med utsnitt, stempelet, lenkene og hvilke snarveier som vises), tilbudene (faste valg hun slår på, med én linje og et bilde), bildene (album, tekst, utsnitt, rekkefølge), det som skjer (hendelsene hennes, med datoene fra droppene grået ut), droppene og sesongen (fylles ut av seg selv), det som vokser her (sorter fra biblioteket), om gården (sitat, tekst, bilder og faktaene), besøk (stedene, dagene, tidene og sesongen, og om hele adressen skal vises), og spørsmål og svar (de som lages av seg selv, og hennes egne).
- **Utseende** er et eget kort over listen, ikke en del av siden. Det åpner «Farger og skrift»: først de åtte fargeforslagene, så «Fargene dine» med fem felt, hver med fargevelger og fargekode, og så de fire skriftparene. Et forslag fyller ut feltene. Endrer hun ett felt, står det «Endret av deg», og kortet i listen viser «Egne farger». Forhåndsvisningen bytter mens hun drar i fargevelgeren, og det er ute når hun lagrer.
- **Egne farger er Pro** (Marte 2026-12-20). Uten Pro kan hun velge forslagene, men feltene er låst med «Lås opp med Pro».
- **Fargene sjekkes ikke.** De er hennes valg (Marte 2026-12-20: «vi skal ikke legge oss opp i dette»).
- **Pro.** Linjen «Du har Gratis. Se hva Pro gir» står under adressen. Det som er Pro, har et gyllent merke. En låst del står med «Lås opp» i stedet for bryteren, og vises ikke på siden. Et trykk åpner «Oppgrader til Pro» med det som er med, prisen og «Prøv Pro gratis ut sesongen». I skissen er Sesongen låst som et eksempel, og `?pro` viser admin med Pro.
- **Hva kundene sier** står i listen med «Vises alltid» og en meny for å flytte, men uten bryter, så omtalene ikke kan skjules. Redigeringen viser snittet og lenken til Vurderinger. Se [vurderinger.md](vurderinger.md).

![Pro i listen](bilder/skisse-bakrommet-pro-liste.png)

![Oppgrader til Pro](bilder/skisse-bakrommet-pro-boks.png)

![Fargene dine](bilder/skisse-bakrommet-farger.png)

![Egne farger uten Pro](bilder/skisse-bakrommet-farger-gratis.png)

- **Toppen** begynner med «Oppsett» (Bue, Bredt bilde, Logo, tegnet i miniatyr), og feltene for bildene følger oppsettet. Laster hun opp et liggende bilde, spør siden: «Bildet er bredt. Vil du bruke oppsettet Bredt bilde?» Under står «Tittel» (med forslag: Blomsterbonde, Urban blomsterbonde, Snittblomstdyrker, Florist og dyrker, Gartneri) og «Sted», og linjen hun får i søkeresultater.
- **Ta kontakt** er en del i listen som kan flyttes og skjules: ingressen, emnene (og egne), om e-post og telefon vises, og svartiden.
- **«Mer du kan tilby»** står under listen (Marte 2026-12-20): det som ikke finnes ennå, tydelig merket «Kommer». Selvplukk med bestilling, kurs med påmelding, åpen hage, buketter for salg, og blomster til butikker. Kortene er stiplet og dempet, uten bryter og håndtak, så de ikke kan forveksles med delene hun redigerer. «Jeg vil ha dette» viser hvor mange bønder som vil ha det samme (tallene er funnet på), og gir oss en rekkefølge. Der funksjonene hører hjemme, står de også som «Kommer»: «Påmelding her» i en ny hendelse, og «Bestilling på siden din» ved selvplukk, kurs, buketter og åpen hage i tilbudene.
- **«128 følger deg»** står øverst, uten adressene. Se [folg-og-varsler.md](folg-og-varsler.md), «Det bonden ser».
- **På mobil** er listen hele siden. En del åpnes over hele skjermen med «Tilbake», og «Forhåndsvis» viser siden.

![Det som skjer i redigeringen](bilder/skisse-bakrommet-redigere.png)

![Siden din på mobil](bilder/skisse-bakrommet-mobil.png)

![Farger og skrift](bilder/skisse-bakrommet-utseende.png)

![Mer du kan tilby, merket «Kommer»](bilder/skisse-bakrommet-kommer.png)

Kjente grenser i skissen: en ny hendelse kan havne under feil måned i forhåndsvisningen, sesongstreken viser ikke hull mellom månedene, og utsnittet settes på et lite bilde, så det er nesten, men ikke helt nøyaktig. Hele adressen («Blomstergata 1») er funnet på.

Sjekket i Chromium på 1440 × 900 og 390 × 844 av agenten som laget redigeringen: ingen rulling sidelengs og ingen brutte bilder i noen av delene. Skjult «Fra gården» forsvinner fra siden og fra snarveiene. Flyttet «Det som skjer» flytter seg i listen, på siden og i snarveiene, også med piltastene og ved å dra. Toppen, følg og selger kan ikke flyttes eller skjules. Ingressen endres på siden mens man skriver, og «Lagre» tar bort «Ikke lagret». «Tilbake» med endringer som ikke er lagret, spør først. Jeg har sett skjermbildene, og sjekket bredden og at skissemerket ikke står dobbelt i forhåndsvisningen. Følg-boksen på bondens side har jeg sjekket selv: nyhetsbrevet er tomt fra start, de tre valgene er på, «Du følger Blomster i Byen» viser adressen, Escape lukker, og tittelen går ikke inn i lukkeknappen på mobil. Med `?innlogget` blir knappen «Følger», og «Slutt å følge» setter den tilbake. Innstillingene og plantesiden er sjekket av agenten som laget dem, og jeg har sett skjermbildene.

Tredje utgave, sjekket av meg i Chromium på 1440 × 900 og 390 × 844: de tre oppsettene og fem kombinasjoner av farger og skrift (overskriften får riktig skrift og farge), ingen rulling sidelengs og ingen brutte bilder, kontaktskjemaet viser takken med adressen, og knappene i oppsettet Logo går ikke utenfor skjermen på mobil (det gjorde de, og er rettet). Utseende, oppsett, tittel og sted, og Ta kontakt i redigeringen, og siden etter avmelding, er sjekket av agentene som laget dem, og jeg har sett skjermbildene.

## Siden for bønder

Skisse 2026-12-20: `design/blaatrykk/for-bonder.html` og `for-bonder.css`. Bygget 2026-12-21 på `/for-bonder` (se under skissen for det som er annerledes). Det er siden som selger Blomsterkollektivet til blomsterbønder. Før fantes bare invitasjonen nederst på forsiden («Ta kontakt» på e-post) og søknaden på `/konto/bli-bonde`. Invitasjonen peker nå hit, med «Slik blir du med».

![Siden for bønder](bilder/skisse-for-bonder.png)

- **Toppen.** «Din egen side. Dine egne kunder.», «Søk om å bli med» og «Se en bondeside». Til høyre ligger tre ekte bondesider (`bonde.html`) i hvert sitt oppsett, Logo, Bredt bilde og Bue, skalert ned i rammer. De viser at sidene kan se ulike ut uten at vi lager bilder av dem.
- **Dette får du.** Seks kort: en side som er din, dropp med kasse og frakt, følgere som får beskjed, det som skjer og åpningstider, forespørsler fra kunder og plantebiblioteket.
- **Lett å holde ved like.** Redigeringen i admin (`bakrommet-siden.html`) i en ramme.
- **Slik kommer du i gang.** Fire steg: søk, vi godkjenner, lag siden, søk om ditt første dropp.
- **Hva det koster.** Gratis, Pro og Premium fra [prismodell.md](prismodell.md), en tabell per salg for dropp og for kurs og hendelser, og en tabell ved siden av Wix, Squarespace og Shopify. Merket som forslag i skissen.
- **Det som kommer.** De fem fra «Mer du kan tilby» i admin.
- **Spørsmål.** Eget foretak, hvem kan være med, hvem pakker, hvem eier kundene, og om man kan bare prøve.

![Prisene](bilder/skisse-for-bonder-pris.png)

Butikkens farger og topp, uten blåtrykk-tegningene. På mobil blir alt én spalte, og menyen viser bare «For bønder».

Sjekket av meg i Chromium på 1440 × 900 og 390 × 844: ingen rulling sidelengs, ingen brutte bilder, og rammene viser bondesiden og redigeringen uten skissemerkene.

I butikken (2026-12-21): rammene i toppen er opptil tre ekte bondesider fra butikken, med navnet under, og de får ikke kjøre skript. Redigeringen i admin krever innlogging og kan ikke vises, så «Lett å holde ved like» viser i stedet en bondeside slik den ser ut på mobil, uten lenken «Se hvordan det ser ut». Kortene for nivåene og tabellen per salg er de samme som på `/admin/abonnement`, så Pro har punktet om 3 % per dropp der skissen hadde stilker til butikker. Prosentene kommer fra `ANDELER` i `lib/bk/niva.ts`. «Det som kommer» er listen fra «Mer du kan tilby» i admin, med bildene fra skissen (Unsplash, `design/assets/KILDER.md`). Toppmenyen har ikke fått «For bønder»: siden nås fra invitasjonen på forsiden, bunnen og `/bonde`. På svensk og dansk står det ikke Vipps, fordi betalingen der ikke er valgt (docs/norden.md).

## Forespørsel

Skisse 2026-12-20: `design/blaatrykk/foresporsel.html` og `foresporsel.css`. Blir `/foresporsel` i butikken. Kunden forteller hva hun ønsker, og velger selv hvilke bønder som får det. Det er motsatt av Knopp på `/bestilling`, der vi finner tre florister for henne. Bare Blomster i Byen er ekte. De sju andre bøndene er funnet på, se skissemerket.

![Trinn 2, velg bønder](bilder/skisse-foresporsel-2.png)

- **Trinn 1, Hva ønsker du.** Anledning og sted må fylles ut. Så dato, om hun henter, vil ha det levert eller sendt, produkter, farger, blomster (hodene fra plantebiblioteket), budsjett, fritekst og bilder. «Bare sesongen» og «Overrask meg» kan ikke kombineres med andre farger.
- **Trinn 2, Velg bønder.** Filteret er fylt ut med svarene fra trinn 1, og har i tillegg «Uten sprøyting» og avstand (50 km som standard, i luftlinje). Bøndene som passer, står først, sortert etter hvor mange svar som stemmer og så etter avstand. Hvert kort viser hva som stemmer, og det som ikke stemmer i dus stil. Hun huker av «Send til», opptil fem.
  - **Ute** av listen er bare det som ikke kan gå: feil anledning, ingen av produktene, for langt unna, ikke sending i posten, eller «Uten sprøyting» når bonden ikke har det. De står under «Andre bønder», og hun kan fortsatt sende til dem. Farger og blomster endrer bare rekkefølgen.
  - **«Bare se bøndene»** (`?bonder`) er samme liste uten forespørsel: alle bøndene, uten avkrysning. Det er utgangspunktet for siden `/bonde` med alle bøndene.
- **Trinn 3, Send.** Oppsummering, der hun kan fjerne bønder, og navn, e-post og telefon. Ingen konto. Boksen for nyhetsbrevet er tom. Kvitteringen sier hvem som har fått det, at de fleste svarer innen to dager, og at svarene kommer på e-post.
- **Mobil:** filteret er knappen «Filter (5)», som åpner et ark nedenfra med «Vis 3 bønder».

![Trinn 1](bilder/skisse-foresporsel-1.png)

Bygget 2026-12-21: `/foresporsel` i butikken, modulen `foresporsel` i backend, og innboksen `/admin/foresporsler` for bonden (ikke tegnet). Hva bonden tar av oppdrag, velger hun under Profil. Valg tatt: kunden velger opptil fem bønder, bonden svarer fra sin egen e-post fordi svaradressen er kundens, og kunden kan ikke legge ved bilder, fordi bilder sendt rett til bøndene ville trengt kontroll som ikke finnes. Endret 2026-12-22: forespørslene er flyttet inn i innboksen `/admin/innboks`, og bonden svarer der, ikke fra sin egen e-post. `/admin/foresporsler` sender dit.

Sjekket av hjelpeagenten i Chromium på 1440 × 900 og 390 × 844: alle tre trinn, filteret, grensen på fem, feilmeldingene, kvitteringen, `?bonder` og arket på mobil. Sjekket av meg: trinn 2 på datamaskin (ingen rulling sidelengs, ingen brutte bilder, åtte bønder), og at kvitteringen åpner øverst på mobil etter sending.
## Runde 13: en forside som selger

2026-12-21. Marte: forsiden er stusselig og selger ikke det vi skal levere. Tre løp gjorde hvert produkt og design, og laget hver sin forside: A «Droppet», B «Bøndene» og C «Alt på ett sted». To uavhengige kritikere gikk gjennom dem, alle tre ble rettet, og det beste ble satt sammen til én anbefaling. Uttrykket er Blåtrykk fra runde 12, urørt.

![Toppen i anbefalingen](bilder/runde13-anbefalt-topp.png)

Skissene ligger i `design/runde13/`, med oversikten i `design/runde13/index.html`. Hva vi tilbyr, hvem kunden er, de tre retningene, kritikken, anbefalingen, det som er funnet på og det Marte må ta stilling til, står i [landingsside.md](landingsside.md).

Ikke bygget i butikken.

## Runde 14: e-postene

2026-12-28. Marte ba om en designrunde på e-postene, etter at oversikten viste at ingen av de 79 har bilder og at våre egne ikke ser ut som butikken ([epost.md](epost.md), «Oversikten»). Tre underagenter tegnet hver sin retning på de samme fem e-postene, med den samme teksten (`design/runde14/innhold.md`): droppet er åpent, kvitteringen, du er påmeldt, ny bestilling til bonden, og droppet er åpent med bondens egne farger. Alt er ekte e-post-HTML, så forslaget som velges, kan bli malen.

![Anbefalingen](bilder/runde14-anbefalingen.png)

| Forslag | Ideen | Bærer e-posten |
|---|---|---|
| A, «Butikken i innboksen» | Butikkens utseende, oversatt rolig | Typografi og luft. Blomsten ved hver ordrelinje, bonden ved navnet |
| B, «Blomsterhodene» | Hver e-post åpner med blomstene den handler om | En flate med hodene øverst i kortet |
| C, «Blåtrykk» | De blå tegningene er signaturen | En tegning øverst per type e-post, og en liten nederst |
| D, anbefalingen | A som grunnmur, blomsterflaten fra B i e-postene som selger et dropp, og den lille tegningen fra C nederst i alle | |

Felles for alle: bunn `#FFEDE0` i stedet for `#f6f1ea`, hvitt kort, navnet som bilde i butikkens skrift, svart brødtekst, burgunder bare i titler og knapp, og pilleknapp.

Presentasjonen er `design/runde14/index.html` (`http://localhost:4173/runde14/`): valgene Marte må ta, anbefalingen, de tre forslagene med notatene fra tegnerne, og alle fem e-postene side om side med e-posten slik koden sender den i dag. Bryterne viser mobil, mørk modus og bilder av.

![Side om side](bilder/runde14-side-om-side.png)

Anbefalingen alene står i `design/runde14/anbefalingen.html`: de fem e-postene i full størrelse, på bred skjerm og mobil ved siden av hverandre, hva som er hentet fra hvert forslag, og hvilke av de 79 e-postene som får blomsterflaten, blomsten ved linjene eller ingen blomster.

![Droppet er åpent i anbefalingen](bilder/runde14-d-apent.png)

![Samme e-post fra en bonde med egne farger](bilder/runde14-d-apent-bonde.png)

**Valgene som venter på Marte:**

1. Retningen: A, B, C eller anbefalingen.
2. Om e-poster fra en bonde skal ha bondens farger, som i dag.
3. Om blomsterhodene kan brukes i e-post før Danziger har svart. Anbefalt: bygg plassen, og slå på bildene når rettigheten er avklart.
4. E-postene som sier at svar ikke kommer fram: egen adresse som ikke leses, eller la svar gå til hei@.
5. Spørsmålet om informasjonskapsler: om nei skal bety ingen måling.

**Funnet på i skissene:** kunden, beløpene, prisene, datoene, bestillingsnummeret, kurset, org.nr. og e-postadressene. Ekte: Blomster i Byen, droppet Scoop og navnene på sortene.

**Ikke gjort:** ingenting er bygget. Ingen av forslagene er sett i Gmail, Outlook eller Apple Mail. Blomsterflaten er satt sammen for hånd, og må lages av kode for hvert dropp. Tegnerne av A, B og C har skrevet hva de ikke er fornøyd med, i `notat.md` i hver mappe.

## Runde 19: droppsiden og kassen på mobil, og betalingen på stor skjerm

2026-12-29. Marte: «Alt ser veldig knot ut på mobil? Dropp har veldig mye info på toppen. Og betalingssiden har myyyye tekst.» Og rett etter: «Og selvfølgelig betaling på desktop!!» Sidene ble målt på 390 × 844 og 1440 × 900, og en underagent tegnet forslag til de fire flatene. Presentasjonen er `design/runde19/index.html` (`http://localhost:4173/runde19/`), med dagens side ved siden av forslaget og tallene før og etter. Skissene er levende HTML, og skjermbildene av dagens sider ligger i `design/runde19/i-dag/`.

![Forslagene på mobil: droppsiden, trinn 1 med sending, trinn 1 med henting, og betalingen](bilder/runde19-mobil.png)

| Flate | I dag | Forslag |
|---|---|---|
| Droppsiden: første «Legg til» | 1041 px, 1,2 skjermer ned | 581 px |
| Droppsiden: faktablokken | 300 til 500 px | 102 px |
| Droppsiden: langt navn | 413 px bredt, klippes | to linjer, 309 px |
| Trinn 1: lengde, ord og felt | 3,7 skjermer, 180 ord, 10 felt | 1,7 skjermer, 66 ord, 8 felt |
| Betalingen på mobil: lengde | 3,9 skjermer | 1,7 skjermer |
| Betalingen på mobil: kortfeltet | 1,5 skjermer ned | 519 px |
| Betalingen på mobil: fra kortfeltet til knappen | 1,2 skjermer | 687 px |
| Betalingen på mobil: ord i trinnet | 152 | 98 |
| Betalingen på 1440: knappen | 1275 px, under kanten | 746 til 807 px |

«I dag» er målt i butikken. «Forslag» er målt i skissene i Chrome. Ordene er talt på to måter (dagens tall med alt i kassen, skissenes uten topp og bunn), så de kan ikke sammenlignes på ordet.

**Hva som er gjort i forslaget:**

- **Droppsiden:** tittelen er mindre og brytes i stedet for å klippes. Frist, sending og frakt står på én rad. Merkelappene er ute av toppen. «Ferdige pakker» er ett kort i bredden, så en vare og knappen er på første skjerm.
- **Trinn 1:** brettet er én linje som kan åpnes. Ingressen og feltet «Land» er borte, «Melding til bonden» ligger bak en lenke, fornavn og etternavn står side om side, og forklaringen over avkrysningen er én setning. Valget «Få det sendt» eller «Hent selv» står øverst.
- **Betalingen:** kortfeltet står rett under overskriften. «Dette sier du ja til» er ordrelinjene, summen og fire korte punkter. Selgeren er én linje med navn og org.nr. i stedet for et kort. Hver ting sies én gang.
- **Stor skjerm:** det samme innholdet, med avkrysningen og knappen på samme rad, så knappen er over kanten.

![Betalingen på 1440 i forslaget](bilder/runde19-betaling-stor.png)

Det som må stå før kunden betaler, står fortsatt: hvem selgeren er, summen med frakt, når det sendes, fristen for avbestilling og at det ikke er angrerett, lenkene til vilkårene, og en knapp som sier «Bestill og betal».

**Valgene som venter på Marte** (anbefalt ja på alle):

1. Ferdige pakker først på droppsiden, som ett kort i bredden.
2. Summen rett over betalingsknappen, og brettet som én linje øverst (variant A). Variant B har brettet åpent øverst, som i dag.
3. Selgeren som én linje med navn og org.nr., med foretak, sted og e-post bak et trykk.
4. «Land» ut, og «Melding til bonden» bak en lenke.
5. Avkrysningen beholdes til en jurist har lest varianten uten.

**Funnet på i skissene:** kunden, adressen, org.nr., de to hentestedene, den tredje sorten i Scoop og «Sendes i april».

**Da skissene ble vist:** ingenting var bygget. Skissene er ikke sett i Safari på en iPhone, der feltene til nettleseren tar noe av høyden. På 320 px er betalingstrinnet 942 px, altså lengre enn én skjerm. Etikettene inni kortfeltene er ikke prøvd i Stripes ekte felt. Senere, ikke tegnet: Apple Pay og Google Pay kan gi navn og adresse, så kunden kan slippe trinn 1.

**Bygget og lagt ut 2026-12-29,** etter at Marte sa ja til alle fem valgene. Før og etter i den ekte butikken står på `design/runde19/bygget.html` (`http://localhost:4173/runde19/bygget.html`).

| Flate | Før | Bygget |
|---|---|---|
| Droppsiden: knappen på første pakke | 1185 px | 637 px |
| Droppsiden: tittelen på mobil | 78 px, klippes | 55 px, brytes |
| Trinn 1 | 3,7 skjermer | 2,4 med sending, 2,6 med henting |
| Betalingen på mobil | 3,9 skjermer | 2,3 skjermer |
| Betalingen på mobil: fra toppen av trinnet til knappen | ikke målt | 876 px ved sending |
| Betalingen på 1440: knappen | 1275 px | 797 til 860 px ved sending, 1050 px ved henting |

Avvik fra skissen: etikettene står over kortfeltene, punktene om frist og henting er beholdt ord for ord, og selgerlinjen sier synlig at selgeren er næringsdrivende og at Blomsterkollektivet er markedsplassen. Droppsiden har fått delen «Om droppet» på mobil, med merkelappene og forklaringene som sto i toppen. Hvordan kassen er satt sammen nå, står i [kasse.md](kasse.md), «Utseendet etter runde 19».

## Runde 20: slik vises et dropp i oversikten og på forsiden

2026-12-29. Marte, om side 8 i designmalen («Ett dropp får hele bredden»): «Litt usikker.» Og: «kjør en designtest før vi implementerer. Du har lov til å tenke selv.»

Testen står på `design/runde20/index.html` (`http://127.0.0.1:4173/runde20/` med `tools/forhandsvis.py`). Den har tre forslag og dagens visning, og kan byttes mellom ett dropp med 3 sorter, ett med 13, og to åpne dropp, i tre tilstander, på `/dropp` og forsiden, og i tre bredder. Ingenting i butikken er endret.

- **A · Klyngen** er side 8 i malen: hodene store til venstre, én setning med frist, sending og frakt, og én knapp i full bredde.
- **B · Sortene med navn** er mitt forslag: sortene står med hode, serie og navn, som kortene i plantebiblioteket. Fakta står i par, og bonden står med portrett.
- **C · Foto ved siden av** beholder bildet bonden har valgt, i en egen rute. Teksten ligger aldri oppå det.

Det jeg så: A er det sterkeste bildet med tre sorter, men med tretten blir det sju hoder uten navn. B viser fem sorter med navn og «+8». I C viser fotoet rosa blomster, mens droppet har gul, hvit og mørk rød. B er høyest på mobil.

Anbefalingen min var B.

**Marte valgte A:** «A - kan ha navn on hover. viser palletten.» Klyngen viser fargene i droppet, og navnet på sorten kommer fram når man holder over et hode. Skissen har fått det, og A er standardvalget der.

**Bygget lokalt 2026-12-29,** som panelet øverst på «Alle dropp» og de åpne droppene på forsiden (`modules/bk/alledropp/dropppanel.tsx`, `styles/dropppanel.css`). Det erstatter toppen med foto på «Alle dropp» og de smale kortene på forsiden. Fotoet bonden har valgt, står fortsatt øverst på droppsiden. Bondens side har kortene som før.

Avvik fra skissen: setningen har frist og sending, men ikke frakt, og linjen under har dagene som er igjen i stedet for «Fra 75 kr per plugg». Listen over dropp fra Medusa har ikke de to feltene. Navnet ved hover finnes bare med mus: på mobil går et trykk rett til droppet, og navnene står som skjult tekst for skjermlesere.

**2026-12-30, Marte om A i butikken:** «Jeg er ikke helt overbevist.» Med de tre sortene som finnes, er panelet tre nesten like hoder med luft rundt og fire linjer tekst, og bonden er en linje i versaler. Skissen har fått **forslag D, klyngen med innhold:** hodene fra A, større og tettere og ut over kanten nederst, og teksten fra B (portrett, beskrivelse, fakta i par, knapp i vanlig bredde). D er ikke bygget, og ingenting er bestemt.

**Bakgrunnen.** Marte: «Skal alle ha samme bakgrunn? Eller skal den settes etter "paletten" i droppet?» Kortene hadde farge etter droppet fra runde 17 (`kortfarge` i `farger.ts`), men panelet fra 2026-12-29 bruker den ikke og er fersken på «Alle dropp» og papir på forsiden. Skissen har fått valget «Bakgrunn»: lik for alle, første farge (regelen fra runde 17), sterkeste farge og snittet av fargene, alle med låsen fra runde 17 (L 0,91, metning høyst 0,04). Første farge gir Scoop kaki og sluker det gule hodet. Sterkeste farge gir rosa og løfter det hvite og det gule hodet. Snittet gir en mørkere fersken. Varme paletter havner i et smalt bånd, så to dropp får ofte nesten samme farge. Anbefalingen min er sterkeste farge, lik på begge sider. Ikke bestemt.

**Tilfeldige dropp.** Skissen har «Ni tilfeldige» dropp fra plantebiblioteket, fra 3 til 45 sorter, og «Det største alene». Klyngen viser høyst tjue hoder. Ny regel: «fargen flest har», og valget «Styrke» (metning 0,04 eller 0,07). I 225 tilfeldige dropp får 186 rosa eller fersken, 20 gult, 18 blått eller lilla og 1 grønt, og av de store (13 sorter eller flere) får 88 av 100 rosa eller fersken. Paletten gir altså en egen flate til små dropp og dropp med én farge, og nesten alltid rosa til store og blandede.

**Nøytral flate og tydeligere bonde.** Marte: «Jeg lurer på om bakgrunnsfargen kanskje skal være en litt mørkere tone enn bakgrunnsfargen på siden? Noe "nøytralt?» og «Om alle har lik farge bør kanskje bonden komme tydeligere frem?» Skissen har fått «Litt mørkere enn siden» (sidens farge med 3,5 % svart: #F3F0EC på «Alle dropp», #F3E1D3 på forsiden) og «Mørkere enn siden» (7 %), og valget «Bonden: Tydelig» med portrett på 64 px og navnet i overskriftsskriften. Flaten er da lik for alle dropp, og hodene er den eneste fargen. Ikke bestemt.

**E: full bredde, mer om droppet.** Marte: «Bør et dropp kanskje ha full bredde med mulighet til litt mer info? Som tydelig navn, stor plass til bonde og litt info om innhold? Og litt tags», «De som har veldig mange sorter får veldig små hoder. Kanskje begrense og ha muligheten til å bla?» og «Skulle gjerne hatt en litt varmere bakgrunnsfage som ikke var så grå». Skissen har fått forslag E: ett dropp per rad, høyst sju hoder om gangen med piler som blar, bonden med stort portrett og én setning, stikkord for levetid og bruk (ordene fra filteret på «Alle dropp»), og en linje med antall sorter og slektene. Nye flater: «Varm sand» (#F3E3D3) og «Varm krem» (#F5E9D3). Stikkordene vises når minst halvparten av sortene har dem, og det krever at Medusa teller: listen har i dag bare hvilke verdier som finnes. Panelet er 520 til 550 px høyt på stor skjerm. Ikke bestemt.

**Like store hoder, og å bla.** Marte: «Kan en ha blomsterhodene like store, men satt sammen organisk?» og «Kan du vise alternative måter å vise navigering mellom blomsterhodene på?» Skissen har fått en bukett der alle hodene er like store: de står på et sekskantet gitter rundt midten (sju hoder er ett i midten og seks rundt), ligger litt over hverandre, og er skjøvet og vridd litt. Den er standard i alle forslagene, og «Som før» viser de gamle oppsettene. I E er hodene 168 til 197 px uansett antall sorter. Å bla har fem måter i skissen: pille nederst med piler og teller, piler på sidene med prikker, bare prikker, tekstlenke («Viser 1–7 av 45 · Se flere sorter»), og en rad med ett lite hode per side. Prikkene er 26 px og små å treffe.

**Bestemt 2026-12-30 for E.** Marte: «Tenker vi kan vise bare prikker. Og på mobil vil en scrolle på skjermen. På desktop kan pilene vise on hover? Ikke piler med strek under. Bare pilene. Liker det jeg ser nå!» og «Tenker vi dropper pris? Det vil jo variere veldig? Sett heller antall sorter der!» Altså: like store hoder i bukett, sju om gangen med fulle sider og resten på den siste, prikker som viser siden, sveip på mobil (en rad som ruller vannrett med scroll-snap), piler uten ring som kommer fram ved hover på PC, og fakta uten pris: frist, sending, frakt og antall sorter. Sortene listes ikke med navn i panelet: navnet finnes ved hover og på droppsiden. På forsiden er panelet hvitaktig (papir, #FFFCF7): «På forsiden må dropp ha en hvitaktig bakgrunn.» Flaten på «Alle dropp» (sand eller krem) og stikkordene er ikke bestemt. Ikke bygget.

**Slektene, og bonden mot navnet på droppet.** Marte: «slektene - kan det ta mye plass? Kan det være en ide og heller ha filter? Evt et (i) som lister mer detaljer? … Kan jo bare gå inn på dropp» og «Usikker på om tittel er så viktig for det vil sikkert veldig ofte være miks av blomster så bondens navn og bilde er kanskje vel så viktig?» Slektslinjen nevner høyst tre slekter og teller resten, og tar én linje på stor skjerm og én eller to på mobil. Filteret finnes alt på «Alle dropp» (Sted, Kategori, Blomst og Farge, runde 17). Skissen har fått valget «Vekt (E)»: navnet på droppet størst (som før), jevnt, eller bonden størst. Anbefalingen min var å beholde slektslinjen uten (i) eller knapp, og «Jevnt». **Marte tok slektslinjen ut:** «Jeg vet med det jeg skal legge ut til våren så blir slekstlisten laaaaang.. ikek vits å bare vise 2-3-5 av de 20 jeg skal legge ut.» Panelet har stikkordene og antall sorter, og slektene finnes i filteret «Blomst» og på droppsiden. Vekten mellom bonden og navnet er ikke bestemt.

**Mobil.** Marte: «På mobil ser det ikke så bra ut. Jeg lurer også på om høyresiden skal vises på toppen? Også må vo se på alignment. Nå venstrejusteres alt som ser litt rart ut?» Skissen har fått valget «Mobil (E)»: bonden og navnet øverst og alt midtstilt (standard), det samme venstrejustert, eller som før. Midtstilt følger buketten og prikkene, som alt sto midt på: portrettet over navnet, faktaene to og to, og knappen i full bredde. Hodene er 118 px på mobil i alle dropp. På PC står teksten fortsatt til venstre. Etter «Tittelen kan kanskje stå over teksten nede?» er standarden på mobil: bonden, hodene, navnet på droppet, og så resten. Ikke bestemt.

**Trengs navnet på droppet?** Marte: «Kanskje tittl egentlig IKKE er så viktig?» og «Eller jo? Bør kanskje ha navn for å skille. Hmm.» Skissen har «Uten navnet på droppet» under «Vekt (E)» og «To fra samme bonde» under «Dropp». Med to dropp fra samme bonde og uten navn er det bare hodene, beskrivelsen og datoene som skiller dem. Anbefalingen min er «Bonden størst»: bonden som overskrift og navnet som en liten linje under. Ikke bestemt. Under bondens navn står bare stedet: setningen om bonden er tatt ut («trenger kanskje bare "stavanger" her?»).

**Bestemt 2026-12-30, ettermiddag:** vekten er «Bonden størst» («Jeg liker det du foreslo sist»). Marte ba om en «hakket lysere bakgrunnsfarge» på «Alle dropp», og skissen har fått «Lys krem» (#FAF3E5) og «Lys sand» (#F9EFE5), halvveis mellom fargen og papiret. Stikkordene: butikken har både «Merkelapper» som bonden skriver selv (`dropp.tagger`, vist på droppsiden), og levetid og bruk regnet ut fra sortene (til filteret). Hvilke panelet skal vise, og hvilken flate det blir, er ikke bestemt.

**Bestemt og bygget 2026-12-30:** «La oss bare holde varm sand», og merkelappene er bondens: «La det være bondens. Men at systemet foreslår merkelapper basert på det som er lagt til?» Forslag E er bygget i butikken (`modules/bk/alledropp/dropppanel.tsx`, `bukett.ts`, `hodesider.tsx`, `styles/dropppanel.css`): alle åpne dropp er paneler i full bredde på «Alle dropp» (varm sand) og på forsiden (papir), med bonden størst, sju hoder per side, prikker, piler på PC og sveip på mobil. I oppsettet foreslår butikken merkelapper ut fra sortene, og bonden trykker på dem hun vil ha. Skjermbilder av det bygde: `design/runde20/bygget-*.png`. Hva som er prøvd, står i loggen i [README.md](README.md), 2026-12-30.

## Runde 21: to sammenligninger

Laget 2026-12-30, etter at Marte ba om å få se «det forrige designet av plantebiblioteket vs det som er nå», og lurte på å ta Gloock tilbake i stedet for Newsreader. Begge ligger i [`../design/runde21/`](../design/runde21/):

- [`index.html`](../design/runde21/index.html): plantebiblioteket slik det ligger ute (før Svev) mot slik det er lokalt, som skjermbilder side om side eller én om gangen.
- [`skrift.html`](../design/runde21/skrift.html): sju sider i butikken med overskriftene i Newsreader og i Gloock.

Ikke bestemt: hvilken utgave av plantebiblioteket, og hvilken skrift.

## Runde 22: nyanser

Bygget 2026-12-30, etter at Marte ville ha «flere nyanser av en farge … aprikos, lavendel, lilla, lyserosa, fersken», gjerne flere enn fire, og spurte: «Tenkte på sirkel i biblioteket så vises det bare 2. Kan en vise sirkler av alle tonene i stedet?» Hun ba meg ta valgene.

- **En fast palett på 32 nyanser**, to til fem i hver av de ti fargegruppene, fra lyst til mørkt: hvit, kremhvit, champagne; lys gul, gul, gyllen; fersken, aprikos, oransje, korall, terrakotta; lyserosa, rosa, laks, gammelrosa, sterk rosa; rød, mørk rød, burgunder; lavendel, mauve, lilla, mørk lilla; lyseblå, blå, mørk blå; limegrønn, grønn; bronse, brun, sjokolade; svart. Fast liste og ikke fritekst, fordi en nyanse da kan søkes opp, oversettes og tegnes som en prikk. Fargene på prikkene står i `apps/storefront/src/modules/bk/bibliotek/tekster.ts`.
- **Én prikk per nyanse**, i rekkefølge, uten tak, på sortssiden og i panelet i plantebiblioteket. Den delte prikken med to farger er borte. Fargeteksten («hvit med skjær av skjellrosa») står som før, og navnene på nyansene står små under når teksten ikke alt sier dem. Uten fargetekst (ofte på de andre språkene) er navnene teksten.
- **Kortene i oversikten har ingen prikker.** De er holdt rene (hode, slekt, navn), slik Marte valgte i runde 21.
- **Nyansene står i filteret under fargene** (Marte samme kveld: «skulle gjerne sett nyansene i filteret også»). Velger kunden «Rosa», kommer lyserosa, laks, gammelrosa og sterk rosa rett under. Uten noe valgt ligger alle tjueto bak «Vis nyansene (22)», så resten av filtrene ikke skyves ut av skjermen. De ti fargene selv står ikke en gang til som nyanser. Fargen og nyansen er ett valg: «Lyserosa» tar plassen til «Rosa» (færre treff), og «Rosa» etterpå gir hele fargen igjen. Flere farger og nyanser sammen gir sorter som har en av dem. Nyansene finnes også i søket: «aprikos», «lavendel», «kremhvit», og «apricot» på engelsk.
- **«Plante» er et nytt filter**: risp, kosmos, løvemunn (Marte: «velge i filteret å se alle "risp"»). Det er slekten i dataene, men kunden sier ikke slekt, og «art» er noe annet i biblioteket (fanene på slektssiden), så gruppen heter «Plante». Biblioteket har 86, så de står som en liste i en boks som ruller (seks linjer synlige), med feltet «Finn plante» over, som finner dem på navn (Marte dagen etter: «bør kanskje være en søk/multiselekt»). Flere kan velges, og de valgte står øverst med hake. Uten blomsterhode: åttiseks små bilder ble mer å lete i, ikke mindre. En plante uten treff med det som ellers er valgt, vises ikke. På slektssiden står ikke filteret, for der er alt én plante.
- **Filteret er en skuff i venstrekanten av vinduet** (fra 901 piksler), ikke et kort: helt inntil kanten, i hele vinduets høyde, og den glir ut fra kanten. Siden bruker hele bredden (Marte 2026-12-31: «tar opp venstresiden uten å ha så mye dødplass», og så: «helt inntil venstresiden som noe som animeres ut fra kanten. Kanskje ser en flik som heter filter»). Lukket står bare **fliken «Filtre»** i kanten, fylt med kobolt, med ordet på høykant og tallet på filtrene som står på. Den følger med når siden rulles. Knappen «Filtre» ved søket er borte. Åpen skyver skuffen blomstene til side, på alle bredder, så den dekker ingenting. Valgene står to og to i like brede felt. Skuffen står åpen første gang fra 1200 piksler, og nettleseren husker om kunden har lukket den. Under 1200 piksler lukkes den når en sort åpnes, for der er det ikke plass til skuffen og panelet samtidig. På mobil er arket nedenfra som før.
- **Søket står over blomstene**, i samme spalte som dem, og flytter seg til høyre med dem når skuffen åpnes («Bør søk heller holdes til høyresiden?»). En utgave med søket øverst i filteret ble prøvd og forkastet samme dag: Marte opplevde at søket ble borte når filteret åpnet. Søket følger ikke med når siden rulles.
- **Bonden velger nyanser i skjemaet** der hun før krysset av fargegrupper: paletten gruppe for gruppe, og over den listen med det hun har valgt, i den rekkefølgen hun trykket. Den første er «Hovedfarge», og hver av de andre har «Gjør til hovedfarge» og et kryss. Før ble rekkefølgen den faste i listen, så hun kunne ikke si hvilken farge som var hovedfargen.
- **Sortene som fantes, har fått nyanser ut fra fargeteksten.** Fargegruppene er de samme som før på alle. 344 av 537 fikk en annen nyanse enn fargegruppens egen, og de står i [`kilder/nyanser-forslag-2026-12-30.md`](kilder/nyanser-forslag-2026-12-30.md) så de kan ses over.

Skjermbilder: [`../design/runde21/nyanser-sortside.png`](../design/runde21/nyanser-sortside.png) og [`../design/runde21/nyanser-panel.png`](../design/runde21/nyanser-panel.png).

## Runde 23: tegningene på siden for bønder, og veien dit

Bygget 2026-12-30. Presentasjonen er [`../design/runde23/index.html`](../design/runde23/index.html) (`http://127.0.0.1:4173/runde23/`), med skjermbilder av butikken.

- **Tegningene i toppen på «For bønder»** er strektegningene «På blomsterjordet», to sett på seksten (`~/Downloads/Blomsterkollektivet/Sett-1` og `Sett-2`). Samme to stykker og samme bevegelser som blomstene på forsiden. **Valgt: Martes eget oppsett**, se nederst i denne listen. Rundene før står her for historien.
  - **Første runde**, seks forslag: A Redskapene, B Boden og sykkelen, C Drivhuset, D Høsten, E Bonden, F To store. Marte: «Mye er rotete satt sammen, du må se at det er harmoni i alt», sykkelen og pluggen med zinnia likte hun ikke, D var nærmest, og F likte hun også, «men ble litt tomt».
  - **Andre runde**, tre forslag bygget på D og F: G Høsten, ryddet (beskjæringssaks, blomsterbøtte · solhatt, høstekurv), H Buketten og saksen, fylt ut (bukett, blomstersaks · solhatt, hagehansker), I Blomster i alt (hyssing, blomsterbøtte · blomsterglass, høstekurv).
  - **Tredje runde.** Marte om andre runde: «Alle alternativene var så firkanta», «Forsiden er mer organisk der de passer sammen bedre». Tre forslag bygget slik forsiden er: M Fra jordet (skabiosa, beskjæringssaks, blomsterbøtte · solhatt, løvemunn, høstekurv), N Buketten (bukett, georgine, blomstersaks · solhatt, matrem, hagehansker), O Mest blomster (skabiosa, valmue, georgine · erteblomst, løvemunn, matrem, blomstersaks).
  - **Reglene for harmoni:** blomster vokser inn fra kantene og hjørnene og får kuttes av kanten, tingene står hele mellom dem. Alt er vridd litt, og tegningene griper inn i hverandre uten at strekene krysser. Omtrent samme strektykkelse på skjermen i alle (de er tegnet med 7 til 13 enheter strek, så størrelsen regnes ut fra streken). Ikke fire tegninger i hvert sitt hjørne.
  - **På mobil** kommer én tegning inn fra hvert av de nederste hjørnene, vridd, som blomstene på forsiden.
  - **Martes oppsett, valgt.** Marte sendte en skisse, [`../design/runde23/martes-skisse.png`](../design/runde23/martes-skisse.png): «Hva om du kan lage noe slikt?». To hauger som stiger fra midten nederst og ut mot kantene, elleve tegninger, ingen vridd: solhatt, bukett, vannkanne, drivhus, såbrett og blomstersaks til venstre, papirbukett, hyssing, støvler, trillebår og beskjæringssaks til høyre. Størrelsene og plassene er målt i skissen og lagt inn i samme forhold. Etter «Liker det! men skulle gjerne hatt bildene noe større og at de kommer litt mer ut av kanten» og «Kanskje få til noen bilder oppe også?»: 0,86 av arket hennes på en 1440 bred skjerm (først 0,75), rundt 40 piksler ut over hver side og under bunnen, og merkelappen hengende fra kanten i menyen. En høstekurv sto øverst til høyre en stund, og ble tatt bort igjen («blomsterkurven øverst til høyre kan vi ta bort»).
  - **Redusert utgave under 1120 piksler bredde** (Marte: «bør kanskje ha en redusert versjon på disse mindre skjermene? Altså færre, men større»). Fem tegninger står igjen, de som står ytterst i hvert stykke: buketten og drivhuset til venstre, papirbuketten, hyssingen og trillebåra til høyre. Stykkene er til gjengjeld 40 og 47 prosent av bredden, mot 29 og 36. Merkelappen henger fortsatt i menyen.
  - **Regler som følger med oppsettet:** de to saksene inn mot midten vises ikke i vinduer lavere enn 672 piksler (teksten fyller høyden der). I lave vinduer krymper stykkene så hatten ikke kuttes under menyen, og merkelappen blir kortere så den ikke når bryteren. På mobil (under 620 piksler) står buketten og trillebåra, én fra hvert hjørne, litt ut over kanten.
  - **Fem store i stedet for elleve små.** Da oppsettet lå ute: «for bønder har fortsatt litt små ikoner. Liker bedre sånn som landingssiden er med større illustrasjonener», «du kan kutte noen ting om det blir for mange». Nå står de fem som sto ytterst i oppsettet hennes, omtrent halvannen gang så store: buketten over drivhuset til venstre, papirbuketten over hyssingen og trillebåra til høyre. De går ut over sidekantene, og drivhuset og trillebåra ned under bunnen. Hatten, vannkanna, såbrettet, støvlene og de to saksene er kuttet. Samme utgave på alle bredder over 620 piksler, så de egne reglene for smale og lave vinduer (de to punktene over) er borte: stykkene er aldri høyere enn toppen, og ingen tegning når inn til teksten.
  - **Kvisten med erteblomster ved menyen** står bare på forsiden. Den har tykkere strek enn tegningene fra jordet. På «For bønder» henger merkelappen der.
- **Veien fra forsiden til «For bønder»: bryteren er valgt** (Marte: «velger 2.1»). «Kjøp planter | Selg planter» står over den lille linjen i toppen på begge sidene, og siden man står på, er fylt. De tre andre forslagene (knapp med tekst, bare ikon og merkelapp nede til høyre) er tatt ut av koden.
- **I koden** står oppsettet som tall i `apps/storefront/src/modules/bk/landing/jordet.ts`, og de seks tegningene som er i bruk (fem i toppen og merkelappen), i `public/blaatrykk/jordet/`. Valget med `?tegn=`, de andre forslagene og de ubrukte tegningene er fjernet.

## Må bestemmes

- Font. Marte er ikke fornøyd med Allo, se runde 6. Fargene fra runde 5 står
- Logo. Se logoforsøkene i [`../design/plukket/logo.html`](../design/plukket/logo.html)
- Hvilke funn i designreviewen som skal fikses. Funn 2 (kontrast) er gjort i runde 5
- Landingssiden. Første utgave er tegnet, se [forste-versjon.md](forste-versjon.md)
- Om en ferdig pakke er en gruppe ordrelinjer eller et eget produkt. Se [slipp.md](slipp.md)
- Ordmerke/logo. Mockupene bruker bare navnet satt i fonten
- Egne bilder, se bildeoppskriften
- Tone i tekstene. Alle tekster, priser og plantefakta i mockupene er plassholdere, også omtalen av Marte og Fjola
- Bondens side og adressene. Se [sidekart.md](sidekart.md), «Spørsmål til Marte»

