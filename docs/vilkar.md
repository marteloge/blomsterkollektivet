# Vilkår, angrerett og personvern

Skrevet og lagt ut 2026-12-22 mens Marte sov, etter kontrakten fra lederen. Ingen er spurt underveis. Tekstene er ikke lest av en jurist.

## Sidene

| Side | Adresse | Innhold |
|---|---|---|
| Kjøpsvilkår | `/vilkar` | Hvem vi er, hvem du kjøper av og hvem som gjør hva, bestilling, betaling, levering, angrerett og avbestilling (`#angrerett`), reklamasjon, kurs, omtaler, «Slik sorterer vi» (`#rangering`), klage og endringer |
| Personvernerklæring | `/personvern` | Én del per behandling (hva, hvorfor, grunnlag, hvem får det, hvor lenge), databehandlerne, informasjonskapslene og rettighetene |
| Vilkår for bønder | `/vilkar-for-bonder` | Hvem som kan være med, selge i kassen, betaling og utbetaling (`#betaling`), plikter, nivåene og prisene, følgerne, omtaler, API og KI, endringer og oppsigelse |

Alle tre har «Gjelder fra 23. desember 2026», innholdsliste med ankre, metadata og kanonisk adresse, og er åpne for søkemotorene. Tekstene står i `apps/storefront/src/i18n/meldinger/<sprak>/juss.json`. Norsk er fasit. Svensk, dansk og engelsk er oversatt av KI og sier øverst at den norske teksten gjelder ved uenighet. Siden lages av `modules/bk/juss/juss-side.tsx`.

**Lenkene:** bunnen av alle sider (Kjøpsvilkår, Personvern, Slik sorterer vi, Vilkår for bønder), punktene i kassen (med «uten angrerett på levende planter» og gratis avbestilling), «Selgeren er næringsdrivende» ved selgeren i kassen og på kvitteringen, «Slik bruker vi opplysningene» ved følg-dialogen, følg-widgeten, nyhetsbrevet, forespørselen, påmeldingen, kontaktskjemaet på bondens side og skjemaet for vurderinger, og «Når du søker, godtar du vilkårene for bønder» på `/konto/bli-bonde`.

**Versjonen:** `VILKARSVERSJON` i `apps/backend/src/lib/kasse.ts` er `"2026-12-23"`, datoen vilkårene gjelder fra. Ordren lagrer den. Endres vilkårene, byttes datoen på sidene (`felles.gjelderFra`) og versjonen samtidig.

## Marte må bekrefte

Valgene lederen tok:

1. **Hvem vi er.** «Blomsterkollektivet» og hei@blomsterkollektivet.no. Sidene sier at Blomsterkollektivet er under etablering, og at foretaksnavn, organisasjonsnummer og adresse står der før første bestilling. E-handelsloven § 8 krever dem. Blomsterkollektivet finnes ikke i Enhetsregisteret. *Marte 2026-12-23: riktig, hun fikser foretaket.*
2. **Markedsplassen.** Bonden er selgeren. For å selge i kassen må hun være næringsdrivende, med foretak i Enhetsregisteret, Bolagsverket eller CVR. Derfor gjelder forbrukerkjøpsloven og angrerettloven for alle kjøp i kassen. *Marte 2026-12-23: stemmer.*
3. **Rangeringen** (`/vilkar#rangering`): ingen betaler for plassering, og nivået påvirker ingenting.
4. **Ingen angrerett på pluggene** etter angrerettloven § 22 b. I stedet: gratis avbestilling fram til fristen, pengene tilbake innen 14 dager. Norske plantebutikker gjør det samme, og flere av dem unntar også løk og knoller (se under). Ingen norsk myndighet har sagt det om pluggplanter, og danske myndigheter mener planter ikke generelt kan unntas ([betaling.md](betaling.md)). Spør gjerne Forbrukertilsynet, men det haster mindre enn antatt.
5. **Kurs:** påmeldingen er gratis. For betalte plasser (kommer) gjelder § 22 m.
6. **Betaling ved bestilling**, med det særskilte behovet: bonden bestiller fra gartneriet etter fristen. Om forskudd holder, må regnskapsfører eller jurist si ([betaling.md](betaling.md)). Plantebutikkene under trekker først når varen sendes. Anbefalingen er å trekke når fristen går ut (se under).
7. **Levering:** risikoen går over når kunden har fått pakken. Skade og forsinkelse meldes innen rimelig tid.
8. **Omtaler**, personvernet med bonden som selvstendig behandlingsansvarlig, og databehandlerne.
9. **Vilkår for bønder:** nivåene og prisene fra [prismodell.md](prismodell.md), varsel 30 dager før endringer, oppsigelse når hun vil, norsk rett.

## Betalingen i vilkårene (2026-12-23)

Kortbetalingen med Stripe ble bygget 2026-12-23 ([betaling-i-kassen.md](betaling-i-kassen.md)). Tekstene sa til da at betalingsløsningen ikke var valgt, og at butikken ikke tok imot betaling. Det er rettet på alle fire språk, og alle tre dokumentene gjelder fra 23. desember 2026, samme dato som `VILKARSVERSJON`.

**Endret:**

- **Kjøpsvilkårene** (`#betaling`, `#selger`, `#angrerett`): kunden betaler med kort, gjennom Stripe, rett til bondens konto hos Stripe. Bonden er selgeren, og vi har ikke pengene. Kortet trekkes når kunden bestiller, og pluggene sendes når droppet sendes. Bondens navn står på kontoutskriften. Kortnummeret går rett til Stripe, og vi lagrer bare korttypen og de fire siste sifrene på bestillingen. Ved avbestilling går pengene tilbake til kortet innen 14 dager.
- **Personvernerklæringen:** ny del «Betaling med kort» (`#betaling`): hva Stripe får (navn, adresse, beløp, kortopplysninger, ikke e-post), hvorfor, grunnlaget, mottakeren (Stripe Payments Europe, Ltd., Irland), overføring til Stripe, LLC i USA, og lenke til Stripes personvernerklæring. Kjøpet nevner korttypen og de fire siste sifrene. Under databehandlerne står det hvorfor Stripe ikke er i tabellen, og at Stripe, LLC står som aktiv på dataprivacyframework.gov. Tabellen over informasjonskapsler har fått `__stripe_mid` (1 år) og `__stripe_sid` (30 minutter).
- **Vilkårene for bønder:** ny del «Betaling og utbetaling» (`#betaling`): bonden kobler til sin egen konto hos Stripe og godtar Stripes vilkår, Stripes gebyr (2,4 % og 2 kr for norske kort og kort fra EU, og 25 % mva på gebyret), andelen vår av plantesalget etter rabatt uten frakt, utbetaling når bestillingen er merket sendt og senest etter 85 dager, refusjon og tvist fra bondens saldo, og at hovedbonden får hele betalingen når droppet har flere bønder.

**Valg jeg tok:**

- **Stripe står ikke i tabellen over databehandlere.** Tabellen er leverandørene som behandler opplysninger for oss, etter avtale med oss. Betalingen går på bondens konto, etter bondens avtale med Stripe. Stripe har derfor fått en egen del, og en setning under tabellen som følger mønsteret for Cloudflare og Resend.
- **Andelen går tilbake ved refusjon, ikke ved tvist.** Koden refunderer med `refund_application_fee=true`. Ved en tvist gir Stripe ikke andelen tilbake av seg selv, og ingenting i koden gjør det. Vilkårene sier derfor bare at tvister trekkes fra saldoen.
- **Gebyret:** Stripes prisside ([stripe.com/en-no/pricing](https://stripe.com/en-no/pricing), lest 2026-12-23) sier 2,4 % og 2 kr for norske kort og kort fra EU, og 3,25 % og 2 kr for kort fra Storbritannia og resten av verden. Vilkårene sier «andre kort koster mer», og at prisene er Stripes.
- **Informasjonskapslene fra Stripe:** navnene og levetiden er sjekket i Stripes oversikt over informasjonskapsler ([stripe.com/cookie-settings](https://stripe.com/cookie-settings), 2026-12-23; `docs.stripe.com/cookies-policy/legal` gir 404, og [stripe.com/cookies-policy/legal](https://stripe.com/cookies-policy/legal) viser dit). Stripes skript lastes bare av kortfeltet i kassen (`modules/bk/kasse/kortbetaling.tsx`). De regnes som nødvendige for betalingen, så det spørres ikke om samtykke.
- **Den faste avgiften på 200 kr og årsprisen** sier vilkårene ingenting om hvordan trekkes, fordi det ikke er bygget. De sier at andelen er det eneste vi trekker fra betalingen.
- **Ingenting om testmodus** i vilkårene. Kassen merker testbetaling selv, og tekstene er sanne i begge modusene.
- **Refusjonen gjør vi:** bonden har ingen egen knapp, så vilkårene ber henne skrive til oss.
- **Kontoutskriften:** bondens navn settes som tekst på kontoutskriften når kontoen lages (`kontoutskrift` i `apps/backend/src/lib/utbetaling.ts`). Et navn med færre enn fem bokstaver eller tall etter forenklingen blir ikke brukt, og da bruker Stripe teksten fra nettsiden (`BLOMSTERKOLLEKTIVET.NO`). Da stemmer ikke setningen om bondens navn for den bonden.

**Før ekte betaling slås på** bør en jurist eller regnskapsfører lese delen om betaling i alle tre dokumentene: forskuddet, rollene (bonden som selger og mottaker, vi som formidler uten pengene), grunnlaget for Stripe i personvernerklæringen, og om Stripe skal stå som databehandler for oss eller for bonden.

## Måling av besøk i personvernerklæringen (2026-12-27)

Butikken fikk måling med PostHog og et spørsmål om informasjonskapsler ([drift.md](drift.md), «Måling med PostHog»). Personvernerklæringen gjelder nå fra 28. desember 2026, med egen dato (`personvern.gjelderFra`). Kjøpsvilkårene og vilkårene for bønder er ikke endret og beholder sin.

**Endret:**

- **Ny del «Måling av besøk»** (`#maling`): hva som måles, hvorfor, grunnlaget, mottakeren og hvor lenge.
- **«Kort fortalt»:** setningen om at vi ikke bruker analyseverktøy, er byttet ut.
- **«Hvem som hjelper oss»:** PostHog, Inc. i tabellen. PostHog Inc står som aktiv i listen på dataprivacyframework.gov (sjekket 2026-12-27).
- **«Informasjonskapsler»:** de to fra PostHog i tabellen, og at de bare settes etter et ja.

**Valg jeg tok, som Marte må bekrefte:**

- **Den som sier nei, telles likevel**, uten at noe lagres i nettleseren. Det var Martes valg i skjemaet. Grunnlaget i erklæringen er berettiget interesse. Om ekomloven § 3-15 krever samtykke også for dette, er ikke avklart. Den strengeste lesningen er at nei betyr ingen måling, og det er én linje i `maling.ts`.
- **Navnene og levetiden på informasjonskapslene** er lest i nettleseren 2026-12-27: `ph_<nøkkel>_posthog` og `ph_<nøkkel>_posthog_cpm`, begge 365 dager.
- **«Ett år»** er hvor lenge PostHogs gratisnivå lagrer hendelser ([posthog.com/docs/data/events-retention](https://posthog.com/docs/data/events-retention), lest 2026-12-27). Går vi over til betalt nivå, blir det to år, og erklæringen må endres.
- **Databehandleravtalen med PostHog** er ikke signert. Erklæringen sier at leverandørene behandler opplysninger «etter avtale med oss». Avtalen lages på [posthog.com/dpa](https://posthog.com/dpa) og må signeres av den som er behandlingsansvarlig.

## Angrerett og forhåndsbestilling: slik gjør andre (2026-12-23)

Marte spurte: kan en kunde angre en forhåndsbestilling, og hva om bonden handler inn spesielt for det folk bestiller?

**Svaret:**

- **I utgangspunktet, ja.** Angreretten gjelder fra kunden bestiller til 14 dager etter at hun har fått varen (angrerettloven §§ 20–21), også før varen er sendt.
- **At bonden handler inn til kunden, tar ikke bort angreretten.** Det eneste unntaket for bestilte varer er § 22 e: varer «fremstilt etter forbrukerens spesifikasjoner, eller som har fått et tydelig personlig preg». En sort valgt fra en liste er ikke det. Innkjøpet er derimot det «særskilte behovet» som gjør at bonden kan kreve betaling på forskudd (Forbrukertilsynets standard salgsbetingelser punkt 6).
- **Pluggene har likevel ikke angrerett, fordi de er levende planter** (§ 22 b, «varer som forringes eller raskt går ut på dato»). EU-kommisjonens veiledning til forbrukerrettighetsdirektivet (2021/C 525/01, punkt 5.11.3) bruker «friske blomster» som eksempel, og svenske forarbeider til samme ordlyd i prismerkingsdirektivet nevner «växter» ([høringsnotat fra Barne- og familiedepartementet, 2024](https://www.regjeringen.no/contentassets/56ee9665a642445a844c27e203ae4cca/horingsnotat-om-unntak-for-varer-med-kort-holdbarhet.pdf), punkt 2.3 og 4.2).
- **Derfor er bestillingen bindende etter fristen.** Det er § 22 b som gjør det, ikke innkjøpet. Fristen er punktet der droppet stenger og pluggene ikke lenger kan selges til andre, og der den frivillige gratis avbestillingen slutter.
- **Sluttsalget (2026-12-23):** bonden kan la droppet stå åpent etter bestillingsfristen, fram til det lukker for pakking (`stenger_at`). Der selges det som er igjen, og kjøpsvilkårene sier under avbestilling at bestillinger i sluttsalget er bindende med en gang. Punktet i kassen følger fasen: før fristen gratis avbestilling fram til datoen, i sluttsalget bindende.
- **Rettet 2026-12-23:** vilkårene sa at bonden bestiller fra gartneriet *etter* fristen, ut fra bestillingene. For Scoop er pluggene bestilt fra Nederland før de er solgt ([betaling.md](betaling.md), [import-scoop.md](import-scoop.md)). Teksten sier nå at bonden kjøper inn eller dyrker pluggene på forhånd, og at bestillingen er bindende fordi droppet stenger. Gratis avbestilling før fristen koster lite også da: pluggene kan selges til en annen kunde så lenge droppet er åpent.

**Slik skriver de andre** (lest 2026-12-23):

| Butikk | Angrerett på planter | Forhåndsbestilling | Når kortet trekkes |
| --- | --- | --- | --- |
| [Syverud Gaard](https://www.syverudgaard.no/pages/conditions) | Nei: «Varer som spesifikt ikke omfattes av angreretten er planter, løker og knoller» | Georginer, barrotstauder, løk: sendes fra oppgitt uke | Når varen sendes; forskudd bare ved «særskilt behov, for eksempel ved tilvirkningskjøp» |
| [Garden Living](https://www.gardenliving.no/pages/salgsbetingelser) | Nei: levende planter, blomsterløk og knoller er «ferskvarer med rask forringelse» | Georginer, løk, knoller, setteløk, barrotstauder ([frakt](https://www.gardenliving.no/pages/shipping)) | Betaling i kassen via Klarna; fakturaen kommer når pakken sendes. Når kortet belastes, står ikke |
| [Spanne Plantesalg](https://spanne-nett.no/pages/salgsbetingelser) | Nei: «Levende planter forringes raskt og har derfor ikke angrerett (angrerettloven § 22 b)» | Egen kategori, høstbestilling sendt om våren | Når varen sendes, også for forhåndsbestillinger |
| Blomsterkollektivet | Nei, § 22 b, med **gratis avbestilling fram til fristen** | Droppet | Når kunden bestiller, med kort gjennom Stripe |

**Det betyr:**

- Vilkårene våre er mildere for kunden enn de andres. Ingen av dem gir gratis avbestilling av planter.
- Pluggplanter er en sterkere sak for § 22 b enn løk og knoller, som tåler måneder på lager og som de andre likevel unntar. Selger bønder knoller eller barrot i et dropp senere, må teksten si det, og den saken er svakere.
- Det som skiller oss fra de andre, er **når pengene trekkes**, ikke angreretten. Syverud og Spanne trekker når varen sendes. Vi trekker når kunden bestiller, måneder før.

**Avvist 2026-12-23:** Marte valgte å ta betalt med en gang kunden bestiller ([betaling.md](betaling.md)). Anbefalingen som var: lagre kortet når kunden bestiller, og trekk beløpet når fristen går ut. Da trekkes ingenting mens kunden kan avbestille gratis. Forskuddet blir noen uker, ikke måneder. Risikoen er at et trekk feiler (utløpt kort, for lite på kontoen) etter at droppet er stengt. Da står bonden med usolgte plugger, som hun må selge på annen måte. Stripe kan det (lagret kort, trekk senere). Om Vipps kan det, må sjekkes når Vipps kommer. Ikke bygget.

**Kommer senere:** angrerettloven § 20 a (lov 19. juni 2026 nr. 34, ikke i kraft) krever en elektronisk angrefunksjon for kjøp på nett med angrerett. Den gjelder ikke pluggene (§ 22 b) eller kurs med fast dato (§ 22 m). Selger vi noe med angrerett, trengs en knapp. En knapp for gratis avbestilling før fristen er uansett lurt.

## Mine egne valg

- **Avvik fra kontrakten, der koden vant:**
  - `/dropp` sorterer ikke åpne dropp først. Rekkefølgen er fristen, og for dropp uten frist datoen det åpner (`lesDroppliste` i `apps/backend/src/lib/dropp.ts`). Teksten sier det.
  - Bare **betalte kjøp** gir lenke til en omtale. Gratis påmeldinger gir ingen ([vurderinger.md](vurderinger.md), regel 1). Teksten sier «bare kunder som har betalt for et kjøp».
  - Avmelding fra et kurs går **fram til det begynner**, ikke «når du vil» (`kan_avmelde` i `apps/backend/src/lib/pamelding.ts`).
- **«Selgeren er næringsdrivende» vises bare når bonden har organisasjonsnummer** i profilen. Ingenting i koden hindrer en bonde uten foretak i å åpne et dropp. Bør kassen eller godkjenningen av droppet kreve organisasjonsnummer? Det er en regel i vilkårene, men ikke i koden.
- **Rangeringen** tar også med forespørselen, plantebiblioteket og omtalene, fordi de også sorterer tilbud eller bønder.
- **Punktet i kassen** sier at det ikke er angrerett på levende planter, og at avbestilling er gratis fram til fristen, med datoen. I sluttsalget sier det at bestillingen er bindende og ikke kan avbestilles. Unntaket fra angrerett må kunden få vite før kjøpet.
- **«Kan bonden ikke levere noe du har betalt for, får du pengene for det tilbake.»** Står ikke i kontrakten, men følger av at bonden er selgeren.
- **Ordrene** slettes ikke av seg selv. Erklæringen sier at regnskapsopplysninger tas vare på så lenge bokføringsreglene krever, uten et antall år.
- **Påmeldinger, forespørsler og API-loggen** slettes ikke av seg selv i dag. Erklæringen sier det rett ut og ber om e-post for sletting. Bør de ryddes som samtalene?
- **Kopiene:** sju dager på tjeneren (`deploy/backup.sh`), og Hetzners sju daglige kopier av hele tjeneren i tillegg. Erklæringen sier opptil to uker.
- **IP-adressen:** loggene på `bk-1` har bare Cloudflares adresser og Docker-nettet, ikke den besøkende (sjekket i journald 2026-12-22). Erklæringen sier at den ikke lagres i loggene.
- **Planlagt brett** (`_bk_plan_<dropp>` og tabellen `planlagt_brett`) står i erklæringen etter svar fra den som bygger det.
- **Nettleserlagring uten informasjonskapsel** (`bk-brett-plass` og `bk-sett`) står også, fordi ekomloven gjelder all lagring i nettleseren.
- **`_bk_neste`** (Google-innloggingen, ti minutter) står ikke, fordi Google ikke er slått på i drift. Kommer det på, må den inn.
- **«Vi svarer innen en måned»** på forespørsler om innsyn og sletting.
- **Vilkår for bønder** står i bunnen også, fordi den skal kunne finnes uten å være logget inn.

## Sjekket

- **Data Privacy Framework**, på dataprivacyframework.gov 2026-12-22: Cloudflare, Inc. er aktiv (neste sertifisering 15.9.2027). Resend (PLUS FIVE FIVE) er «Active – Re-certification under Review» (neste 3.3.2027). Sjekk Resend igjen etter mars.
- **I koden:** sorteringen (`lesDroppliste` i `apps/backend/src/lib/dropp.ts`, `bondekart.tsx`, `lib/plantebibliotek.ts`, `vurderBonder` i `lib/foresporsel.ts`, omtalene i `lib/vurdering.ts`), at nivået ikke brukes i noen av dem, informasjonskapslene (`lib/data/cookies.ts`, `lib/bk/brettkake.ts`, `app/sprak/route.ts`), slettingen (`jobs/rydd-samtaler.ts`, `RYDD_DAGER` i `lib/vurdering.ts`, `ryddUtlopte` i `modules/oauth/service.ts`, `deploy/backup.sh`), grensene i minnet (`lib/grense.ts`, høyst en time), hva bonden ser (pakkelisten uten e-post, påmeldinger og forespørsler med e-post), og at kassen og ordren ikke har avbestilling.

## Det som mangler

- Foretaket, organisasjonsnummeret og adressen til Blomsterkollektivet.
- En jurist eller regnskapsfører bør lese delen om betaling og utbetaling før ekte betaling slås på (se «Betalingen i vilkårene»).
- Hvem som leser `hei@`. Cloudflare sender e-posten videre til en innboks utenfor domenet, og den leverandøren står ikke i erklæringen.
- En jurist eller Forbrukertilsynet bør lese kjøpsvilkårene, særlig angreretten og forskuddet.
- Svensk, dansk og engelsk bør leses av noen med språket som morsmål.
