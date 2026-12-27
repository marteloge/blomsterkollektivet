# Retning C: Blåtrykk

**Ideen.** De blå strektegningene fra forsiden er kjennetegnet: hver e-post åpner med en stor tegning som står på kremflaten og vokser ned mot det hvite kortet, med navnet ved siden av. Hver type e-post har sin egen tegning, så Marte og kundene kjenner igjen e-posten før de leser den. Under kortet lukker en liten erteblomst alle e-postene, alltid den samme.

**Det samme i alle.** Krem bunn `#FFEDE0`, hvitt kort med runde hjørner, navnet som bilde øverst til venstre, svart brødtekst i systemskrift, titler i Georgia og burgunder, én pilleknapp i burgunder, fakta i to kolonner med tynne streker, erteblomsten og bunnteksten på kremflaten under kortet. Blått finnes bare i tegningene.
**Det som skifter.** Bare tegningen i toppen og innholdet i kortet. Blomsterhoder står bare der e-posten handler om sorter: som en rad på 40 px i droppet, og 40 px ved hver linje i kvitteringen og bestillingen.

**Tegning per type** (gjelder alle 79, også de som ikke handler om en blomst):
- Kunden, noe er åpent eller klart: kosmos (utsprunget). Noe som kommer snart, eller påminnelser før fristen: knopp.
- Kvittering, avbestilling, refusjon: saks (klippet og ferdig).
- Kurs og påmelding: matrem (en liten bukett).
- Konto, innlogging, passord, samtykke: valmue.
- Til bonden (ny bestilling, utbetaling, nytt fra kunden): blad-2. Til administratorene: blad-1. Arbeids-e-post får blad, ikke blomst, så de skiller seg fra det kundene får.

**De korte beskjedene** (passord, «e-posten er bekreftet») blir bare toppen med tegning, tittel, én setning, knappen og bunnen; tegningen bærer dem, så de ser ikke tomme ut. **Bonden og administratorene** får samme oppsett med blad i toppen og tettere tabeller; de er alltid i Blomsterkollektivets utseende.

**Bonde med eget utseende** (`apent-bonde.html`). Toppen er avsenderens flate: hun får bunnfargen, titlene og knappen i sin farge, og logoen med navnet sitt i toppen, der tegningen ellers står. Den store blå tegningen faller bort i hennes e-post, fordi den er Blomsterkollektivets stemme: ved siden av hennes logo og bringebærfarge ville to merker kjempe om toppen, og blått mot `#8F2D56` på rosa svekker begge. Det som alltid er Blomsterkollektivets: den lille blå erteblomsten og bunnteksten, oppsettet, svart brødtekst og «via Blomsterkollektivet».

**Det e-postkoden mangler i dag** (`oppsett.ts`, `tema.ts`):
- En `topp`-kloss med to celler (navnebilde og tegning) som står på bunnfargen over kortet, og en `bunn` som står under kortet på bunnfargen i stedet for i en grå boks.
- En tegning per mal (felt i malen eller tabell type → tegning), og bildepar lys/mørk med klassene `c-lys`/`c-mork`.
- Absolutte bildeadresser og tegningene ferdig beskåret i 2x (520×380), pluss mørke kopier i lysere blå `#93ABEF` (ligger i `c/tegninger/`).
- Små kopier av blomsterhodene (96 px, og raden med alle 13 som ett bilde per dropp); `ordretabell` har et `bilde`-felt, men det må fylles med sortens hode.
- Regelen «uten eget utseende: tegning i toppen; med eget: logo i toppen» i `topp`, og en `bunn` som alltid bruker Blomsterkollektivets tegning.

**Det som kan gå galt.**
- Outlook på Windows: runde hjørner og rund logo blir firkantet, mørke bildekopier vises aldri (de er skjult for Outlook), Outlook.com i mørk modus bytter bunnen selv, og den blå tegningen står da på mørkt med svak kontrast.
- Gmail leser ikke `prefers-color-scheme`; appen inverterer selv, og kan gjøre kremflaten mørk med blå tegning på. Tegningen er pynt, så teksten tåler det, men den blir svak.
- Bilder av: toppen blir en tom kremflate med navnet som Georgia-tekst (alt-teksten), og noen klienter tegner en tom ramme der tegningen skulle stått. Alt det som skal leses, er tekst.
- Vekt: tegningene er 4–25 kB, raden med blomsterhoder 41 kB. Uten nedskalerte kopier ville hodene alene vært over 1 MB.
- Bilderettigheter: tegningene må være kjøpt eller tegnet med rett til bruk i e-post og i endrede utsnitt (beskåret, rotert, omfarget). Hodene er fra sortsbildene; sjekk at bruken i e-post er dekket.
- Testmerket (gult felt) skal stå øverst i kortet, over overlinjen; det er ikke tegnet i skissen.
