# B: Blomsterhodene

**Ideen.** E-posten åpner med blomstene den handler om, så kunden ser hvilke blomster det gjelder før hun leser noe: hele droppet i en klynge, akkurat det hun kjøpte, eller en liten bukett til kurset. Bonden står som en person rett under blomstene, med rundt portrett, navn og sted. Blomsterkollektivet er bare det lille navnet over kortet og linjen nederst.

**Likt i alle.** Kremflate ute, hvitt kort, lite navnebilde øverst til venstre (små lenker til høyre når e-posten har dem), et kremfarget «blomsterbed» øverst i kortet, så personlinjen (portrett 56 px + navn/sted), tittel i Georgia, svart brødtekst, pilleknapp, og bunnteksten ute på kremen. Bedet er alltid krem og er en del av bildet (JPG), så blomstene ser like ut i lys og mørk modus og i alle klienter.
**Endres etter type.** Hva som ligger i bedet: dropp = klynge av alle sortene (ett bilde laget når droppet åpner); kvittering og «Ny bestilling» = én flis per sort som er kjøpt (maks fire, ellers fire og «+3» som tekst), og samme hode igjen som 48 px ved hver linje; kurs = liten bukett. Kvitteringen har portrettet også ved selgeren.

**Når e-posten ikke handler om blomster** (passord, bekreft e-post, konto, utbetaling, rapporter): ingen hoder. Hodene betyr «dette gjelder planter»; brukt som pynt mister de det. Da åpner kortet rett på tittelen, eller med én liten blå strektegning (saks, knopp) på kremstripe hvis den trenger et ansikt. Regelen i koden: bedet vises bare når e-posten har produkter (sorter, dropp, kurs).
**Korte beskjeder** (dropp stenger snart, sendt, venteliste): smal stripe med 3–5 små hoder (64 px) i stedet for hele klyngen, og ellers bare tittel, én linje og knapp.
**Til bonden:** alltid Blomsterkollektivets farger, uten portrett (det er henne selv), men med hodene når det gjelder bestillinger eller droppet hennes. Overlinjen er droppets navn.
**Til administratorer:** verktøy-e-post, ingen bed og ingen bilder utenom navnet. Tett fakta-tabell.

**Bonde med eget utseende** (apent-bonde): bunnfargen (også bak blomstene i bedet), farge på titler og knapp, og logoen i stedet for portrettet følger bonden. Alltid Blomsterkollektivets: oppsettet, skriftene, det hvite kortet, svart tekst, navnebildet øverst, bunnteksten og mørk modus (bondens farge lysnes for mørk bunn, som `tema.ts` gjør i dag).

**Det e-postkoden mangler i dag** (`oppsett.ts`):
- En `bed`-kloss (fullt bilde eller rad med fliser) og en `person`-kloss med portrett. Bondens portrett finnes ikke i profilen; i dag er det bare logo.
- Kobling fra ordrelinje/sort til hodebilde (`Ordrelinje.bilde` finnes, men fylles ikke med hoder), og et felt for kursets bilde.
- Bildejobb med `sharp` (er allerede avhengighet): lager klyngen per dropp i bondens bunnfarge når droppet åpnes, og flisene per sort én gang. Lagres med fast adresse og hurtigbuffer.
- Navnebilde som bytter til lys utgave i mørk modus (`b-lys`/`b-mork`), og at bedet ikke får mørk-klasse.
- Hodene må ha samme utsnitt og bakgrunn (frilagt) for alle bønder; i dag finnes de bare for Scoop.

**Vekt og størrelser.** Ett hode som PNG er 70–100 kB, så 13 hoder rått er over 1 MB. Produksjonen skal aldri sende de frilagte PNG-ene. Server i 2× og JPG på kremen: klyngen 1152×432 (~65 kB, vises 576×216), bukett 1152×384 (~30 kB), flis 264×264 (~8 kB, vises 132), linjehode 96×96 (~2 kB, vises 48), portrett 112×112. Dropp-e-posten blir da ~95 kB med bilder, kvitteringen ~60 kB.

**Hva kan gå galt.**
- Outlook (Windows): ingen runde hjørner, så fliser og portrett blir firkanter, og bedet får rette kanter. Det leses fortsatt. Alt-teksten har egen skrift og farge, som Outlook ofte ignorerer.
- Bilder av: bedet står igjen som kremfelt med sortnavnene i alt-teksten; portrett og linjehoder blir tomme kremsirkler; navnet blir tekst. Ingen informasjon står bare i bilder. Ved bilder av er det et tomt felt øverst, og det tar plass.
- Mørk modus: bedet er med vilje lyst (som et fotografi). Gmail i app tvinger noen ganger mørk bakgrunn på celler: da blir flatene rundt flisene mørke mens flisene selv er krem, så de ser ut som små lyse ruter. Gmail leser ikke media-spørringen, så navnet blir burgunder mot mørk bunn.
- Mørke sorter (Sweet Cherry, Red Velvet) trenger kremen; frilagt rett på mørkt kort forsvinner de. Derfor JPG med krem, ikke gjennomsiktig PNG.
- Bilderettigheter: hodene er utsnitt av sortsbilder (trolig fra foredleren/leverandøren). Bruk i markedsførings-e-post må være avklart, og hver bonde må eie eller ha lov til portrett og sortsbilder.
- Klyngen er satt sammen for hånd her. En maskin må plassere 3–20 hoder pent; med få sorter blir det en rad, med mange må den velge ut.
