# Idébank

Ideer fra Marte som ikke er bestemt eller bygget. Nye ideer legges her, med dato. Når en idé blir stor nok, får den en egen fil, og her står bare lenken.

| Idé | Dato | Status | Mer |
|---|---|---|---|
| Oppdrag: åpen markedsplass, også for butikkers KI-agenter | 2026-12-22 | Skrevet ned, med noen valg tatt | [oppdrag.md](oppdrag.md) |
| Blomstermarked: marked med flere bønder, arrangør, QR-betaling og runden man planlegger | 2026-12-22 | Tegnet, ikke bygget | [blomstermarked.md](blomstermarked.md) |
| Blomsterabonnement (CSA) som bøndene selger | 2026-12-22, mer 2026-12-27 | Bare idé | Under |
| Bondens profil samler alt for kjøperen: kontakt, kalender | 2026-12-27 | Bare idé | Under |
| Plukkliste for bonden: hva som skal plukkes dag for dag, ut fra bestillingene | 2026-12-27, avklart 2026-12-28 | Bare idé | Under |
| Stempelkort for kunder | 2026-12-22 | Bare idé | Under |
| Bukettdager: bestill bukett og hent på gården | 2026-12-22 | Bare idé, for senere | Under |
| Bondens egen kalender: bestillinger og hendelser i Google, Apple og Outlook | 2026-12-22 | **Feature, planlagt.** Nivå 1 først. Marte ser på det senere | Under |
| Sesongplanlegging med KI (MCP) | 2026-12-22 | Bare idé, for senere | Under |
| Prisliste for godkjente forhandlere (stilker) | 2026-12-22 | Notert. Bygger på [stilker.md](stilker.md) | Under |
| Bondens e-poster: skriv til følgerne, se hvordan e-postene ser ut, og egne farger | 2026-12-28 | Idé, ikke bygget. Deler er planlagt i [epost.md](epost.md) | Under |
| Kundens profil: se kjøpene, lagre blomster, logge inn med Google, og kjøp som følger med e-postadressen | 2026-12-28 | Skrevet ned. Mye finnes, se under | Under |
| Sending: flere dropp i samme pakke, med én frakt | 2026-12-28 | Stripe er lest og prøvd i sandboxen. Ikke tegnet, ikke bygget | [sending.md](sending.md) |

## Blomsterabonnement

**Marte:** «Blomsterabonnement er en ting.»

Kunden betaler for faste leveringer fra én bonde gjennom sesongen, for eksempel en bukett hver uke eller annenhver uke.
- Det kan være til et hjem, et kontor eller en restaurant.
- En variant er abonnement på plugger, med en kasse per sesong.

**Det passer med det som finnes:**
- Dropp er salg av noe bestemt i forkant, med én sending. Et abonnement er mange sendinger fra samme avtale.
- Det gjentatte oppdraget i [oppdrag.md](oppdrag.md), som buketter til en bedrift hver uke, er nesten det samme, bare for bedrifter og med faktura.

**Spørsmål:**
- **Betaling:** trekk per levering, eller hele sesongen på forhånd?
  - Trekk per levering krever gjentakende betaling hos betalingsløsningen.
  - Hva Stripe, Dintero og Vipps tilbyr for gjentakende betaling, er ikke sjekket.
- **Hopp over og pause:** for eksempel i ferien. Hvor lenge før kan kunden gjøre det?
- **Hva bonden lover:** «sesongens blomster» eller noe bestemt? Hva skjer når det er dårlig vær og lite å plukke?
- **Henting eller levering:** henting hos bonden, lokal levering, eller ikke i posten fordi snittblomster ikke tåler posten?
- **Hva plattformen tar:** samme prosent som for dropp?

**Marte 2026-12-27:** «Kan du også notere ned forslag om CSA (blomsterabonnement), at bøndene kan selge det?»
- CSA står for community supported agriculture, på norsk andelslandbruk: kunden kjøper en andel av sesongen på forhånd og henter eller får buketter gjennom den.
- Det gjør abonnementet til noe bonden legger ut og selger selv, på linje med dropp, kurs og selvplukk, og ikke noe plattformen driver.
- Det henger sammen med idéen under om at profilen samler alt for kjøperen: en abonnent trenger å vite når og hvor hun henter, hva hun får, og hvordan hun gir beskjed.
- **2026-12-28:** «Blomsterabonnement» står som et av de seks kortene merket «Kommer» i feltet «Mer enn planter» på forsiden. Ingenting annet er bygget.

## Profilen samler alt for kjøperen

**Marte 2026-12-27:** «Og at vi på profilen har organisering av alt. F.eks. tydelig hvordan kjøper kan kommunisere lett, legge til i plukkliste, kalender, osv. You know. Bare noter ned ideen sånn at den kommer med videre.»

Idéen: bondens side er stedet der en kjøper holder orden på alt hun har med bonden å gjøre, ikke bare en presentasjon.
- **Kontakt:** det skal være tydelig hvordan kjøperen når bonden, og lett å gjøre det.
- **Plukkliste:** hører ikke hjemme her. Den er for bonden, se «Plukkliste for bonden» under.
- **Kalender:** det som skjer, og det kjøperen selv har bestilt eller meldt seg på, kan legges i kalenderen.
- **Og så videre:** samme tanke for abonnement, kurs, selvplukk og dropp.

**Det som finnes fra før og kan bygges videre på:**
- Samtaler mellom kjøper og bonde («Skriv til …», innboksen til bonden, og «Meldinger» på Min side).
- En offentlig kalender per bonde, `/bonde/<handle>/kalender.ics`, med hendelsene og fristene. Se «Bondens egen kalender» under.
- Følging med e-post, påmelding til kurs og selvplukk, og bestillingene under Min side.

**Ikke avklart:**
- Om dette er en del av bondens side, av Min side, eller begge.
- Hva som er Gratis, Pro og Premium for bonden.

## Plukkliste for bonden

**Marte 2026-12-28:** «Hva er plukklisten? Det er for bonden. Når de har fått inn bestillinger og feks har CSA. Så kommer det inn i organiseringen av bestillinger som alt annet sånn at de dag for dag kan se hva de skal plukke - evt se fremover på uken.»

Idéen: bonden ser dag for dag hva hun skal plukke, og kan se framover i uka.
- Listen settes sammen av alt som er bestilt: blomsterabonnement, buketter, og annet som skal høstes til en bestemt dag.
- Den er en del av organiseringen av bestillinger hos bonden, sammen med resten, ikke en egen ting for kjøperen.

**Det som finnes fra før og kan bygges videre på:**
- Bondens oversikt over bestillinger, og pakkelisten for et dropp.
- Bondens egen kalender, se under.

**Ikke avklart:**
- Om listen er per sort og antall stilker, eller per bestilling.
- Om den gjelder plugger også (de pakkes, de plukkes ikke), eller bare snitt.

## Stempelkort for kunder

**Marte:** «Du får selvplukk nummer X gratis, plugg nummer Y gratis eller bukett nummer Z gratis.» Det gir kunden en grunn til å handle gjennom plattformen.

**Forslag:**
- **Stempelkort per bonde.** Bonden velger selv hva som gir stempel og hva det gratis er, for eksempel «10. selvplukk gratis».
- **Bonden betaler det gratis,** og plattformen holder tellingen.
- **Stempler kommer bare fra kjøp gjennom plattformen.** Det er insentivet.
- **Kunden ser kortene** på Min side.

**Det må på plass først:**
- **Kjøp som kan telles:**
  - Dropp telles allerede, fordi de er ordre.
  - Selvplukk og buketter selges ikke gjennom plattformen i dag. Selvplukk er en hendelse med påmelding, uten betaling.
  - For at et besøk skal telle, må det kunne registreres. Et eksempel er en QR-kode som bonden skanner, eller som kunden viser.
- **Konto:** en kunde uten konto kan ikke samle stempler. Det er også en grunn til å lage konto.

**Spørsmål:**
- **Hvem kortet gjelder for:** per bonde, eller felles for hele Blomsterkollektivet? Et felles kort må noen betale for. Hvem?
- **Når det gratis brukes:** trekkes det automatisk i kassen, eller får kunden en kode?
- **Utløp:** varer stemplene en sesong eller for alltid?
- **Nivå:** er stempelkort en del av Pro?

## Bukettdager: bestill bukett og hent på gården

**Marte:** «Kan en ha bukettbestilling på samme måte som Morgenlevering? Kanskje ikke med levering ennå, men med henting på gården. Bøndene kan legge ut datoer som er åpne for bestillinger, så den som vil kjøpe lokale blomster, ser hvem som selger.» Dette er for senere og skal ikke bygges nå.

**Slik gjør Morgenlevering det** ([morgenlevering.no/blomsterleverthjem](https://morgenlevering.no/blomsterleverthjem), lest 2026-12-22):
- Kunden velger område først, for eksempel «Stavanger & Sør-Rogaland», og deretter dag og tid for levering. Utvalget følger valget.
- Bestill dagen før, levert neste morgen, mandag til lørdag. Hjemlevering koster 29 kr.
- Hver bukett viser hvem som har laget den (for eksempel «Mimea»), og buketter kan kjøpes sammen med frokost og sjokolade.
- De lover 5 dagers holdbarhet. Holder blomstene ikke, får kunden ny bukett eller gavekort.

**Forslag for oss:**
- **Bonden** legger ut bukettdager: datoer med hentetid på gården, hvor mange buketter hun har, størrelser og priser, og en frist, for eksempel dagen før kl. 12.
- **Kunden** velger sted og dato, og ser hvilke bønder i nærheten som har buketter den dagen.
  - Det bygger på kartet og nærhetssøket under `/bonde`.
- **Kassen er den samme som for dropp.** Kunden betaler ved bestilling. Antall er lageret, så det kan ikke selges mer enn bonden har.
- **Henting:** kvitteringen har adressen og hentetiden. Bonden får en liste per dag, slik pakkelisten for dropp.
- **Spørsmål** går i innboksen, som for en bestilling.
- **Senere:** levering, med bud fra bonden eller en tjeneste.

**Det henger sammen med:**
- Dropp: forhåndssalg med frist og lager.
- Hendelser: datoer og tider på bondens side.
- Stempelkortet: «bukett nummer 10 gratis».
- Blomsterabonnementet: faste bukettdager.

**Spørsmål:**
- **Prisen:** fast pris per størrelse, eller «bondens valg» til en pris?
- **Holdbarhet:** lover vi noe, eller er det opp til bonden?
- **Henting:** hva skjer når kunden ikke henter, og hvem tar tapet?
- **Hva plattformen tar:** samme andel som for dropp?
- **Lovverket:** gjelder angreretten for ferske blomster? Ikke sjekket.

## Bondens egen kalender

**Marte:** «Hvor vanskelig er det å integrere med kalenderen til bonden, så hun får opp bestillinger, eventer og så videre?»

**Det som finnes:** `/bonde/<handle>/kalender.ics` er en offentlig kalender med hendelsene, når et dropp åpner og fristene. Den kan abonneres på (`modules/bk/innebygd/kalender.ts`). Den er for kunder og har ingenting privat.

**Tre nivåer:**

| | Hva | Hvor stort | Ulempe |
|---|---|---|---|
| 1. Privat kalenderlenke | En hemmelig `webcal:`-lenke per bonde. Den viser hendelser med påmeldte av plasser, dropp med frist, «pakk og send innen», hentedager og antall bestillinger. Bonden legger den inn i Google, Apple eller Outlook én gang. | Lite. Den bygger på `kalender.ts`, med en ny nøkkel som kan byttes i admin. | Bare lesing. Google oppgir ikke hvor ofte den henter, og andre har målt fra noen timer til et døgn. Apple kan hente oftere. |
| 2. Skrive i kalenderen hennes | Innlogging med Google eller Microsoft. Vi lager en egen kalender «Blomsterkollektivet» og legger inn og endrer avtaler med en gang det skjer noe. | Middels til stort: innlogging, tokener, endringer og slettinger, én integrasjon per leverandør. Google krever godkjenning av appen for mange av kalender-tilgangene ([Google](https://developers.google.com/workspace/calendar/api/auth)). | Mer å vedlikeholde. Apple har ikke noe slikt API, bare CalDAV med eget passord. |
| 3. Lese kalenderen hennes | For eksempel å foreslå bukettdager når hun er ledig. | Stort, og krever tilgang til hele kalenderen hennes. | Mye tilgang for lite nytte. |

**Forslag:**
- **Start med nivå 1.** Det dekker «få opp bestillinger og eventer» for alle kalendere og er lite arbeid.
- **Ingen kundenavn i lenken,** bare antall. Lekker lenken, ser ingen hvem kundene er.
- **Nivå 2 tas først hvis bøndene savner at det kommer med en gang.**
- Den smaleste tilgangen hos Google er `calendar.app.created`: bare kalendere appen selv har laget. Om den krever godkjenning hos Google, er ikke sjekket.

**Status 2026-12-22:** Marte vil ha dette som en feature, og ser på det en annen gang. Nivå 1 (privat kalenderlenke) er det første som bygges.

## Sesongplanlegging med KI

**Marte:** «Jeg vil bygge planlegging av sesongen hvis vi får en MCP-server. Da kan en sitte og skrive og snakke og planlegge.» Det er en del av salget av snittblomster: bonden må ha oversikt over hva hun skal så, og butikkene må kunne se hva som dyrkes. Ikke noe å bygge nå.

**Det som finnes:**
- MCP-serveren for bonden er bygget, med innlogging (`apps/mcp`, [api-og-mcp.md](api-og-mcp.md)). Den har verktøy for siden, hendelsene, droppene og forespørslene.
- Plantebiblioteket har sortene.
- «Mine blomster», årshjulet og ukelisten er beskrevet i [stilker.md](stilker.md), men ikke bygget.

**Slik kan det virke:**
1. **Bonden snakker eller skriver med sin egen KI,** for eksempel: «I år vil jeg ha 200 zinnia til bryllup i juli, og scabiosa til butikkene fra august.»
2. **KI-en foreslår en plan:**
   - sorter fra plantebiblioteket;
   - når hun skal så, prikle, plante ut og høste, regnet bakover fra når hun vil høste;
   - antall planter for å få nok stilker;
   - hvor mange senger eller hvor mange meter som trengs.
3. **Bonden godtar planen,** og den lagres som sesongplanen hennes. Det som skal ut til kundene, venter på henne, som med alt annet KI-en gjør.
4. **Planen fyller «mine blomster» og årshjulet,** så butikkene ser hva som dyrkes og omtrent når. Den kan også gi frister i kalenderen hennes (se over): «så zinnia denne uken».
5. **Underveis i sesongen** kan hun si «scabiosaen er to uker sen», og årshjulet og ukelisten flyttes.

**Det trengs:**
- **Data i plantebiblioteket:** dager til blomstring, når og hvordan sorten sås, stilker per plante og hvor tett den plantes. Mye av dette mangler i dag.
- **Klima og sted:** frostdatoer og vekstsone for postnummeret hennes. Hvor slike data kan hentes for Norge, Sverige og Danmark, er ikke sjekket.
- **Nye MCP-verktøy:** `les_sesongplan`, `foreslå_plan`, `lagre_plan` og `flytt_hosting`.
- **En vanlig skjerm i admin** for de som ikke bruker KI. Planen må kunne leses og rettes uten den.

**Spørsmål:**
- **Nivå:** er dette Premium, som MCP er i dag, eller skal planleggingen i admin være for alle?
- **Hva butikkene ser:** hele planen, eller bare årshjulet med «omtrent» og en uke å gå på?
- **Bindende:** lover planen noe til butikkene, eller er den bare et anslag til ukelisten er satt?

## Prisliste for godkjente forhandlere

**Marte:** «Prislister på stilker er noe vi har snakket om. En må kunne ha en prisliste for de som er godkjent som forhandlere.» Bare notert.

**Det som er skrevet før** står i [stilker.md](stilker.md), «Pris på en stilk» og «Hvem ser hva»:
- pris per sort, sortering (1., 2. og 3.) og enhet (stilk eller bunt);
- to prislister: privatpris med mva, og butikkpris uten mva;
- butikkprisen ses bare av butikker som bonden har sluppet inn, eller som har fått en lenke fra henne.

**Det som er nytt siden da:** i [oppdrag.md](oppdrag.md) har Marte bestemt at bedrifter får stempelet «Verifisert» når de er godkjent for å handle.

**Forslag til hvordan de to henger sammen:**
- **Verifisert av Blomsterkollektivet:** bedriften finnes og er godkjent til å handle som bedrift. Marte godkjenner, og det gjelder hos alle bøndene.
- **Forhandler hos bonden:** bonden slipper inn de verifiserte bedriftene hun vil. Bare de ser forhandlerprisen hennes. Det er hun som fakturerer og tar risikoen.
- **Én prisliste eller flere:** kanskje rabattrinn etter mengde, eller egne priser for faste kunder senere.

**Bestemt av Marte 2026-12-22:** til å begynne med ser verifiserte bedrifter de åpne forhandlerprislistene, som en nettbutikk for dem. Hver bonde trenger ikke slippe dem inn.

**Forslag til hva det betyr (ikke bestemt):**
- **Bonden velger om hun har en forhandlerprisliste.** Legger hun den ut, ser alle verifiserte bedrifter den.
- **En bestilling fra listen er en forespørsel til bonden.** Hun bekrefter den og sender faktura selv. Hun kan si nei til en bestilling, og stenge ute en bedrift hun ikke vil handle med.
- **Egne priser til faste kunder** løses med tilbud til én forhandler, se under.

**Bestemt av Marte 2026-12-22, del 2:**
- **Forhandlere** er blomsterbutikker, andre bedrifter, eventselskaper og lignende. Alle må være verifiserte.
- **Prisene:** én generell forhandlerliste som alle verifiserte ser. I tillegg kan bonden lage et tilbud til én bestemt forhandler, med egne priser, for eksempel til en hun har et godt forhold til.

**Bestemt av Marte 2026-12-22, del 3: tilbudet er en prisavtale med ett selskap.**
- **Tilbudet hører til et selskap** som handler hos bonden. Så lenge tilbudet er aktivt, følger prisene i det selskapet når det bestiller fra bondens liste.
- **Bonden setter egne priser på enkeltblomster** i tilbudet. Blomster uten egen pris får den generelle prisen.
- **Prislisten er én tabell.** Radene er det bonden dyrker. Første kolonne er den generelle prisen. Bonden legger til en kolonne per selskap hun har et tilbud med.

```
Sort                    Generell   Blomsterbutikken AS   Eventbyrået
Scabiosa 'Scoop'        12 kr      10 kr                 (12 kr)
Kosmos 'Purity'         8 kr       (8 kr)                7 kr
```

Tall i parentes betyr at selskapet ikke har egen pris og får den generelle.

**Forslag (ikke bestemt):**
- **En kolonne er aktiv eller ikke.** Bonden kan sette en sluttdato, eller slå den av. Da får selskapet den generelle prisen igjen, uten at kolonnen slettes.
- **Selskapet ser bare sin egen kolonne,** og bare hos den bonden. Det ser ikke at andre selskaper har egne priser.
- **Når bonden lager eller endrer en kolonne,** får selskapet beskjed i innboksen, i samtalen med bonden.
- **Endrer bonden den generelle prisen,** endres alle tomme felt i kolonnene samtidig. Egne priser blir stående.
- **Prisen på en bestilling låses** når bestillingen sendes. Endringer i tilbudet etterpå gjelder bare nye bestillinger.

## Bondens e-poster: skriv til følgerne, se hvordan e-postene ser ut, og egne farger

**Marte, 2026-12-28:** «Jeg ønsker at en skal kunne sende epost til sine følgere fra adminsiden og jeg ønsker at de skal kunne se hvordan kommunikasjonen ser ut, altså en view eller example. Også promotere at en skal kunne velge egne farger.» Lagt her enn så lenge. Trenger kanskje ikke bygges nå.

Det er tre ting:

- **Skrive til følgerne.** Bonden skriver en e-post i admin og sender den til dem som følger henne.
- **Se e-postene.** Bonden ser hvordan e-postene kundene får fra henne, ser ut, før noen kunde gjør det.
- **Egne farger.** Vise fram at hun kan velge farger, og at de også brukes i e-postene.

**Det som finnes i dag:**

- **Bonden kan ikke se e-postene.** Bondens admin har ingen side for dem. Hun ser dem først når de er sendt, og bare de som går til henne selv.
- **Bonden kan ikke skrive egne e-poster.** Følgerne får bare de faste e-postene: droppet er åpent, fristen nærmer seg, ny hendelse og rabattkoden i sluttsalget.
- **Fargene følger allerede med.** E-postene til kundene bruker fargene, skriften og logoen fra «Siden din» (`apps/backend/src/lib/epost/tema.ts`). Det står ingen steder i admin.
- **Egne farger krever Pro.** Uten Pro får hun det nærmeste av de ferdige forslagene.
- **Bare administrator kan sende en prøve,** til seg selv, av seks av følger-e-postene («Utsendinger» i Medusa-admin).

**Det som allerede er planlagt, men ikke bygget ([epost.md](epost.md) del 4, punkt 12 og 14):**

- **Siden «E-poster» i bondens admin (`/admin/eposter`):** e-postene kundene får fra henne, vist i hennes farger, med avsender og svaradresse, og «Send en prøve til meg».
- **Egne e-poster til følgerne:** emne, tittel, tekst, ett bilde og én knapp, med forhåndsvisning. På Pro, høyst to i måneden, med samme avmelding som de andre e-postene.
- **Én linje under Utseende på «Siden din»:** «E-postene til kundene dine bruker de samme fargene.»

**Forslag (ikke bestemt):**

- **Eksemplene vises med hennes egne ting.** Navnet, logoen, fargene og et av droppene hennes, ikke et oppdiktet eksempel. Har hun ikke dropp ennå, brukes et eksempel som er merket som eksempel.
- **Fargene vises fram der de velges.** Ved siden av fargevalget på «Siden din» står en liten e-post som endrer seg mens hun velger.
- **Uten Pro ser hun begge.** E-posten slik den er nå, og slik den ville sett ut med egne farger, med Pro-merket. Slik vises det fram uten at noe låses opp.
- **Den egne e-posten bruker samme oppsett som resten** (`apps/backend/src/lib/epost/oppsett.ts`), så den ser ut som de andre og virker i mørk modus.
- **Forhåndsvisningen er den samme koden som sender.** Da kan ikke det hun ser og det kunden får, bli forskjellig.

**Spørsmål:**

- **Hvilket nivå?** Se «Nivået» under.
- **Hvor ofte?** Se «Hvor ofte og hvem som leser» under.
- **Hvem får den?** Alle følgerne, eller bare dem som har «Nye dropp» på? Skal de som har valgt samlet e-post én gang i uka, få den med en gang?
- **Skal noen lese den før den sendes?** Se «Hvor ofte og hvem som leser» under.
- **Hva skjer med svarene?** Går de til bonden, som for de andre e-postene fra henne?
- **Språk:** følgere i Sverige og Danmark får de faste e-postene på sitt språk. En e-post bonden skriver selv, finnes bare på språket hun skrev den på.

**Nivået. Marte, 2026-12-28:** «Tenker kanskje at egen styling kanskje skal være premium? Og at en skal kunne sende eposter til følgerne via blomsterkollektivet med eget design utenom det som går automatisk?» Ikke bestemt.

**Slik er det i dag (`apps/backend/src/lib/niva.ts`):**

- **Egne farger på siden er Pro,** og er bygget. E-postene til kundene følger fargene på siden.
- **Egne e-poster til følgerne står som Pro,** men er ikke bygget.
- **Premium er API og MCP.**

**Forslag (ikke bestemt):**

- **Egne e-poster til følgerne blir Premium.** Det er det eneste her som koster oss noe per e-post, og en bonde som sender for mye, skader avsenderadressen til alle. Premium får også noe annet enn API og MCP, som få bønder vil ha.
- **Egne farger blir på Pro, og e-postene følger siden på alle nivåer.** Flyttes fargene til Premium, mister Pro det folk ser først. Styres e-postene for seg, kan siden og e-posten til samme bonde se forskjellige ut.
- **«Eget design» i den egne e-posten er hennes farger, logo, bilde og tekst i vårt oppsett,** ikke fri HTML. Fri HTML ser ofte feil ut i Gmail og Outlook, og avsenderen og avmeldingen må alltid være våre.

**Spørsmål:** mente du med «egen styling» fargene på siden, som er Pro i dag, eller utseendet på e-postene?

**Hvor ofte og hvem som leser. Marte, 2026-12-28:**

- **Et eget valg for følgeren, «Oppdateringer fra bonden».** «At bonden selv har noe å skrive som ikke nødvendigvis er kvittering, eller automatisk sending om dropp er åpnet. Om noen som følger synes det er pain, så er det jo bare å unsubscribe.»
- **Ingen leser e-posten før den sendes.** «Usikker? Bonden må jo selv lese det som står. Kan ha en preview.»

**Slik passer det med det som finnes:**

- **Følgeren har allerede tre valg per bonde:** dropp, frist og hendelser (`BONDEVALG` i `apps/backend/src/modules/folging/models/felles.ts`). «Oppdateringer» blir det fjerde, og kan slås av for seg.
- **Høyst én e-post om dagen per bonde gjelder allerede** for alt følgerne får, og ingenting sendes mellom 21 og 08. Følgere som har valgt én e-post i uka, får alt samlet mandag.
- **Avmelding med ett trykk** finnes, og setter valget av uten at hun slutter å følge.
- **Ingen følger noen i butikken som er ute, sjekket 2026-12-28** (0 følginger, 0 abonnenter). Kommer valget med før følging tas i bruk, har alle sagt ja til den samme teksten, og ingen må spørres på nytt.

**Forslag (ikke bestemt):**

- **Grensen på to i måneden tas bort.** Én om dagen per bonde er grensen, og den er bygget.
- **Bonden ser e-posten, sender en prøve til seg selv, og bekrefter med antallet** («Sendes til 214 følgere»), slik «Send koden» virker i sluttsalget i dag.
- **Marte ser det som er sendt, etterpå,** under «Utsendinger» i Medusa-admin, og kan stenge egne e-poster for en bonde som misbruker dem. Klager på søppelpost rammer avsenderadressen alle bøndene deler.
- **Følgeren kan melde en e-post,** med en lenke nederst, så vi får vite det før hun merker den som søppel.

**Bestemt av Marte 2026-12-28:** «Så mye som mulig skal stå på når en velger å følge en bonde.» «Oppdateringer» står derfor på fra start, som de tre andre valgene gjør i dag. Teksten ved «Følg» må si at hun også får det bonden skriver selv. Jeg er ikke jurist, og teksten bør leses av en før den tas i bruk.

**Der valget må inn for følgeren** (sett i nettleser 2026-12-28, bilder i `docs/bilder/avmelding-*.png`):

- **«Følger og varsler»** (`/varsler/<lenke>` og Min side): et fjerde kort ved siden av «Nye dropp», «Siste dager før fristen» og «Kurs og dager i hagen».
- **Avmeldingen** (`/varsler/av/<nøkkel>`), under «Vil du heller …»: for eksempel «Bare dropp og kurs, ikke det bonden skriver selv».
- **Avmeldingslenken i den egne e-posten** bør slå av bare «Oppdateringer», ikke alt fra bonden. Ellers mister bonden en følger av droppene fordi én e-post ble for mye.

**Ukesamlingen og bondens egne e-poster** (Marte 2026-12-28: «Hva med når bonden sender ut egne eposter? Er det vi som har en regel?»):

- **Regelen er vår, og den ligger på mottakeren** (`abonnent.takt` i `apps/backend/src/workflows/folging/send.ts`). Har følgeren valgt «Samlet én gang i uka», venter alt hun følger, til mandag kl. 08 norsk tid. Bonden kan ikke overstyre det.
- **Sendes den egne e-posten gjennom samme sending,** venter den også til mandag, og blir én del av ukens e-post.
- **Den kan være utdatert når den kommer.** «Åpen hage på lørdag», skrevet onsdag, kommer mandag etter. For dropp, frister og kurs vet vi datoen og hopper over det som er passert. I en tekst bonden skriver selv, vet vi den ikke.
- **Den mister utseendet sitt.** Har uka noe fra flere bønder, har e-posten vårt utseende og emnet «Uka hos Blomsterkollektivet», ikke bondens farger og bilde.

**Godkjent av Marte 2026-12-28 («gode forslag #1 og #2»), ikke bygget:**

- **Bonden ser tallet før hun sender:** «Sendes til 214 følgere. 31 av dem får den mandag, samlet med resten.»
- **Et valgfritt felt «Gjelder til».** Er datoen passert når e-posten skal sendes, hoppes den over, som for kurs i dag.

**Egen adresse og svar. Marte, 2026-12-28:** «Nyhetsbrevet: det er to lag her. Den ene er fra oss og den andre er fra bøndene.» Hun spør om bonden kan sende fra `fjola@blomsterkollektivet.no` og videresende til sin egen e-post, om svar bør komme inn som melding på plattformen, og om bønder med Pro eller Premium kan få `[navn]@blomsterkollektivet.no`. Ikke bestemt.

**Slik er det i dag:**

- **Avsender er bondens navn, adressen er vår.** E-postene om en bonde går fra «Blomster i Byen via Blomsterkollektivet» på `hei@blomsterkollektivet.no` (`apps/backend/src/lib/epost/tema.ts`).
- **Svar går rett til bonden.** Svaradressen er e-posten på bondens profil (`bonde.epost`). «Videresend til» finnes altså allerede, uten noen regel i Cloudflare. Mangler e-posten, går e-posten fra en adresse som ikke tar imot svar.
- **Meldinger på plattformen finnes.** Kunden skriver fra kontaktskjemaet, og bonden svarer i innboksen i admin. Varslene om nye meldinger har knappen «Svar her», fordi svar på e-posten ikke kommer fram (`apps/backend/src/lib/epost/samtale.ts`).
- **Cloudflare videresender bare.** En adresse på domenet kan sendes videre til en adresse eieren har bekreftet, høyst 200 regler. Cloudflare sender ikke e-post.

**Tre måter å løse svarene på:**

- **1. Som i dag:** svar går til e-posten på profilen. Ingenting å bygge. Vi ser ikke svarene.
- **2. Egen adresse per bonde:** systemet sender fra `fjola@`, og en regel i Cloudflare sender svar videre til hennes egen e-post. Hun må bekrefte adressen én gang. Hun kan ikke skrive nye e-poster fra `fjola@` i sitt eget e-postprogram, og når hun svarer, står hennes egen adresse som avsender.
- **3. Svar inn på plattformen:** e-postsvar blir en melding i innboksen. Krever mottak av e-post (Resend har det), en egen svaradresse per samtale, og håndtering av sitert tekst, vedlegg, søppelpost og fraværsmeldinger.

**Forslag (ikke bestemt):** behold 1 nå, og legg knappen «Skriv til Fjola» i e-postene bonden skriver selv, så spørsmål kan starte i innboksen. Egen adresse (2) kan være en del av Pro eller Premium senere. Da må det bestemmes at adressen er vår, er unik, aldri brukes om igjen, og at navn som `hei`, `post`, `faktura` og `admin` er holdt av. Vent med 3 til det er så mange svar at noen savner dem.

**Spørsmål:**

- **Ser `fjola@blomsterkollektivet.no` ut som en ansatt hos oss?** Adressen sier at hun er Blomsterkollektivet. Navnet «Fjola via Blomsterkollektivet» sier at hun selger gjennom oss.
- **Hva skjer med adressen når en bonde slutter?**

**Marte, 2026-12-28:** «Enig, tror vi beholder adressen som vår.» Bestemt: avsenderadressen er vår, ingen `[navn]@` nå. Hun spør om bare Pro og Premium skal kunne ta imot svar, og gratis sende fra en adresse som ikke tar imot svar, eller om alle bare skal henvises til nettsiden. Ikke bestemt.

**Forslag (ikke bestemt): samme regel for alle, ikke per nivå.**

- **E-postene om en bonde får knappen «Skriv til Fjola»,** som åpner en samtale i innboksen. Samtaler kan allerede høre til en ordre, en påmelding eller en vanlig henvendelse (`apps/backend/src/modules/samtale/models/felles.ts`).
- **Svaradressen til bonden tas bort.** Da vises ikke den private e-posten hennes til kunden, og alt om en ordre står ett sted.
- **Svar på e-posten skal ikke forsvinne.** Så lenge det er få, kan de gå til `hei@`, som i dag når `EPOST_INGEN_SVAR` ikke er satt. Blir det mange, er det da svar inn på plattformen (måte 3) er verdt å bygge.
- **Hvorfor ikke per nivå:** kunden vet ikke hvilket nivå bonden har. Svarer hun på kvitteringen fra en gratisbonde og ingen leser det, er det butikken som ser dårlig ut. Å kunne nås er ikke noe å ta betalt for.

**Spørsmål:** vil bøndene ha svarene i sin egen e-post? Spør Fjola.

**Bestemt av Marte 2026-12-28:** «Da holder vi e-post som enveis», og henviser til nettsiden der kunden kan ta kontakt med bonden. Likt for alle nivåer. Bygget samme dag, se [epost.md](epost.md), «Avsendernavn og svaradresse». Egen adresse per bonde og svar inn på plattformen er ikke bygget.

## Kundens profil: se kjøpene, lagre blomster, logge inn med Google

**Marte, 2026-12-28:** «Når noen handler, så skulle vi gjerne hatt en profil til kunden sånn at de kan se sine ordre, og at de skal kunne "lagre" blomster, følge ting osv. med en egen profil. Bør nok ha login med Google osv.» Og: «Om en kjøper noe på en e-post, så kan kanskje kjøpene dukke opp om en lager en profil med den e-posten?» Skrives ned enn så lenge.

**Det som finnes i dag** (sett i den lokale butikken 2026-12-28, bilder i `design/blaatrykk/folg-i-dag/konto-*.png`):

- **Min side (`/konto`)** med Om deg, Bestillinger, Meldinger og Følger og varsler.
- **Bestillinger** viser det hun har bestilt mens hun var logget inn.
- **Følger og varsler** viser bøndene, plantene og nyhetsbrevet hun følger. Først må adressen være bevist, med Google eller med lenken i e-posten «Koble varslene til kontoen din». Det hun fulgte før hun laget kontoen, følger da med.
- **Google-innlogging er bygget, men ikke slått på.** Nøklene fra Google mangler, både lokalt og på tjeneren (`GOOGLE_CLIENT_ID` og `GOOGLE_CLIENT_SECRET` i `apps/backend/medusa-config.ts`).
- **Hun kan handle uten konto.** Da ser hun bestillingen med lenken i kvitteringen.

**Det som mangler:**

- **Kjøp uten konto dukker ikke opp** når hun lager konto med samme adresse. Bestillingene henger på kunden som handlet (`customer_id` i `apps/backend/src/lib/ordre.ts`), og Medusas overføring av ordre er stengt med vilje (`stengtOrdreoverforing` i `apps/backend/src/lib/kasse.ts`).
- **Å «lagre» en blomst uten e-post finnes ikke.** Å følge en plante gir e-post når et dropp åpner.
- **Ingen spør om hun vil lage konto etter et kjøp.** Det spørres bare når hun lagrer et planlagt brett uten å være logget inn (`apps/storefront/src/modules/bk/dropp/kontovindu.tsx`).
- **Andre innlogginger enn e-post og Google** er ikke bygget, for eksempel Vipps eller Apple.

**Forslag (ikke bestemt):**

- **Kjøpene følger med når adressen er bevist,** med Google eller med lenken i e-posten. Det er samme bevis som varslene bruker i dag. Uten bevis følger de ikke med, for en bestilling viser navn, adresse og telefon, og en konto kan lages med hvilken som helst adresse.
- **Etter et kjøp:** «Lag konto, så ser du bestillingen på Min side», med adressen fylt inn.
- **«Lagre» som et hjerte på sorten,** med en liste under Min side, uten e-post.
- **Slå på Google.** Du lager en OAuth-klient i Google Cloud, og nøklene legges i `.env` på tjeneren.
- **Vipps-innlogging** passer norske kunder, og kan tas sammen med Vipps i kassen. Hva det koster, er ikke sjekket.

**Spørsmål:**

- **Skal hun fortsatt kunne handle uten konto?**
- **Skal «lagre» og «følg» være samme knapp,** med e-post som et valg?

## Filtre som egne sider (for eksempel /blomst/stauder)

**Fra Marte 2026-12-28:** «Skal filter også fungere som en slags landingsside? Evt noen av dem? Som feks /stauder ?»

**Forslag (ikke bestemt): noen få, ikke alle.**
- **Egne sider med egen adresse, overskrift og et par setninger tekst** for det folk faktisk søker etter: livssyklus (stauder, ettårige, toårige) og bruk (de seks i `BRUK`, for eksempel snittblomster og tørkeblomster). Disse kan bli treff i Google og lenkes til fra forsiden, e-post og Instagram.
- **Slektssiden** (`/blomst/scabiosa`) er allerede en slik side.
- **Alt annet er vanlige filtre** i adressen (`?farge=rosa&kulde=hardfor`): kan deles, men blir ikke egne treff. Slik gjør bondekartet det i dag (`noindex, follow` og canonical til `/bonde`).
- **En side vises først når den har noe å vise.** Biblioteket har 13 sorter, alle ettårig skabiosa, så «Stauder» ville vært tom i dag.

**Må avklares før det bygges:**
- **Adressen:** `/blomst/stauder` (under biblioteket, samme side med filteret satt og egen tekst) eller `/stauder` (kortere, men kolliderer med slekter hvis de ligger på samme nivå).
- **Fire språk:** adressen og teksten må finnes på nb, sv, da og en («stauder», «perenner», «stauder», «perennials»).
- **Hvem skriver teksten:** to–tre setninger per side, ellers blir siden bare en filtrert liste som Google regner som en kopi.

## Sending: flere dropp i samme pakke

**Videre i [sending.md](sending.md):** Marte svarte på spørsmålene samme dag, og Stripe er lest og prøvd. Det som står under, er den første vurderingen. Forslaget er endret: kunden kan få én kurv og ett trykk, med én betaling per bonde.

**Marte 2026-12-28:** hun og Fjola har Scoop-droppet sammen, men skal selge egenproduserte planter hver for seg. Kan de ha hvert sitt dropp som kobles til samme frakt, så kunden kan handle fra alle og få én pakke? Kanskje slik at flere dropp er koblet til én sending.

**Slik er det i dag** (lest i koden 2026-12-28, ikke kjørt):

- Et dropp har én selger, én sendetid og én fraktpris. Alt står på droppet (`apps/backend/src/modules/dropp/models/dropp.ts`, feltene `sendes` og `frakt`).
- Betalingen går rett til selgerens konto hos Stripe. En betaling har én selger ([betalingslosning.md](betalingslosning.md), «Flere bønder i én betaling»).
- «Tillegg» finnes: en ny bestilling i samme dropp, til samme adresse, går i samme pakke uten ny frakt. Den er en egen ordre med egen betaling og en fraktmåte til 0 kr (`apps/backend/src/lib/tillegg.ts`, `apps/backend/src/workflows/kasse/sikre-fraktmate.ts`).
- Medbonde finnes: flere bønder i ett dropp. Hovedbonden er selger og får pengene, og rapporten viser hvem som skal ha hva (`apps/backend/src/workflows/dropp/fordeling.ts`).

**Ideen:** del droppet i to. Droppet sier hvem som selger, og hva. Sendingen sier når det sendes, hvor det pakkes, og hva frakten koster. Flere dropp kan høre til samme sending. Frakten betales én gang per adresse i sendingen.

**Tre veier:**

| | A. Egne sorter i Scoop-droppet | B. Sending med én frakt | C. Felles kurv med én betaling |
|---|---|---|---|
| Kunden | Ett brett, én betaling, én frakt | Ett brett og én betaling per dropp, én frakt | Én kurv, én betaling, én frakt |
| Selger | Fjola, også for Martes planter | Hver bonde for sine egne | Blomsterkollektivet |
| Pengene | Til Fjola. Marte og Fjola gjør opp etter rapporten | Rett til hver bonde. Frakten går til den kunden betalte først | Til oss, og vi overfører til hver bonde |
| Egen droppside og egne e-poster til følgerne | Nei | Ja | Ja |
| Bygging | Ingen. En medbonde kan ha alle pluggene av en sort | Middels. Bygger på tillegg | Stor. Vi blir selger, med mva og ansvar deretter |

**Det B fører med seg:**

- **Alt må pakkes på ett sted.** Den som pakker, må ha pluggene fra alle droppene den dagen, og må se bestillingene i de andre bøndenes dropp. Det er kundeopplysninger på tvers av selgere, og må stå i personvernteksten.
- **Fraktpengene havner hos én selger.** Den som pakker og betaler Bring, er kanskje en annen. Rapporten må vise frakten, og bøndene gjør opp seg imellom, som for medbønder.
- **Avbestilling.** Avbestiller kunden den bestillingen som har frakten, og beholder en annen, trenger vi en regel. Forslag: frakten betales tilbake først når den siste bestillingen i sendingen er avbestilt.
- **Samme sendedag.** Droppene i en sending må ha frist før pakkingen starter. «Pakket» og «Sendt» med sporingsnummer må gjelde hele pakken, og kunden skal få én e-post om at pakken er sendt.
- **Mengderabatten.** Den regnes per dropp i dag. Skal den telle på tvers av selgere, gir én bonde rabatt for en annens salg.
- **Flere betalinger.** En kunde som handler fra tre dropp, betaler tre ganger, med kort. Om kortet kan huskes fra én betaling til den neste, er ikke sjekket.

**Forslag:** B, tegnet før det bygges, fordi det rører frakt, refusjon og kassen. A virker i dag og kan brukes for den første sendingen hvis B ikke er ferdig. C bør vi ikke gjøre.

**Spørsmål til Marte:**

1. Pakkes alt på ett sted, for eksempel hos Fjola?
2. Er det greit at kunden betaler én gang per bonde?
3. Hvem skal ha fraktpengene, og hvem betaler fraktselskapet?
4. Skal mengderabatten telle per dropp, som i dag?
