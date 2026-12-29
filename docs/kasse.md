# Kassen

Bygget 2026-12-21 mens Marte sov, uten spørsmål underveis. Valgene er tatt av meg, og der det gjelder penger, er det valgt det forsiktigste. Skissene er [`design/blaatrykk/kasse.html`](../design/blaatrykk/kasse.html) (variantene `?steg=levering` og `?uten-betaling`) og [`kvittering.html`](../design/blaatrykk/kvittering.html).

## Kort

- **Et brett blir en bestilling hos én bonde.** Ett dropp, én selger, én frakt. Ingen handlekurv på tvers av dropp.
- **To trinn på én side:** først opplysningene (hvem pluggene skal til, adressen og e-posten, og frakten, som er fast og bestemt av bonden, legges på), så kortet med punktene kunden sier ja til og knappen «Bestill og betal». I sluttsalget har brettet i kassen et felt for rabattkoden (se «Rabattkoden» i [betaling-i-kassen.md](betaling-i-kassen.md)).
- **All summen er Medusas.** Kassen viser det Medusa har regnet: varene, rabatten, frakten, merverdiavgiften som er med, og totalen. Butikken regner ingenting.
- **Betalingen er kort med Stripe Connect,** bygget 2026-12-23. Kunden betaler rett til bondens konto hos Stripe. Hvordan det virker, står i [betaling-i-kassen.md](betaling-i-kassen.md). Medusas testbetaling finnes fortsatt for lokal prøving, og bare med `BETALING_MANUELL=1`.
- **Et dobbelt trykk gir én ordre.**
- **Kvittering på skjerm og e-post**, og beskjed til bonden på hennes språk.

## Adressene

| Side | Adresse | Merknad |
|---|---|---|
| Kassen | `/dropp/<dropp>/kasse` | Fra «Til bestilling» i brettet. `?endre` åpner adressen igjen. Uten brett sendes kunden til droppet. `noindex` |
| Kvitteringen | `/bestilling/<ordre>?nokkel=<nøkkel>` | Kontoen som bestilte, ser den uten nøkkel. Alle andre trenger nøkkelen fra e-posten eller fra adressen etter betalingen. Feil nøkkel gir 404. `noindex` |

Når droppet flytter til `/bonde/<bonde>/dropp/<dropp>` ([sidekart.md](sidekart.md)), følger kassen med som `/bonde/<bonde>/dropp/<dropp>/kasse`. Kvitteringen står under `/bestilling`, fordi den hører til kunden og ikke til droppet. Den bør også vises under «Min side» når den siden får bestillinger.

## Slik det går

```mermaid
sequenceDiagram
  participant K as Kunden
  participant B as Butikken (Next)
  participant M as Medusa
  K->>B: Til bestilling
  B->>M: GET /store/brett/:id/kasse
  K->>B: Navn, adresse, e-post (trinn 1)
  B->>M: POST /store/brett/:id/kasse
  Note over M: forbered-kasse: reglene i droppet,<br/>fraktmåten for droppet, adressen, frakten
  B->>M: GET kassen igjen: summen fra Medusa
  K->>B: Krysser av og trykker Bestill (trinn 3)
  B->>M: Betalingsmåtene i regionen
  B->>M: Betalingsøkt hos leverandøren
  B->>M: POST /store/brett/:id/fullfor { vilkar: true }
  Note over M: fullfor-brett: lås på droppets lager,<br/>Medusas fullføring med reglene i validate-kroken,<br/>lenken til droppet og selgeren på ordren
  M-->>K: Kvittering (e-post), og beskjed til bonden
  B->>K: /bestilling/<ordre>?nokkel=
```

## Reglene

Kontrolleres når adressen lagres, og på nytt inne i Medusas fullføring mens handlekurven er låst (`completeCartWorkflow.hooks.validate`, `src/workflows/hooks/kontroller-brett.ts`, `kontrollerKasse` i `src/lib/kasse.ts`):

| Regel | Melding til kunden |
|---|---|
| Droppet er åpent, og fristen er ikke ute | «Droppet er ikke åpent for bestilling» |
| Sortene er i hele enheter (tre og tre for Scoop) | «… selges 3 og 3» |
| Rabatten på handlekurven er trinnet antallet plugger gir | «Rabatten på brettet stemmer ikke med antall plugger» |
| Nok plugger igjen, med pluggene i pakkene regnet med | «Det er bare N igjen av …» |
| Bare varer fra droppet | «Brettet inneholder varer som ikke er med i droppet» |
| Frakten er droppets egen fraktmåte, til droppets pris, og bare én | «Frakten på brettet stemmer ikke med droppet …» |
| Ikke Medusas manuelle betaling uten `BETALING_MANUELL=1` (gjelder også i drift, der bare Stripe skal brukes) | «Betaling er ikke koblet på ennå, så bestillingen er ikke lagt inn.» |
| Kortbetalingen: beløpet og andelen hos Stripe stemmer med en ny utregning, og bonden kan ta imot betaling | Se [betaling-i-kassen.md](betaling-i-kassen.md) |
| Brettet er tomt | «Brettet er tomt.» |

Medusa reserverer pluggene på bondens lagersted når ordren lages, og sier nei hvis det ikke er nok. Meldingene finnes på norsk, svensk, dansk og engelsk (`src/lib/tekster`).

**Medusas egen rute stenges for brett.** `POST /store/carts/:id/complete` svarer 400 «Et brett kan bare bestilles gjennom kassen i droppet.» for en handlekurv som hører til et dropp (mellomvaren `stoppFullforingUtenomKassen`). Kassen holder låsen på droppets lager, og det gjør ikke Medusas rute. Reglene over gjelder uansett hvilken vei en handlekurv fullføres, også når en betalingsleverandør fullfører selv.

**Låsene.** Medusa 2.25 hopper over sine egne låser når en arbeidsflyt kjører inne i en annen. Derfor tar kassen dem selv, med `executeOnSubWorkflow: true`. Fullføringen låser først handlekurven (`<cart_id>`, samme nøkkel som Medusa), så `dropp-lager-<dropp_id>` (`lagerlas()` i `src/workflows/kasse/fullfor-brett.ts`, 30 sekunders ventetid, 120 sekunders levetid), alltid i den rekkefølgen. Lagring av adressen låser også handlekurven. Den som endrer lageret i et dropp som er lagt ut, skal ta lagerlåsen. Fraktmåten lages under låsen `fraktmate-<lagersted_id>`. «Pakket» og «sendt» låser bestillingen (`ordre-<order_id>`) og leser statusen inne i låsen, og invitasjonene til vurdering låser `vurdering-ordre-<order_id>`. Prøvd 2026-12-21 med `/tmp/kasse-samtidig.sh`: to «kasse», to «fullfør» og to «sendt» samtidig ga én ordre, én forsendelse og én «Pakken er sendt». To kasser samtidig i et dropp uten fraktmåte ga én fraktmåte, og to invitasjonsrunder samtidig ga én av hver.

## Penger og betaling

- **Prisene er Medusas, med merverdiavgift slik de er lagt inn.** Satsen er 25 % for alle ([medusa.md](medusa.md)). Kassen og kvitteringen viser «Herav merverdiavgift» fra Medusa.
- **Betalingsmåtene ligger i `apps/storefront/src/lib/bk/betaling/`.** Butikken spør regionen hvilke leverandører den har (`/store/payment-providers`), og bruker den første som kan brukes her. To finnes: `kort.ts`, kortbetalingen med Stripe (`pp_bk-stripe_kort`), og `manuell.ts`, Medusas `pp_system_default` for lokal prøving. Stripe legges på regionen av `apps/backend/src/migration-scripts/stripe-pa-regionen.ts` ([drift.md](drift.md)).
- **Testbetalingen er merket overalt:** «TEST» i kassen, «Legg inn testbestilling på …» på knappen, et eget punkt i det kunden sier ja til, «Testbestilling. Ingen penger er trukket.» på kvitteringen og i e-postene.
- **To lås på testbetalingen.** Butikken viser den bare med `BETALING_MANUELL=1` i sitt miljø. Backend nekter å fullføre med den uten `BETALING_MANUELL=1` i sitt. **Aldri i drift.** Stripes testmodus er noe annet: der er kassen merket «Testbetaling. Ingen penger trekkes.» ([betaling-i-kassen.md](betaling-i-kassen.md), «Drift»).
- **Uten betalingsmåte** står «Betaling er ikke koblet på ennå. Du kan ikke bestille før den er på plass. Brettet ditt blir liggende.», og knappen er sperret.
- **Ett trykk, én ordre.** Knappen sender bare én gang mens den venter. Kommer to forespørsler likevel (to faner, eller et nytt forsøk), låser kassen handlekurven, og den andre får den samme ordren tilbake. Er brettet alt kjøpt når kunden trykker, sendes hun til kvitteringen.
- **Med kort trekkes beløpet når kunden bestiller.** Pengene står hos Stripe til pakken er merket sendt ([betaling-i-kassen.md](betaling-i-kassen.md)). Med testbetalingen er ordren bare «autorisert», og ingenting trekkes.

## Frakten

Frakten står på droppet (`dropp.frakt`, kroner med merverdiavgift). Første gang noen går til kassen i et dropp, lager `sikre-fraktmate` det Medusa trenger:

1. Bondens lagersted kobles til Medusas manuelle fraktleverandør (`manual_manual`). Bonden sender selv.
2. Et leveringssett med en sone for Norge på lagerstedet.
3. En fraktmåte per dropp, «Frakt: <droppnavn>», med fast pris lik frakten, som peker på droppet (`data.dropp_id`).

Er frakten på droppet endret, rettes prisen neste gang. Valgt framfor en egen leverandør som regner prisen: det er Medusas vanlige byggeklosser, prisen står synlig i Medusa-admin, og ingen egen modul. Uten hentesteder viser kassen én frakt, «Med posten fra <bonde>». Henting står under.

## Hent selv

Bygget og lagt ut 2026-12-29, alternativ B i [frakt-i-medusa.md](frakt-i-medusa.md). Prøvd på tjeneren med prøvedroppet, se [drift.md](drift.md), «Prøvedroppet på tjeneren».

- **Hentestedene** er vår egen modell i droppmodulen (`hentested`): dropp, bonde, navn (bondens merke), adresse, postnummer, poststed, merknad og aktiv. Høyst ett per bonde per dropp. Hovedbonden og hver medbonde slår på «Kunder kan hente hos meg» på `/admin/dropp/<dropp>/henting`, med adressen fra profilen. Når noen har en bestilling som hentes der, kan stedet ikke slås av eller flyttes, bare merknaden endres (`src/workflows/dropp/hentested.ts`, under droppets lagerlås, i endringsloggen).
- **I Medusa** er henting én fraktmåte per dropp, «Hent selv: <dropp>», 0 kr, `data: { dropp_id, henting: true }`, i leveringssettet `henting-<lagersted>` av typen `pickup` på hovedbondens lagersted. Den lages av `sikre-fraktmate` som frakten. Valgt sted står i `shipping_method.data.hentested_id`.
- **Kassen** viser valget «Få det sendt» med prisen og «Hent selv, 0 kr» bare når droppet har aktive hentesteder. Ved henting velger kunden sted, adressefeltene skjules, og adressen på bestillingen blir kundens navn og telefon med stedets adresse. Teksten om å hente så fort som mulig, senest fem dager etter e-posten, og om egen risiko står ved valget og i «Dette sier du ja til». Uten hentesteder er kassen som før.
- **Kontrollen før kjøp** (`kontrollerFrakt`): hentemåten godtas bare til 0 kr, med et aktivt sted i dette droppet, og med stedets adresse på brettet. En vanlig sending må ha droppets frakt og kan ikke ha et hentested i `data`. Et tillegg har bestillingens hentested, eller ingen når den sendes. Alt i `data` kan klienten skrive gjennom Medusas ruter, så ingenting derfra godtas alene.
- **Tillegg** til en bestilling som hentes, får samme sted uten nytt valg (`src/workflows/kasse/tillegg.ts`).
- **Statusene** er de samme i Medusa. «Klar til henting» er «sendt» uten sporingsnummer, og kunden får «Pluggene dine kan hentes». Utbetalingen og vurderingene følger den som de følger «sendt». «Hentet» er Medusas delivered og kan ikke angres. Hovedbonden pakker alt. Klar og hentet kan merkes av hovedbonden og av bonden på hentestedet, hun først når det er pakket. «Send alle pakkede» tar ikke med det som hentes.
- **Bonden på hentestedet** ser på `/admin/dropp/<dropp>/henting` nummer, navn, telefon og det som er i pakken for det som hentes hos henne, også i en annen bondes dropp. Ikke e-post og ikke beløp. Tilgangen går gjennom stedet, med hennes egen id fra innloggingen. Lesingen logges.
- **Kvitteringen, e-postene, bondens liste og CSV** sier «Hentes hos <sted>» i stedet for «Sendes til». CSV-filene har kolonnen `hentes_hos`.
- **Vilkårene** (`VILKARSVERSJON` 2026-12-29) har avsnittet «Hent selv», personvernet sier at bonden på hentestedet får navn og telefon, og vilkårene for bønder sier hva et hentested forplikter. Setningen om kundens risiko må leses av en jurist.
- **Medbonde som tas ut:** hun kan ikke tas ut av droppet mens bestillinger som ikke er hentet eller avbestilt, skal hentes hos henne. Når hun tas ut, slås stedet av, og hun mister hentelisten. Bare godkjente bønder som fortsatt er med i droppet, har et sted kunden kan velge.
- **Blir stedet borte mens kunden står i kassen,** tømmes valget, adressefeltene står tomme, og kunden får beskjed. Skjemaet fylles aldri med et hentesteds adresse.
- **Stripe** får kundens navn og land ved henting, ikke hentestedets adresse.
- **Vurderingen** går ut sju dager senere for det som hentes, med egen tekst. Samtalen sier «Pluggene kan hentes.» i stedet for «Pakken er sendt.».
- **Fritekst:** bondens adresse og merknad er én linje uten lenker. Navn og telefon på brettet sjekkes mot skjemaets grenser før betaling, også når de er skrevet gjennom Medusas egne ruter.
- **Telefonen** på hentelisten skjules 14 dager etter «Hentet». Når medbonden merker klar eller hentet, står det også i hovedbondens logg.

**Gjennomgått 2026-12-29** av to uavhengige agenter (kode og sikkerhet). Ingen fant en vei til 0 kr frakt til egen adresse eller tilgang for andre enn bøndene i droppet. De fant 14 andre ting, og alle er rettet. Det groveste: skjemaet ble fylt med bondens adresse når hentestedet ble slått av, så en pakke kunne bli sendt dit.

**Prøvd lokalt:** bryteren på bondens side, linjen på droppsiden, valget i kassen på 390 og 1440 px, to hele kjøp med Stripes testkort (ordre 3 og 4, 225 kr uten frakt), kvitteringen, «Klar til henting» satt av medbonden med e-posten i loggen, og avvisningene med curl (0 kr med egen adresse, sted fra et annet dropp, avslått sted, feil telefon, lenke i merknaden, medbonde som tas ut med en bestilling som venter). 49 enhetstester i `kasse.unit.spec.ts` og `hentested.unit.spec.ts`.

**Ikke prøvd:** en ekte telefon. Svensk, dansk og engelsk i nettleser. Ekte e-post. Utbetalingen etter «Klar til henting». Et tillegg til en henteordre hele veien. At «Hentet» kan prøves på nytt etter en feil halvveis (lest i koden). Teksten i vurderingsposten og linjen i samtalen (ingen ble sendt).

**Kjent hull:** et kjøp kan gå gjennom i øyeblikket mellom at hovedbonden tar ut en medbonde og at stedet hennes slås av. Da peker bestillingen på et sted som er av. Hovedbonden ser den fortsatt og kan merke den. Trinn 2 sier «når adressen er lagt inn» også når kunden henter.

## Ordren

- **Lenket til droppet** (`src/links/dropp-ordre.ts`). Bonden eier ordren gjennom droppet. Synlig i admin-API-et som `dropp` på ordren.
- **Metadata på ordren:** `dropp_id`, `dropp_handle`, `bonde_id`, `selger` (foretak, org.nr., adresse, e-post og telefon slik de sto i profilen da kunden bestilte), `kvittering_nokkel`, `sprak` (kundens språk), og `vilkar` med `vilkar_godtatt_at` (hvilke punkter hun sa ja til, og når).
- Lenken og metadataene lages av kassen rett etter fullføringen. Er en handlekurv fullført en annen vei, gjøres det når ordren er lagt inn (`order.placed`).

## E-postene

`src/lib/epost/ordre.ts`, sendt med `sendEpost` fra `src/lib/varsel.ts` når ordren er lagt inn (`src/subscribers/ordre-lagt-inn.ts`):

| Til | Språk | Innhold |
|---|---|---|
| Kunden | Språket hun bestilte på | Takk, når det sendes, nummer og dato, linjene og summen med merverdiavgift, adressen, selgeren (foretak, org.nr., adresse, e-post), hvem som er markedsplassen, hvor hun spør, lenke til kvitteringen og til punktene hun sa ja til |
| Bonden | `bonde.sprak` | Hvem som har bestilt hvor mye, linjene og summen, navn, adresse og telefon å sende til. Ikke kundens e-post ([api-og-mcp.md](api-og-mcp.md), «Personvern»). Går til kontoene som hører til bonden, ellers til e-posten på profilen |

Lokalt skrives bare mottakeren i loggen. Innholdet er sett ved å lage e-postene uten å sende dem (skjermbilder under).

## Vilkår

**Skrevet 2026-12-22** ([vilkar.md](vilkar.md)): kjøpsvilkårene på `/vilkar`, personvernerklæringen på `/personvern` og vilkårene for bønder på `/vilkar-for-bonder`. Over avkryssingen står hvem som selger, når det sendes, at prisene er med merverdiavgift og hva frakten er, om betalingen er en test, og et punkt om at kjøpsvilkårene gjelder, med gratis avbestilling fram til fristen og uten angrerett på levende planter, med lenker til `/vilkar` og `/personvern` (`Vilkar` i `apps/storefront/src/modules/bk/kasse/felles.tsx`). Avkryssingen er «Jeg har lest punktene over og godtar dem.» Punktene står også på kvitteringen, med tidspunktet hun sa ja, og e-posten lenker dit.

`VILKARSVERSJON` i `src/lib/kasse.ts` er `"2026-12-22"`, datoen kjøpsvilkårene gjelder fra, og lagres på ordren. Endres vilkårene eller punktene, byttes den sammen med datoen på sidene.

## Utseendet etter runde 19

Bygget og lagt ut 2026-12-29 etter skissene i `design/runde19/`, se [design.md](design.md), «Runde 19».

- **Trinn 1:** valget mellom sending og henting står først. Fornavn og etternavn står side om side, telefonen er merket «(valgfritt)», og meldingen til bonden ligger bak «Skriv en melding til bonden». Feltet «Land» er borte. Det ble aldri sendt, og under adressen står «Sendes bare i Norge.» Under «Gå videre» står én linje om hva bonden bruker opplysningene til, med lenke til personvernerklæringen.
- **Brettet** er én linje øverst på mobil, som åpnes med «Vis» (`brettlinje.tsx`). På stor skjerm står det i høyre kolonne som før.
- **Trinn 2:** testbåndet, kortfeltet, «Dette sier du ja til», avkrysningen og knappen. På mobil står linjene og summen øverst i boksen. Ingressen, fraktlinjen og setningene «Du betaler …» og «Kortet trekkes nå …» er ute. Under knappen står én linje om når kortet trekkes.
- **Det kunden sier ja til** er de samme punktene ord for ord, og kvitteringen er uendret. Derfor er `VILKARSVERSJON` ikke byttet.
- **Stripes felt** har etikettene over feltene. Med etikettene inni la Stripe de tre feltene på hver sin rad på mobil. Valgt fane har svart kant.

Målt på 390 × 844 lokalt: trinn 1 er 2,4 skjermer (før 3,7), betalingen 2,3 skjermer (før 3,9), og det er 876 px fra toppen av betalingstrinnet til knappen ved sending. På 1440 × 900 står knappen på 797 til 860 px ved sending og 1050 px ved henting.

**Gjennomgått** av en uavhengig agent, som fant at markedsplass og næringsdrivende var gjemt bak et trykk, at nye stiler traff kvitteringen, og at «sendes bare i Norge» var borte. Alt er rettet.

**Ikke prøvd:** ekte iPhone, Apple Pay-fanen i den nye kassen, andre språk i nettleser, lukket dropp, og å betale et tillegg.

## Adressesøk

Bygget og lagt ut 2026-12-29 etter ønske fra Marte. Sett på `blomsterkollektivet.no` på 390 px: «Løkkeveien 10 stav» ga Stavanger og Stavern, pil ned og Enter fylte adresse, 4008 og Stavanger, og nettleseren spurte ikke `geonorge.no`.

- **Feltet «Adresse»** foreslår norske adresser mens kunden skriver, etter tre tegn og en pause på 250 ms. Et valg fyller adresse, postnummer og poststed og flytter til telefonfeltet (`modules/bk/kasse/adressefelt.tsx`). Piltaster flytter, Enter velger det som er merket, Escape lukker. Ingenting er merket før kunden trykker pil, så Enter aldri bytter ut det hun skrev.
- **Kilden** er Kartverkets åpne adresse-API, `ws.geonorge.no/adresser/v1/sok`, uten nøkkel og uten avtale. Nederst i listen står «Adresser fra Kartverket.»
- **Butikkens tjener slår opp** (`GET /adressesok?q=`, `app/adressesok/route.ts`), så Kartverket ser tjeneren og teksten, ikke kunden. Det står i personvernerklæringen. Teksten vaskes, må være 3 til 80 tegn, og svaret er høyst seks adresser. Tjeneren lagrer ingenting. Ruten har ingen fartsgrense.
- **Forslagene er bare hjelp.** Svikter oppslaget, er tregt (over tre sekunder) eller tomt, er feltet et vanlig tekstfelt, uten feilmelding. Serveren kontrollerer adressen som før.

**Prøvd lokalt:** forslag, valg med tastatur og trykk på 390 og 1440 px, ingen vannrett rulling på 320 px, ukjent adresse, Kartverket utilgjengelig, og at nettleseren ikke spør `geonorge.no` selv. **Ikke prøvd:** ekte telefon, skjermleser, «Endre» etter lagret trinn 1, og andre språk i nettleser. Butikken har ingen testkjører, så de rene funksjonene i `lib/bk/adressesok.ts` har ingen tester.

## Selgeren

Kassen viser bonden som selger og Blomsterkollektivet som markedsplassen. Fra runde 19 (2026-12-29) står det som ett punkt øverst i «Dette sier du ja til»: «Du kjøper av <bonde>, org.nr. X. Selgeren er næringsdrivende, og Blomsterkollektivet er markedsplassen.» (angrerettloven § 9 a b). Et trykk på linjen viser foretaket, organisasjonsnummeret, stedet og e-posten. Selgerkortet står ikke lenger i kassen, bare på kvitteringen. **Gateadressen står bare i kvitteringen og e-posten** til den som har kjøpt, ikke i kassen, som alle med et brett kan se, og ikke på bondens side. Hva loven krever vist før kjøpet, er ikke kontrollert. Står det at gateadressen skal vises før kunden betaler, er det én linje i `Selger`.

## Det en ekte betalingsleverandør trenger

Listen ble skrevet 2026-12-21, før betalingen var valgt. Stripe Connect er bygget etter den, se [betaling-i-kassen.md](betaling-i-kassen.md).

1. **Leverandøren i Medusa**, konfigurert i `medusa-config.ts` og lagt til regionen Norge. For Stripe Connect: Medusas Stripe-leverandør utvidet med bondens konto og gebyret vårt ([betaling.md](betaling.md)). For Vipps eller Dintero: en egen leverandør.
2. **En fil i `apps/storefront/src/lib/bk/betaling/`** med `id` (leverandøren), `tekst` (navnene i `kasse.json`), `test: false`, `tilgjengelig` og `etterOkt`. `etterOkt` sier om bestillingen fullføres med en gang, eller om kunden sendes til leverandøren (`{ type: "videre", url }`, for eksempel Vipps). Legges først i `BETALINGSMATER`.
3. **Retur fra leverandøren.** Sendes kunden videre, må hun komme tilbake til en side som kaller `POST /store/brett/:id/fullfor`. Fullfører leverandøren selv med en webhook (Medusas `processPaymentWorkflow`), gjelder reglene i validate-kroken, og lenken til droppet lages når ordren er lagt inn. Men den veien holder ikke droppets lagerlås: webhooken bør kalle `fullforBrettWorkflow`.
4. **Bondens konto.** Betalingen må gå til bondens eget salgssted eller konto, valgt ut fra droppet (`bonde-dropp`). Nøklene eller konto-id-en lagres på bonden.
5. **Når beløpet trekkes.** Medusa autoriserer ved bestilling. Om beløpet trekkes da eller ved sending, er ikke bestemt, og Vipps krever skriftlig tillatelse til forskudd.
6. **Teksten ved knappen** må si når beløpet trekkes ([betaling.md](betaling.md), «Hvis beløpet trekkes ved bestilling»).
7. **`BETALING_MANUELL` må ikke være satt i drift.** Det gjelder fortsatt.

## Prøvd

2026-12-21, lokalt (backend 9100, butikk 8100). Testgårdens dropp «Testgardens vårscoop» står som «pakkes» og kan ikke åpnes, så jeg laget et nytt gjennom den vanlige flyten: søknad som testbonden, godkjent i Medusa-admin, utkast med tre sorter, 99 kr frakt og 5 % fra 12 plugger, sendt, lagt ut i Medusa-admin og åpnet av bonden: «Kassetest vinter» (`/dropp/kassetest-vinter`). Testbondens profil fikk foretak, organisasjonsnummer og adresse.

- **Uten innlogging, på norsk, i Chromium:** to sorter på brettet, «Til bestilling», adresse, avkryssing, dobbeltklikk på knappen. Én ordre (nr. 3), kvitteringen med nøkkel, kvittering til kunden og beskjed til bonden i loggen.
- **Ny testkunde, innlogget, på svensk:** to sorter, kassen med e-posten fra kontoen og navnet fylt ut, ordre nr. 5 med `sprak: sv`. Kunden ser kvitteringen uten nøkkel, en annen konto får 404.
- **API:** to samtidige `fullfor` og en tredje gir samme ordre. Direkte `POST /store/carts/:id/complete` på et brett: 400. `fullfor` uten `vilkar`: 400. Kvitteringen uten nøkkel og med feil nøkkel: 404.
- **Uten `BETALING_MANUELL`** (et engangsskript mot den samme databasen, med variabelen fjernet): både kassens fullføring og Medusas egen fullføring ble avvist med «Betaling er ikke koblet på ennå …». Enhetstesten `src/lib/__tests__/kasse.unit.spec.ts` dekker vernet, frakten, lageret med pakker og nøkkelen.
- **Admin:** ordren har `dropp` (Kassetest vinter, Testgården), fraktmåten «Frakt: Kassetest vinter» til 99 kr, betalingen autorisert.

Skjermbilder i `/tmp`: `kasse-skisse-*.png` (skissen, 1440 og 390), `kasse-anonym-nb-*` og `kasse-kunde-sv-*` (kassen og kvitteringen, 1440 og 390), `kasse-epost-kvittering-sv.png` og `kasse-epost-bonde.png`.

## Bestillingene

Bygget 2026-12-21, etter kassen.

**Statusene** er Medusas egne, så admin, lageret og andre tjenester ser det samme:

| Status | I Medusa | Kunden får |
|---|---|---|
| betalt | Ordren er lagt inn og betalingen godkjent | Kvitteringen |
| pakket | En forsendelse (fulfillment) er laget. Pluggene trekkes fra lageret | Ingenting |
| sendt | Forsendelsen er sendt (shipment), med sporingsnummeret som etikett. Medusa sender `shipment.created` | «Pakken er sendt», med sporingsnummeret |
| refundert | Betalingen er refundert, eller ordren er avbestilt | Ingenting herfra |

**For bonden** (`/admin/dropp/<dropp>/ordre`, lenke fra hvert dropp på oversikten): tallene, plukklisten (hver sort med antall totalt og igjen å pakke, pakkene regnet med), og pakkelisten (hver bestilling med navn, adresse, telefon, varer, sum og kundens melding, sortert på postnummer). Kundens e-post står ikke der. «Merk som pakket», «Merk som sendt» med sporingsnummer, og «Send alle pakkede», som først sier hvor mange kunder som får e-post. Begge listene kan lastes ned som CSV (semikolon, for Excel), og siden kan skrives ut uten meny og knapper. Bare bestillinger fra de siste 13 månedene.

**Hver lesing logges** i endringsloggen (`handling: les`, `mal_type: ordre`) med kilden (admin, nøkkel eller KI), fordi listene har navn, adresse og telefon. Det samme for «pakket» og «sendt». Loggen står under API-nøkler i admin.

**Kunden** ser bestillingene sine på `/konto/bestillinger` (lenke fra Min side og fra menyen på «Følger og varsler»), med status og sporing, og hver bestilling med kvitteringen.

**Meldingen til bonden** er et valgfritt felt i kassen («Ring før dere setter pakken på trappa»), lagret på ordren.

**Ny sendetid.** Endrer bonden når et dropp sendes, får kundene med bestillinger som ikke er sendt eller refundert, e-post om det på sitt språk (hendelsen `dropp.sendetid_endret` fra `endre-dropp`, `src/subscribers/sendetid-endret.ts`).

**API-et** har de samme kallene med `ordre:les` og `ordre:oppdater` (se [medusa.md](medusa.md), «Kassen og bestillingene», og `/bondeapi/v1/openapi.json`). Tilgangene kan velges på API-nøkler i admin. `ordre:les` står for seg, med advarselen om personopplysninger.

**Stengt:** Medusas `GET /store/orders/:id` gir en ordre bare til den innloggede kontoen som eier den, ellers 404. Overføring av ordre mellom kunder (`/store/orders/:id/transfer/*`) er stengt.

Prøvd 2026-12-21 med curl og i Chromium: som bonden lest listene (og sett lesingen i loggen), lastet ned CSV, merket én som pakket, sendt én med sporingsnummer, og sendt alle pakkede etter spørsmålet «1 kunde får e-post …». Kundene fikk «Pakken er sendt». Som kunden (svensk) sett listen og én bestilling med sporingen. API-et med en nøkkel: listen i sider, CSV, pakkeliste, én ordre, «pakket» to ganger med samme Idempotency-Key (det andre svaret gjentatt), «pakket» på en pakket ordre avvist med 403, «sendt» og «send alle». Endret sendetid ga e-post til den ene kunden som ikke hadde fått pakken. Skjermbilder: `/tmp/ordre-*.png`.

For å prøve API-et fikk Testgården nivået Premium i Medusa-admin, og to nøkler («Kassetest ordre» og «Kassetest ordre 2»).

## Legg til på bestillingen

Bygget 2026-12-22. Planen og bevisene står i [forste-dropp-betaling.md](forste-dropp-betaling.md).

En kunde har én bestilling per dropp, til én adresse. Så lenge droppet er åpent og bestillingen ikke er pakket, kan hun legge til flere plugger på den, uten ny frakt. Hvert tillegg betales for seg.

- **Tillegget er en egen ordre** i Medusa, med `metadata.tillegg_til` som peker på den første ordren. Den går gjennom den samme kassen, med de samme kontrollene av lager, pris og betaling.
- **Kunden og bonden ser én bestilling.** Tilleggene foldes inn når bestillingen leses (`foldTillegg` i `src/lib/ordre.ts`, `lesBestilling` i `src/lib/kassevisning.ts`): linjene og summene legges sammen, og tilleggene står for seg i feltet `tillegg`. Det gjelder kvitteringen, Min side, bondens liste, pakkelisten og CSV-filene.
- **Hvordan et brett blir et tillegg:**
  - Er kunden logget inn og har en åpen bestilling i droppet, blir det nye brettet et tillegg av seg selv.
  - Ellers husker nettleseren bestillingen etter kjøpet (kaken `_bk_bestilling_<dropp>`), og droppsiden lager tillegget når hun legger noe på brettet.
  - Lenken «Legg til flere plugger» på kvitteringen og i e-postene (`/bestilling/<id>/legg-til?nokkel=`) gjør det samme fra en annen nettleser.
  - `POST /store/bestilling/:id/tillegg` med `{ nokkel?, brett_id? }` er ruten bak. Kontoen som eier bestillingen, eller den som har nøkkelen. Hører bestillingen til en konto, må hun logge inn.
- **Kassen for et tillegg** har ikke adresseskjema. Adressen og e-posten kopieres fra bestillingen, og kan ikke endres. Fraktmåten er «I pakken fra før», 0 kr, og legges på rett før betalingen (`POST /store/brett/:id/tillegg`).
- **Rabatten:** pluggene hun alt har kjøpt i droppet, teller når rabattrinnet regnes ut. Rabatten gis bare på det nye.
- **Stengt:** tillegg nektes når droppet ikke kan bestilles i, og når bestillingen er pakket, sendt eller refundert. Da er et nytt kjøp en ny bestilling, med frakt.
- **Én bestilling:** prøver noen å fullføre et vanlig brett med en e-post som alt har en åpen bestilling i droppet, nektes det, og hun får lenken til å legge til. Uten konto kommer lenken på e-post.

**Handlekurvens metadata er aldri bevis alene.** Kunden kan skrive til den gjennom Medusas egne ruter. Når brettet fullføres, kontrollerer kassen på nytt, under låsen på droppet og bestillingen: bestillingen finnes i samme dropp, er betalt og ikke pakket, og brettet har samme e-post og samme adresse som den. Fraktmåten til 0 kr godtas bare på et slikt brett, og et vanlig brett kan ikke ha den (`kontrollerFrakt` og `kontrollerEnBestilling`).

**Pakket og sendt** gjelder hele pakken. Bonden merker bestillingen, og tilleggene følger med, tilleggene først. Kunden får én e-post om at pakken er sendt. Et tillegg kan ikke merkes alene.

**E-postene om tillegget:** kunden får en kvittering for det hun la til, med hele bestillingen under. Bonden får «lagt til på bestilling nr. …», med det nye først og hele pakken under.

### E-post til dem som har bestilt

To e-poster, begge om at kunden kan legge til uten ny frakt (`src/workflows/ordre/kjopervarsel.ts`):

| E-post | Når | Hvor ofte |
|---|---|---|
| «Mer er lagt til i …» | Bonden legger til en sort i et åpent dropp, eller fyller på en som var utsolgt (`dropp.fylt_pa`) | Høyst én i døgnet per bestilling |
| «… stenger søndag 28. februar» | Tre dager før fristen (`src/jobs/frist-kjopere.ts`, hvert kvarter) | Én gang per dropp |

De går bare til den som har sagt ja, og som har en betalt bestilling som ikke er pakket. Kassen spør: «Vil du ha e-post hvis bonden legger til mer i dette droppet, og før det stenger?» Ruten «Ja takk, send meg e-post om dette droppet» står tom til kunden selv krysser av. På kvitteringen kan hun slå e-posten av eller på, og hver e-post lenker dit. Valget står på bestillingen (`metadata.droppvarsel`, `true` bare når hun har sagt ja) og gjelder bare dette droppet. Lenken i e-posten slår ikke av når den åpnes, for e-postprogrammer åpner lenker på forhånd.

Dette er samtykke på forhånd, slik [folg-og-varsler.md](folg-og-varsler.md) krever. Marte bestemte det 2026-12-23. Den første utgaven, fra natten før, sendte til alle som ikke krysset av for nei, etter unntaket for eksisterende kunder. Den rakk ikke å sende noe: det fantes ingen bestillinger.

## Ikke gjort

- **Ekte betaling.** Kortbetalingen med Stripe er bygget og virker i testmodus. Ekte modus venter på Marte: «Slå på ekte betaling» i [betaling-i-kassen.md](betaling-i-kassen.md).
- **Avbestilling i kassen.** Vilkårene lover gratis avbestilling fram til fristen, men kunden må skrive til bonden eller `hei@`. Se [vilkar.md](vilkar.md).
- **Refusjon av en bestilling med tillegg** gjøres ordre for ordre. Se «Ikke gjort, og kjente hull» i [forste-dropp-betaling.md](forste-dropp-betaling.md).
- **Refusjon og avbestilling** i admin. Statusen «refundert» vises når Medusa har refundert, men bonden kan ikke gjøre det selv ennå.
- **Fraktetiketter og lenke til sporing.** Sporingsnummeret står som tekst. Fraktselskapet er ikke valgt.
- **Kassen uten betalingsmåte** er tegnet og bygget, men ikke sett i nettleser.
- **Tekstene på svensk, dansk og engelsk** er oversatt av KI ([ORDLISTE.md](../apps/storefront/src/i18n/ORDLISTE.md)).
