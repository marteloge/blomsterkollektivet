# A: Butikken i innboksen

**Ideen.** E-posten er butikken selv, oversatt stille: krem rundt et hvitt kort, navnet i butikkens skrift øverst, burgunder titler, svart tekst og én pilleknapp. Bilder står bare der de forteller noe: blomsterhodet ved hver sort i en bestilling, og bondens portrett eller logo ved navnet hennes. Resten gjøres med typografi og luft, så e-posten er rolig, rask å lese og til å stole på.

**Likt i alle.** Navnet (bilde, 203×31) til venstre på kremen over kortet; kortet 600 px, 48 px luft på sidene (22 px på mobil), radius 16. Én skala: overlinje 14 px halvfet grå, tittel Georgia 34/40 (28/34 på mobil), ingress 17/27, brødtekst 16/25, smått 14/22, bunn 13/20, mellomtitler Georgia 21. Faktatabell med etikett til venstre og hårstreker. Ordretabellen: hode 48 px, navn halvfet, antall × pris grått under, beløp til høyre med tabellsifre, summer innrykket under navnene, totalen over en svart strek på 2 px, mva grått under. Bokser i lys krem uten kant, tittel i Georgia. Knappen er venstrestilt (full bredde på mobil). Bunnen står utenfor kortet, på kremen.

**Endres med typen.** Fra bonden: portrettet og navnet øverst i kortet i stedet for overlinjen, og bondens tekst i kursiv Georgia med en tynn strek. Droppet: tre fakta på rad (Frist, Sendes, Frakt). Kvitteringen: overlinjen «Kvittering», ordretabellen, avbestillingen, selgeren med portrett ved siden av. Testbetalingen er et gult felt øverst i kortet (ligger klart som kommentar i kvittering.html).

**Bondens utseende (apent-bonde).** Følger bonden: flaten rundt kortet, titler og knapp, logoen ved navnet (på hvit, rund flate), og tonen i boksene og sitatstreken. Alltid Blomsterkollektivets: navnet øverst i sin egen burgunder, det hvite kortet, svart tekst, skriftene og skalaen, tabellene, bunnen og alt som er pålagt (kvitteringen, avmelding).

**De korte beskjedene** (sendt, ny sendetid, påminnelse): overlinje, tittel, ett eller to avsnitt, høyst tre fakta og knappen. Ingen bilder om det ikke er en sort eller en bonde. De skal være så korte at kortet nesten er kvadratisk.
**Til bonden og administratorene:** alltid i Blomsterkollektivets utseende, uten portrett. Samme ordretabell, og pengene som egen tabell med «Du får» som sterk linje. Administratorene får den samme tørre formen, med flere fakta og lenker, og aldri bondens farger.

**Det e-postkoden mangler i dag.**
- Navnet som bilde i toppen, med lys utgave i mørk modus (vis/skjul med klasser), i stedet for teksten «Blomsterkollektivet».
- Krem `#FFEDE0` som bunn (i dag `#f6f1ea`) og svart tekst i stedet for `#2b2220`; toppen flyttes ut av kortet, bunnen også.
- Bildeadresse per sort i ordrelinjene (feltet `bilde` finnes, men fylles ikke), og 48/40 px med klasser for mobil.
- Bonderaden (portrett/logo + navn + sted) som egen kloss, og portrett på selgeren i kvitteringen.
- Tre fakta på rad som variant av `fakta`; sitat uten signatur; boks uten kant.
- VML-knapp for Outlook (`v:roundrect`), så pillen ikke blir firkantet.
- Bondens farger i mørk modus: en lys utgave av tittelfargen (her `#F5B6CE`), regnet med kontrastreglene i `tema.ts`.

**Hva kan gå galt.**
- Outlook (Windows): ingen radius på kortet og boksene, Arial i stedet for systemskriften; knappen holdes rund med VML. Georgia står seg.
- Bilder av: navnet faller tilbake til alt-teksten i Georgia; hodene har tom alt fordi navnet står ved siden av, så tabellen leses som før. Portrettet får alt «Marte».
- Mørk modus: Apple Mail og iOS følger klassene. Gmail-appen inverterer selv og leser ikke `prefers-color-scheme`; navnet blir da det mørke bildet på mørk flate (svak kontrast). Outlook.com får bare tekstfargene.
- Vekt: 11–23 KB HTML; hodene er 240 px PNG (vist i 48), bør lagres som 96 px for retina, rundt 10 KB stykket.
- Bilderett: hodene er sortsbilder fra leverandøren av Scoop; vi må ha lov til å bruke dem i e-post. Portrett og logo er bondens egne og må lastes opp av henne.
