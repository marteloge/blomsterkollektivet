# Før forhåndsbestillingen åpner

Status 2026-12-20, rettet 2026-12-21 for det som er bygget siden. Marte ba om en fot i bakken: hva mangler før vi kan ta imot forhåndsbestillinger, og er designet klart?

Listen bygger på koden og databasen slik de er lokalt, og på sidene sett i nettleser samme dag. Ingenting er satt i drift. Det som er bygget, står i [medusa.md](medusa.md).

## Kort svar

- **En kunde kan bestille og betale med kort, men bare i Stripes testmodus.** Kassen, ordren, kvitteringen, bondens bestillinger og «Min side» er bygget 2026-12-21 ([kasse.md](kasse.md)). Kortbetalingen med Stripe Connect er bygget 2026-12-23 ([betaling-i-kassen.md](betaling-i-kassen.md)). Ekte betaling venter på at Marte bekrefter foretaket hos Stripe og legger inn ekte nøkler («Slå på ekte betaling»).
- **En bonde kan gjøre alt fram til salget, og pakke og sende.** Søke om å bli bonde, fylle ut profilen, søke om et dropp, legge til sorter som mangler, sette opp droppet og åpne det. Fra 2026-12-21 ser hun bestillingene, plukk- og pakkelisten, og merker dem som pakket og sendt.
- **Marte kan godkjenne alt i Medusa-admin**, og får varsel når noe venter.
- **Designet er klart for det som er bygget på kundesiden** (forsiden, droppet, brettet), fordi det er tegnet sammen med Marte. Resten har ingen skisse. Se «Designet» nederst.

## Må være på plass før første bestilling

| Hva | Hvor det står nå |
|---|---|
| **Kasse** | Tegnet og bygget 2026-12-21: `/dropp/<dropp>/kasse`, med adresse, frakt, summen fra Medusa, punktene kunden sier ja til, og betalingen. Se [kasse.md](kasse.md). Mangler en ekte betaling |
| **Vipps per bonde** | Ikke bygget. Hver bonde skal ha sitt eget salgssted, så nøklene må lagres trygt per bonde, og betalingen må velge nøkler etter droppet. Se «Trenger svar» |
| **Apple Pay og Google Pay** | Bygget 2026-12-28, etter at Vipps ble lagt bort ([betaling-i-kassen.md](betaling-i-kassen.md), «Apple Pay og Google Pay»). Lagt ut 2026-12-28, og prøvd med testkort lokalt og på tjeneren. **Ikke sett på en telefon.** Prøvedroppet på tjeneren står klart til det ([drift.md](drift.md)). Google Pay må slås på én gang til hos Stripe når de ekte nøklene kommer |
| **Hent selv** | Ikke bygget. Marte 2026-12-28: kunden skal kunne hente selv, og velge sted når flere bønder har henting. Forslag i [sending.md](sending.md) og [frakt-i-medusa.md](frakt-i-medusa.md). Vilkårene må si at planter som ikke hentes i tide, er kundens risiko |
| **Ordren knyttet til droppet og bonden** | Bygget 2026-12-21: lenken `dropp-ordre`, og selgeren slik hun sto i profilen lagret på ordren |
| **Frakt som fraktmåte** | Bygget 2026-12-21: én fraktmåte per dropp med droppets pris, laget første gang noen går til kassen. Hvem som frakter, og til hvilken pris, er fortsatt ikke avklart |
| **Kvittering på skjerm og e-post** | Bygget 2026-12-21: `/bestilling/<ordre>`, e-post til kunden på hennes språk, beskjed til bonden, «Pakken er sendt» og «Ny sendetid». Ikke sendt på ordentlig før Resend er satt opp |
| **E-post som faktisk sendes** | Virker på domenet fra 2026-12-20: Resend, fra `hei@blomsterkollektivet.no`, og «glemt passord» er prøvd for kunde og admin. Lokalt skrives e-postene bare i loggen. Designet i e-postene er ikke gjennomgått |
| **Bondens bestillinger** | Bygget 2026-12-21: `/admin/dropp/<dropp>/ordre` med plukkliste, pakkeliste, CSV, utskrift, «Pakket» og «Sendt» med sporingsnummer, og det samme i API-et. Se [kasse.md](kasse.md), «Bestillingene» |
| **Kundens bestillinger** | Bygget 2026-12-21: `/konto/bestillinger` med status, sporing og kvitteringen. Lagrede adresser på «Min side» mangler |
| **Vilkår, angrerett og personvern** | Skrevet og lagt ut 2026-12-22 på fire språk ([vilkar.md](vilkar.md)): `/vilkar` med angrerett og «Slik sorterer vi», `/personvern` og `/vilkar-for-bonder`, med lenker fra bunnen, kassen og skjemaene. Marte må bekrefte valgene i [vilkar.md](vilkar.md), spørre Forbrukertilsynet om angrerett for levende pluggplanter, og fylle inn foretaksnavn, organisasjonsnummer og adresse for Blomsterkollektivet før første bestilling |
| **Hvem selgeren er** | Bygget 2026-12-20: bonden fyller ut foretak, organisasjonsnummer, adresse og e-post på profilen, og bondens side viser dem. Kassen viser foretak, org.nr., sted og e-post, kvitteringen også gateadressen (2026-12-21). Hva loven krever vist, er ikke kontrollert |
| **Betaling uten penger må stenges** | Stengt 2026-12-20: `POST /store/carts/:id/complete` svarer 403 «Bestilling er ikke åpnet ennå». Kassen for dropp (2026-12-21) nekter i tillegg Medusas manuelle betaling uten `BETALING_MANUELL=1`, og variabelen må ikke settes i drift. Kortbetalingen med Stripe er lagt på regionen ved siden av den (2026-12-23). Den manuelle betalingen står igjen for lokal prøving, og er stengt i drift så lenge `BETALING_MANUELL` ikke er satt |
| **Startmalens sider må stenges** | Gjort 2026-12-21: koden ligger i `apps/storefront/src/app/_startmal/`, så `/no/store`, `/no/cart`, `/buy`, `/ucp/v1` og `/.well-known/ucp` gir 404. Siden for «fant ikke» er fortsatt Next sin egen på engelsk |
| **Drift** | Butikken og Medusa kjører på `bk-1` hos Hetzner, på `blomsterkollektivet.no` bak Cloudflare, med brannmur, e-post, nattlig kopi og måling. Det som gjenstår, står i [drift.md](drift.md): kopi av backupen utenfor Hetzner |
| **Det ekte droppet** | Databasen har et testdropp med tre sorter og én pakke. Det ekte Scoop-droppet (13 sorter, priser, antall, frist, tekst, bilde) må settes opp gjennom bondens sider |
| **Bildene** | Alle 26 bildene i plantebiblioteket står med rettighet «uavklart». De er Danzigers. Marte 2026-12-28: «dropp å tenk på dette». Det er ikke lenger en stopper, og bildene ligger ute som de er |

## Bør være på plass

| Hva | Hvorfor |
|---|---|
| **Rette plantebiblioteket i Medusa-admin** | Bygget 2026-12-21: slekter, arter, serier og sorter rettes på siden «Plantebibliotek» i Medusa-admin, med oversettelsene i et eget felt ved siden av norsk. Lys, høyde, bruk og dyrkeråd er fortsatt tomme for sørgeskabiosa og må fylles ut |
| **Egen side for «fant ikke siden»** | Den som skriver feil adresse, får Next sin svarte side på engelsk |
| **E-post til dem som har bedt om beskjed** | Bygget 2026-12-21: påmeldingen er en følging av nyhetsbrevet, og de som følger en bonde, en slekt eller en sort, får e-post når et dropp åpner og før fristen. Se [folg-og-varsler.md](folg-og-varsler.md). Sendes ikke på ordentlig før Resend er satt opp |
| **Bekrefte e-postadressen ved ny konto**, og en grense for antall innloggingsforsøk | En konto kan lages med en adresse man ikke eier |
| **Merverdiavgift per bonde** | Butikken regner 25 % for alle. En bonde som ikke er registrert, skal ikke kreve avgift. Fjola er registrert (Marte 2026-12-29), så det første droppet er riktig. Valget per bonde må bygges før en bonde som ikke er registrert, selger |
| **Avgiften til plattformen** | Prosenten trekkes i kassen som andel hos Stripe (4 % på Gratis, 3 % på Pro, 2 % på Premium, `apps/backend/src/lib/niva.ts`). En bonde kan fritas med «Ingen andel» i Medusa-admin (2026-12-29). De 200 kr per dropp på Gratis og betalingen for Pro og Premium trekkes ingen steder |
| **Feillogg og varsling i drift** | I dag ser ingen at noe feiler uten å lese loggen |
| **Automatiske tester** | Tre enhetstester i `apps/backend/src/lib/__tests__` (kassen, e-postene til følgerne og webhooken fra Resend). Resten er prøvd for hånd i nettleser. Reglene for brett og rabatt har ingen tester |
| **To bønder med samme navn** | Marte har to i databasen nå: «Blomster i Byen» (har Scoop-droppet, ingen konto har tilgang) og «Blomster i byen 2» (Martes konto har tilgang). Gi kontoen tilgang til den første på siden «Bønder», og avvis den andre |
| **Se e-postene i Gmail, Outlook og Apple Mail** | Det nye utseendet (2026-12-28) er bare sett i Chromium. Outlook på Windows viser knappen og portrettet firkantet. Se [epost.md](epost.md), «Nytt utseende» |
| **Blomsterbildene i e-post** | Av til Danziger har svart (punkt 8 under). Slås på med `EPOST_BLOMSTERBILDER=1` på tjeneren. Nye hoder må da lages som PNG for hånd |
| **Teksten ved «Følg» og avmeldingen leses av en jurist** | Alt står på når noen følger en bonde. Forbrukertilsynets veileder sier at et forhåndsavkrysset felt ikke er gyldig samtykke, og at hun skal få vite hvor ofte og hva hun får |
| **Nyhetsbrevet lover hvor ofte det kommer** | «Et par ganger i måneden» står på «Velg hva du får», men nyhetsbrevet kan ikke skrives eller sendes fra systemet ennå |

## Kan vente

- Semantisk søk. Notatet er skrevet: [semantisk-sok.md](semantisk-sok.md).
- Forslag til opplysninger med KI når en sort legges til.
- Innlogging med Google (bygget, ikke prøvd), Vipps og passkey.
- At bonden velger blant bildene i biblioteket til sitt dropp.
- Egne sider for arter. Se [medusa.md](medusa.md), «Slekt og art».
- Automatisk frilegging av blomsterhodet når Marte godkjenner en sort. I dag lager hun det utenfor og laster det opp.

## Trenger svar fra Marte og Fjola

Dette stopper kassen, og kan ikke løses i koden.

1. **Vipps.** Testnøkler for et salgssted, og svar fra Vipps på om beløpet kan trekkes ved bestilling når varen sendes flere måneder senere. Se [betaling.md](betaling.md).
2. **Hvem selger Scoop?** [forste-versjon.md](forste-versjon.md) sier Fjola. Testdroppet står under Marte.
3. **Merverdiavgift.** Er Fjola registrert? Svar fra Marte 2026-12-29: ja.
4. **Frakt.** Hvem frakter levende planter, hvor i landet, og til hvilken pris? Marte har snakket med Bring (2026-12-20). Hva de ble enige om, er ikke ført her.
5. **E-post.** Utsending virker (2026-12-20): Resend, fra `Blomsterkollektivet <hei@blomsterkollektivet.no>`, med en nøkkel som bare kan sende fra dette domenet. Marte har Resend Pro fra før, uten dagsgrense og med 50 000 e-poster i måneden. `hei@` går til Martes egen Gmail fra 2026-12-28, og hun svarer som `hei@` derfra gjennom Resend (se [drift.md](drift.md), «Innboksen for `hei@`»). Alt annet til domenet går også dit. Åpent: en felles innboks som Fjola også kan lese.
6. **Drift.** Hvor skal det kjøre? Medusa Cloud er det enkleste og har søket som trengs for semantisk søk. Egen tjener er mer arbeid og gir mer kontroll. Prisene er ikke sammenlignet.
7. **Vilkår, angrerett og personvern.** Skrevet 2026-12-22 ([vilkar.md](vilkar.md)). Bør leses av noen som kan forbrukerkjøp, og Forbrukertilsynet bør svare på om levende pluggplanter er unntatt fra angreretten.
8. **Danziger.** Tillatelse til å selge Scoop videre til privatkunder og til å bruke bildene. Marte 2026-12-28: lagt bort, vi venter ikke på svar. Blomsterbildene i e-post er fortsatt av (`EPOST_BLOMSTERBILDER`), det har hun ikke sagt noe om.
9. **Adressen til bonden.** Skal gateadressen vises på bondens side? Den lagres, men vises ikke nå, fordi den for mange er hjemmeadressen.
10. **Domenet.** `blomsterkollektivet.no` viser i dag en skisse Marte har laget av en floristtjeneste («Finn din florist», på undersidene kalt «Knopp»). Det finnes ingen tjeneste bak, så siden kan byttes ut. Den lover tilbud fra tre florister innen 48 timer og har et påmeldingsskjema, og bør derfor ikke bli liggende under navnet. `lokaleblomster.no` er også Martes og står parkert.
11. **Nyhetsbrevet.** Bygget 2026-12-20 i butikken, ikke som egen kommer-side: påmelding nederst på forsiden med valget jobb eller hobby, de fire delene som kommer i 2027, og siden «Om oss». Adressene lagres i Medusa og ses på siden «Påmeldinger» i admin. Det som mangler før noen får e-post: en tjeneste som sender, bekreftelse av adressen og en lenke for avmelding. Tekstene må godkjennes.
12. **Tjeneren.** Marte har laget `bk-1` hos Hetzner i et eget prosjekt (`blomsterkollektivet`), med daglig backup. Butikken og Medusa kjører der fra 2026-12-20. Det som gjenstår, står i [drift.md](drift.md).

## Designet

| Side | Status |
|---|---|
| Forsiden | Tegnet med Marte (Blåtrykk), bygget |
| Droppet og brettet | Tegnet med Marte, bygget. Også på telefon |
| Plantebiblioteket, slekt og sort | Bygget i samme uttrykk. Ikke tegnet eller gått gjennom med Marte |
| Bondens side i butikken (`/bonde/<bonde>`) | Bygget 2026-12-21 etter skissen `design/blaatrykk/bonde.html`. Ikke sett av Marte |
| Logg inn, ny konto, «Min side» | Enkle skjemaer i samme uttrykk. Ingen skisse |
| Admin (bondens sider, `/admin`) | Grønne, mitt forslag til farger. «Siden din» er bygget etter `bakrommet-siden.html` og vurderingene etter `bakrommet-vurderinger.html`. Resten har ingen skisse og er ikke sett av Marte |
| Medusa-admin | Medusas eget utseende. Sidene er laget for å virke, ikke for å være pene |
| Kasse og kvittering | Tegnet (`design/blaatrykk/kasse.html`, `kvittering.html`) og bygget 2026-12-21. Ikke sett av Marte |
| Bestillinger for bonden og kunden | Bygget 2026-12-21 i samme uttrykk som bondens sider og «Følger og varsler». Ingen skisse |
| Vilkår og personvern | Bygget 2026-12-22 i samme uttrykk som «Om oss», med innholdsliste. Ingen skisse, ikke sett av Marte |
| «Fant ikke siden» og feilsider | Next sine egne, på engelsk |
| E-postene | Ren tekst med én lenke. Ingen utforming |

Kassen er den største. Den bør tegnes før den bygges, for der går pengene, og der faller kundene fra.

## Forslag til rekkefølge

1. Svarene over, særlig Vipps, selger og frakt. Uten dem kan kassen ikke bygges riktig.
2. Kassen tegnet, så bygget: adresse, frakt, Vipps, ordre knyttet til droppet, kvittering på skjerm og e-post.
3. Bondens bestillinger og pakkeliste, og kundens bestillinger på «Min side».
4. Stenge startmalens sider, den manuelle betalingen og agentgrensesnittet. Egen side for «fant ikke siden».
5. Vilkår, personvern og selgeropplysninger i kassen.
6. Drift: tjener, database, Redis, fillager, e-post, domene, sikkerhetskopi.
7. Det ekte droppet lagt inn av dere, og en prøvebestilling med ekte Vipps fra start til slutt.
