# Før forhåndsbestillingen åpner

Status 2026-12-20. Marte ba om en fot i bakken: hva mangler før vi kan ta imot forhåndsbestillinger, og er designet klart?

Listen bygger på koden og databasen slik de er lokalt, og på sidene sett i nettleser samme dag. Ingenting er satt i drift. Det som er bygget, står i [medusa.md](medusa.md).

## Kort svar

- **En kunde kan ikke bestille.** Hun kan legge plugger på brettet, og der stopper det. Kasse, betaling, ordre og kvittering finnes ikke.
- **En bonde kan gjøre alt fram til salget.** Søke om å bli bonde, fylle ut profilen, søke om et dropp, legge til sorter som mangler, sette opp droppet og åpne det. Hun kan ikke se bestillinger, for det finnes ingen.
- **Marte kan godkjenne alt i admin**, og får varsel når noe venter.
- **Designet er klart for det som er bygget på kundesiden** (forsiden, droppet, brettet), fordi det er tegnet sammen med Marte. Resten har ingen skisse. Se «Designet» nederst.

## Må være på plass før første bestilling

| Hva | Hvor det står nå |
|---|---|
| **Kasse** | Ikke bygget, ikke tegnet. Knappen på brettet er sperret, med teksten «Bestilling og betaling er ikke bygget ennå». Adresse, kontaktopplysninger, oppsummering og betaling mangler |
| **Vipps per bonde** | Ikke bygget. Hver bonde skal ha sitt eget salgssted, så nøklene må lagres trygt per bonde, og betalingen må velge nøkler etter droppet. Se «Trenger svar» |
| **Ordren knyttet til droppet og bonden** | Ikke bygget. Brettet er en handlekurv som hører til ett dropp. Når den blir en ordre, må ordren peke på droppet |
| **Frakt som fraktmåte** | Ikke bygget. Frakten står som et tall på droppet og vises på brettet. Medusa har ingen fraktmåte (0 i databasen), og uten den kan en ordre ikke fullføres |
| **Kvittering på skjerm og e-post** | Ikke bygget |
| **E-post som faktisk sendes** | Koden er der (Resend), men det finnes ingen nøkkel, og domenet er ikke satt opp. I dag skrives e-postene bare i loggen lokalt. Det gjelder også «glemt passord» |
| **Bondens bestillinger** | Ikke bygget. Bonden trenger listen over bestillinger og en pakkeliste per dropp, og statusene «pakkes» og «sendt» |
| **Kundens bestillinger** | Ikke bygget. «Min side» har bare navnet. Bestillinger og adresser mangler |
| **Vilkår, angrerett og personvern** | Finnes ikke. Bunnen av siden har bare logoen og en e-postadresse. Teksten må skrives av dere, ikke av meg. Angrerett for levende planter står som åpent spørsmål i [konsept.md](konsept.md) |
| **Hvem selgeren er** | Bygget 2026-12-20: bonden fyller ut foretak, organisasjonsnummer, adresse og e-post på profilen, og bondens side viser dem. Kassen og kvitteringen må vise det samme. Hva loven krever vist, er ikke kontrollert |
| **Betaling uten penger må stenges** | Regionen har bare Medusas «manuelle» betaling (`pp_system_default`). Med den kan en handlekurv fullføres gjennom API-et uten at noen betaler. Den må ut når Vipps er inne |
| **Startmalens sider må stenges** | `/no/store`, `/no/cart` og `/no/account` svarer fortsatt, med «Medusa Store» og gamle eksempelvarer fra søkeindeksen. `/ucp/v1` og `/.well-known/ucp` svarer også: det er startmalens grensesnitt for at KI-agenter kan handle. Ingen av delene er laget for Blomsterkollektivet |
| **Drift** | Ingenting er valgt eller satt opp: hvor Medusa, databasen og butikken skal kjøre, Redis (i dag kjører hendelsene og varslene i minnet, og Medusa advarer mot det i drift), fillager for bildene (i dag en mappe på maskinen), domene og sertifikat, hemmeligheter, sikkerhetskopi, og `NEXT_PUBLIC_BASE_URL` |
| **Det ekte droppet** | Databasen har et testdropp med tre sorter og én pakke. Det ekte Scoop-droppet (13 sorter, priser, antall, frist, tekst, bilde) må settes opp gjennom bondens sider |
| **Bildene** | Alle 26 bildene i plantebiblioteket står med rettighet «uavklart». De er Danzigers. Uten et ja kan de ikke ligge ute |

## Bør være på plass

| Hva | Hvorfor |
|---|---|
| **Endre et dropp som er lagt ut** | I dag står alt fast etter at Marte har lagt det ut. Bonden kan bare åpne og stenge. Minst antall plugger må kunne rettes, og en sort må kunne tas ut av salg. Pris og sorter bør kunne endres til droppet åpner |
| **Trekke eller rette en søknad** | Bonden kan ikke endre en søknad som venter på svar, eller et sortforslag hun har sendt |
| **Rette plantebiblioteket i admin** | Marte kan rette en sort når hun godkjenner den, og ikke etterpå. Arter og serier kan ikke rettes i det hele tatt. Lys, høyde, bruk og dyrkeråd er tomme for sørgeskabiosa, og familie, foredler og teksten om en serie kan ingen fylle ut for nye arter og serier |
| **Egen side for «fant ikke siden»** | Den som skriver feil adresse, får Next sin svarte side på engelsk |
| **E-post til dem som har bedt om beskjed** | Skjemaet «Si fra om neste dropp» lagrer adressen. Ingenting sendes |
| **Bekrefte e-postadressen ved ny konto**, og en grense for antall innloggingsforsøk | En konto kan lages med en adresse man ikke eier |
| **Merverdiavgift per bonde** | Butikken regner 25 % for alle. En bonde som ikke er registrert, skal ikke kreve avgift |
| **Avgiften til plattformen** | 200 kr og 4 % (se [blomsterbonder.md](blomsterbonder.md)) er ikke bygget |
| **Feillogg og varsling i drift** | I dag ser ingen at noe feiler uten å lese loggen |
| **Automatiske tester** | Det finnes ingen. Alt er prøvd for hånd i nettleser. Reglene for brett, rabatt og kjøp bør ha tester før det går penger gjennom dem |
| **To bønder med samme navn** | Marte har to i databasen nå: «Blomster i Byen» (har Scoop-droppet, ingen konto har tilgang) og «Blomster i byen 2» (Martes konto har tilgang). Gi kontoen tilgang til den første på siden «Bønder», og avvis den andre |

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
3. **Merverdiavgift.** Er Fjola registrert?
4. **Frakt.** Hvem frakter levende planter, hvor i landet, og til hvilken pris? Marte har snakket med Bring (2026-12-20). Hva de ble enige om, er ikke ført her.
5. **E-post.** Koden er satt opp for Resend. Det trengs en konto, en nøkkel og DNS-oppføringer på `blomsterkollektivet.no`. Pris og grenser er ikke sjekket, og en annen tjeneste kan velges: det er én liten fil å bytte. Skal `hei@blomsterkollektivet.no` være avsenderen? Adressen står i bunnen av sidene og er ikke opprettet.
6. **Drift.** Hvor skal det kjøre? Medusa Cloud er det enkleste og har søket som trengs for semantisk søk. Egen tjener er mer arbeid og gir mer kontroll. Prisene er ikke sammenlignet.
7. **Vilkår, angrerett og personvern.** Tekstene må skrives, helst lest av noen som kan forbrukerkjøp.
8. **Danziger.** Tillatelse til å selge Scoop videre til privatkunder og til å bruke bildene.
9. **Adressen til bonden.** Skal gateadressen vises på bondens side? Den lagres, men vises ikke nå, fordi den for mange er hjemmeadressen.
10. **Domenet.** `blomsterkollektivet.no` viser i dag en skisse Marte har laget av en floristtjeneste («Finn din florist», på undersidene kalt «Knopp»). Det finnes ingen tjeneste bak, så siden kan byttes ut. Den lover tilbud fra tre florister innen 48 timer og har et påmeldingsskjema, og bør derfor ikke bli liggende under navnet. `lokaleblomster.no` er også Martes og står parkert.
11. **Nyhetsbrevet.** Bygget 2026-12-20 i butikken, ikke som egen kommer-side: påmelding nederst på forsiden med valget jobb eller hobby, de fire delene som kommer i 2027, og siden «Om oss». Adressene lagres i Medusa og ses på siden «Påmeldinger» i admin. Det som mangler før noen får e-post: en tjeneste som sender, bekreftelse av adressen og en lenke for avmelding. Tekstene må godkjennes.
12. **Tjeneren.** Marte setter opp en egen tjener hos Hetzner i et eget prosjekt (`blomsterkollektivet`), med daglig backup. Planen om `nl-1` er lagt bort. Tjeneren må lages med en SSH-nøkkel fra Martes maskin, ellers kommer jeg ikke inn. Det som gjenstår etterpå: brannmur, Docker, Dockerfile for Medusa og butikken, hemmeligheter, nattlig kopi av databasen, og at domenet pekes dit i Cloudflare.

## Designet

| Side | Status |
|---|---|
| Forsiden | Tegnet med Marte (Blåtrykk), bygget |
| Droppet og brettet | Tegnet med Marte, bygget. Også på telefon |
| Plantebiblioteket, slekt og sort | Bygget i samme uttrykk. Ikke tegnet eller gått gjennom med Marte |
| Bondens side i butikken (`/bonder/<navn>`) | Ny 2026-12-20, bygget i samme uttrykk. Ikke sett av Marte |
| Logg inn, ny konto, «Min side» | Enkle skjemaer i samme uttrykk. Ingen skisse |
| Bondens sider | Grønne, mitt forslag til farger. Søknaden, sortvelgeren og profilen er nye 2026-12-20 og ikke sett av Marte |
| Admin | Medusas eget utseende. Sidene er laget for å virke, ikke for å være pene |
| Kasse, kvittering, bestillinger | Finnes ikke, verken som skisse eller side |
| Vilkår, personvern, kontakt | Finnes ikke |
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
