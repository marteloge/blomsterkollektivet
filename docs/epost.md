# E-postene

Status 2026-12-23, kveld: punkt 1 til 11 og 13 i byggelisten (del 7) er bygget. Rabattkoden sendes med én knapp for begge gruppene, ikke to som del 3 beskriver. Se «Bygget» nederst i del 7 for hva som er gjort, og hva som gjenstår. Resten av dokumentet er kartleggingen slik den ble skrevet.

Kartleggingen er skrevet av designagenten mens Marte er borte, med modellen for betaling, frister og rabattkode som grunnlag (betalingsmodellen fra hovedagenten, «Betaling, frister og rabattkode», 2026-12-23). Skissene er [`../design/blaatrykk/epost.html`](../design/blaatrykk/epost.html), med hver e-post som egen fil (`epost-*.html`).

## Oversikten: alle e-postene tegnet (2026-12-28)

`design/epostoversikt/index.html` viser hver e-post slik koden lager den, 79 i alt, med hvem den er fra, hvor svar går, emnet, det innboksen viser, og bryter for mobil og mørk modus. Den åpnes på `http://localhost:4173/epostoversikt/` (tjenesten som viser `design/`).

- **E-postene tegnes av** `apps/backend/src/scripts/epostoversikt.ts`. Scenene ligger i `apps/backend/src/scripts/epostoversikt/`, én fil per bolk, og kaller den ekte koden med testdata. Ingenting sendes: e-postene fanges idet de gis til varslene.
- **Kjøres mot en kopi** av en testdatabase, aldri mot drift. Skriptet nekter når navnet på databasen ikke inneholder `epost`. Kommandoen står øverst i skriptet. Kopien som ble brukt, er `blomsterkollektivet_epost` i den lokale Postgres, laget av `blomsterkollektivet_dropp`.
- **De tegnede e-postene er ikke i git** (`design/epostoversikt/eposter/` og `data/`), for testdataene har ekte adresser. De lages på nytt med skriptet.
- **Notatene om designet** står i `design/epostoversikt/notater.json` og vises i gult under hver e-post. De skrives for hånd.
- **Følgernes e-poster** går ikke gjennom den ekte utsendingen, som skriver status tilbake i køen. `folgere.ts` har en kopi av `lagDel` og `sendEn` fra `workflows/folging/send.ts`, og må rettes for hånd når utsendingen endres.
- **Ikke med:** prøve-e-posten en administrator sender til seg selv, og dropp med to bønder (bare navnene er annerledes).

## Nytt utseende (bygget 2026-12-28)

Marte valgte anbefalingen «D» fra designrunden (`design/runde14/anbefalingen.html`, skissene i `design/runde14/d/`). Den er bygget i det felles oppsettet, så alle e-postene har den. Der dette avsnittet og del 4 og 5 under sier ulike ting, gjelder dette.

- **Grunnmuren:** kremfarget flate (`#ffede0`) rundt et hvitt kort. «Blomsterkollektivet» står øverst som bilde i butikkens skrift, med en lys utgave i mørk modus. Titlene er Georgia i burgunder. Knappen står til venstre, også på mobil.
- **Signaturen:** en liten blå erteblomst mellom kortet og bunnteksten i alle e-postene. Den står også når bonden har egne farger.
- **Bondens farger:** flaten rundt kortet, titlene, knappen og logoen eller portrettet følger bonden, med kontrastreglene i `tema.ts`. Navnet øverst, det hvite kortet, teksten og erteblomsten er alltid våre. Teksten er alltid svart, ikke bondens farge.
- **Bonden øverst i kortet:** logoen eller portrettet, navnet og stedet. Stripen med logo og «via Blomsterkollektivet» finnes ikke lenger. Kvitteringen har ikke bonden øverst, hun står ved selgeren.
- **Portrettet** hentes fra `GET /epost/portrett/:handle` på Medusa (`apps/backend/src/lib/epost/portrett.ts`): 192 px JPEG, beskåret som på siden, bare for godkjente bønder. Bildet lages første gang det åpnes, og ligger i minnet (høyst 200). Taket er at et nytt bilde lages etter hver omstart. Oppgraderingsstien er å lage kopien når portrettet lastes opp.
- **Blomsterbildene er av.** Rettighetene til sortsbildene er ikke avklart med Danziger. Bryteren er `EPOST_BLOMSTERBILDER=1` (`apps/backend/src/lib/epost/bilder.ts`), og den er ikke satt noe sted. Med bryteren på får e-postene som selger bestemte blomster, en flate med hodene øverst i kortet (høyst 12), og e-postene om en bestilling får hodet ved hver linje. Med bryteren av spørres det ikke etter hodene.
- **Hodene må ligge som PNG.** Biblioteket har dem som WebP, som Outlook på Windows ikke viser. E-posten lenker til en PNG-kopi med samme sti under `apps/storefront/public/epost/bibliotek/`. Kopien lages for hånd når et nytt hode kommer, med kommandoen i `bilder.ts`. De 13 Scoop-hodene er laget.
- **Bildene til oppsettet** (navnet, erteblomsten og de lyse utgavene) ligger i `apps/storefront/public/epost/`.
- **Ikke sett:** ingen e-post er sett i Gmail, Outlook eller Apple Mail. I Outlook på Windows er knappen og portrettet firkantet.

## Kort sagt

- **Systemet sender 45 ulike e-poster** fra fem ulike oppsett. De nyeste (følgerne, planlagt brett) er gode. Kvitteringen er nesten god. Resten er avsnitt uten oppsett.
- **Det som må rettes før ekte betaling:** svar på kvitteringen går til oss, ikke til bonden. Kvitteringen mangler kortet, teksten om avbestilling og angrerett, rabattkoden, og «MVA» etter organisasjonsnummeret, og den viser merverdiavgift også når selgeren ikke er registrert for den. Testmerket står midt i teksten, ikke i emnet. Det finnes ingen e-post om refusjon, og bonden får ikke vite hva hun får utbetalt.
- **Betalingen trenger seks e-poster:** kvittering, kvittering for et tillegg, «sendt», refusjon, ny bestilling til bonden og utbetaling på vei. To til er små: «bestillingen gikk ikke gjennom» (bare når kunden lukket fanen) og «utbetalingen feilet». Sluttsalget får sin egen.
- **Merkevaren følger siden.** E-posten bruker merket, logoen, fargene og skriften kundene ser på bondens side. Gratis har fargeforslagene, og standardforslaget er Blomsterkollektivets eget utseende. Pro gir egne farger, som på siden, og en hilsen. Premium får senere eget avsenderdomene. Bonden velger ingenting nytt for e-posten, bortsett fra hilsenen.
- **Aldri valgfritt:** ordretabellen, selgerblokken, teksten om avbestilling og angrerett, merverdiavgiften, testmerket, emnene og bunnen med avmeldingen.

## 1. Alle e-postene i dag

Kildene: `apps/backend/src/lib/epost/**`, `src/lib/varsel.ts`, `src/modules/epost-resend/service.ts`, `src/subscribers`, `src/jobs` og `src/workflows`. Tekstene står i `src/lib/tekster/{nb,sv,da,en}.ts`, og emnene under er de norske.

Avsender:

- **K** = `EPOST_FRA`, «Blomsterkollektivet &lt;hei@blomsterkollektivet.no&gt;». Ingen svaradresse, så svar går til hei@, altså til Marte.
- **KV** = «{merke} via Blomsterkollektivet» foran adressen i `EPOST_FRA`. Ingen svaradresse.
- **IS** = `EPOST_INGEN_SVAR`, en adresse som ikke tar imot svar. E-posten sier at svar ikke kommer fram.

Art: **Kjøp** = beskjed om et kjøp eller en påmelding, kommer alltid. **Tjeneste** = noe hun selv har bedt om (passord, kobling, planlagt brett). **Mf** = markedsføring, krever samtykke og avmelding. **Intern** = til bonden eller Marte.

### Til kunden

| # | E-post | Utløser | Avsender | Emne | Art | Avmelding | Fil |
|---|---|---|---|---|---|---|---|
| 1 | Kvittering | `order.placed` (`subscribers/ordre-lagt-inn.ts`) | K | Kvittering: bestilling {nummer} fra {merke} | Kjøp | Ingen | `lib/epost/ordre.ts` `sendKvittering` |
| 2 | Kvittering for tillegg | `order.placed` på et tillegg | K | Lagt til på bestilling {nummer} fra {merke} | Kjøp | Ingen | `ordre.ts` `sendTilleggKvittering` |
| 3 | Du har alt en bestilling | Hun prøver å bestille på nytt i samme dropp (`workflows/kasse/forbered-kasse.ts`), høyst hvert tiende minutt | K | Legg til på bestillingen din i {dropp} | Tjeneste | Ingen | `ordre.ts` `sendTilleggslenke` |
| 4 | Mer er lagt til | `dropp.fylt_pa`, høyst én i døgnet per bestilling | K | Mer er lagt til i {dropp} | Mf, samtykke i kassen | Lenke til kvitteringen, ingen List-Unsubscribe | `ordre.ts` `sendMerLagtTil` |
| 5 | Stenger snart (kjøpere) | `jobs/frist-kjopere.ts`, tre dager før fristen | K | {dropp} stenger {dato} | Mf, samtykke i kassen | Som 4 | `ordre.ts` `sendStengerSnart` |
| 6 | Pakken er sendt | `ordre.sendt` | K | Pakken fra {merke} er sendt | Kjøp | Ingen | `ordre.ts` `sendPakkenErSendt` |
| 7 | Ny sendetid | `dropp.sendetid_endret` | K | Ny sendetid for {dropp} | Kjøp | Ingen | `ordre.ts` `sendNySendetid` |
| 8 | Brettet ditt venter | `dropp.apnet`, og `jobs/apne-dropp.ts` | KV | {dropp} har åpnet, brettet ditt venter | Tjeneste, én gang | «Slett brettet» | `lib/epost/planlagt-brett.ts`, `workflows/brett/planlagt-brett.ts` |
| 9 | Du er påmeldt | `workflows/pamelding/meld-pa.ts` | K | Du er påmeldt: {tittel} | Kjøp | Ingen | `lib/epost/pamelding.ts` `sendBekreftelse` |
| 10 | I morgen | `jobs/paminnelse-pamelding.ts` | K | I morgen: {tittel} | Kjøp | Ingen | `pamelding.ts` `sendPaminnelse` |
| 11 | Avlyst | `workflows/pamelding/endret-hendelse.ts` | K | Avlyst: {tittel} | Kjøp | Ingen | `pamelding.ts` `sendAvlyst` |
| 12 | Ny tid | Samme | K | Ny tid: {tittel} | Kjøp | Ingen | `pamelding.ts` `sendNyTid` |
| 13 | Bonden har meldt deg av | `workflows/pamelding/avmeld.ts` | K | Du er meldt av: {tittel} | Kjøp | Ingen | `pamelding.ts` `sendAvmeldtAvBonden` |
| 14 | Kom pluggene fint fram? | `jobs/vurdering-invitasjoner.ts`, dager etter `ordre.sendt` | K | Kom pluggene fra {merke} fint fram? | Mf (*verifiser*) | Lenke, ingen List-Unsubscribe | `lib/epost/vurdering.ts` `sendInvitasjon` |
| 15 | Hvordan ble sortene? | Samme, ved blomstring | K | Hvordan ble sortene fra {dropp}? | Mf (*verifiser*) | Som 14 | Samme |
| 16 | Svar på omtalen eller tilbakemeldingen | `workflows/vurdering/svar.ts` | K | {merke} har svart på omtalen din / Svar fra {merke} | Kjøp | Ingen | `vurdering.ts` `sendSvarTilKunden` |
| 17 | Omtalen er fjernet | `workflows/vurdering/behandle.ts` | K | Omtalen din er fjernet | Kjøp | Ingen | `vurdering.ts` `sendBehandlet` |
| 18 | Ny melding | `jobs/samtalevarsler.ts`, høyst hvert kvarter per samtale | IS | Ny melding fra {navn} | Kjøp | Ingen | `lib/epost/samtale.ts` `sendNyeMeldinger` |
| 19 | Meldingen din er sendt | `workflows/bondeside/kontakt.ts` | IS | Meldingen din til {merke} er sendt | Tjeneste | Ingen | `samtale.ts` `sendKontaktkvittering` |
| 20 | Forespørselen er sendt | `workflows/foresporsel/send.ts` | K | Forespørselen er sendt til {antall} bønder | Tjeneste | Ingen | `lib/epost/foresporsel.ts` `kvittering` |
| 21 | Bonden kan ikke | `workflows/foresporsel/status.ts` | K | {merke} kan ikke ta oppdraget | Tjeneste | Ingen | `foresporsel.ts` `avslag` |
| 22 | Nytt passord | `auth.password_reset` (`subscribers/glemt-passord.ts`), også for administratorer | K | Nytt passord til Blomsterkollektivet | Tjeneste | Ingen | `subscribers/glemt-passord.ts` |
| 23 | Koble varslene til kontoen | Første gang hun åpner `/konto/varsler` | K | Koble varslene til kontoen din | Tjeneste | Ingen | `workflows/folging/kobling.ts` |
| 46 | Logg inn med lenke | `POST /store/konto/lenke` (`workflows/konto/innlogging.ts`) | K | Logg inn hos Blomsterkollektivet | Tjeneste | Ingen | `lib/epost/innlogging.ts` |

### Til følgerne

Alle sendes av `jobs/send-varsler.ts` med reglene i `workflows/folging/send.ts` (én om dagen per bonde, stille timer 21 til 08, samlet per uke om hun vil). Alle har tekstutgave, «Velg hva du får», avmelding med ett trykk og `List-Unsubscribe`. Oppsettet er `folgingsepostHtml` i `lib/varsel.ts`.

| # | E-post | Utløser | Avsender | Emne | Art |
|---|---|---|---|---|---|
| 24 | Velkommen (bonde, plante, nyhetsbrev) | Hun følger noe (`workflows/folging/folg.ts`), sendes med en gang | KV (K for nyhetsbrevet) | Du følger nå {navn} | Tjeneste, med «Var det ikke deg?» |
| 25 | Droppet er åpent | `dropp.apnet` (`subscribers/folging-utsending.ts`) | KV | {dropp} er åpent hos {merke} | Mf |
| 26 | En plante du følger | Samme, til dem som følger en plante i droppet | KV | {plante} i et nytt dropp: {dropp} hos {merke} | Mf |
| 27 | Siste dager | `dropp.frist_snart` (`jobs/frist-snart.ts`) | KV | {antall} dager igjen: {dropp} fra {merke} | Mf |
| 28 | Nytt kurs eller dag i hagen | `hendelse.lagt_ut` | KV | Nytt kurs hos {merke}: {tittel} (fem varianter) | Mf |
| 29 | Samlet | Flere på samme dag, eller ukesamling | KV, eller K når flere bønder | Nytt fra {merke} / Uka hos Blomsterkollektivet | Mf |
| 30 | Prøve-e-post | Administrator sender en til seg selv (`workflows/folging/prove.ts`) | KV | Som den den prøver | Intern |

### Til bonden

Til kontoene som hører til bonden (`bonde.customers`), eller adressen på profilen. På bondens språk.

| # | E-post | Utløser | Avsender | Emne | Fil |
|---|---|---|---|---|---|
| 31 | Ny bestilling | `order.placed` | K | Ny bestilling i {dropp}: nr. {nummer} | `ordre.ts` `sendNyOrdreTilBonden` |
| 32 | Tillegg til en bestilling | `order.placed` på et tillegg | K | Tillegg i {dropp}: bestilling nr. {nummer} | `ordre.ts` `sendTilleggTilBonden` |
| 33 | Ny påmelding | `meld-pa.ts` | K | {navn} har meldt seg på {tittel} | `pamelding.ts` |
| 34 | Avmelding | `avmeld.ts` | K | {navn} har meldt seg av {tittel} | `pamelding.ts` |
| 35 | Ny vurdering | `workflows/vurdering/lagre-vurdering.ts` | K | {navn} har vurdert kjøpet fra {dropp} | `vurdering.ts` |
| 36 | Omtalen du meldte, er sett på | `behandle.ts` | K | Omtalen du meldte, er sett på | `vurdering.ts` |
| 37 | Ny melding | `jobs/samtalevarsler.ts` | IS | Ny melding fra {navn} | `samtale.ts` |
| 38 | Forespørsel | `workflows/foresporsel/send.ts` | IS | Forespørsel fra {navn}: {anledning} | `foresporsel.ts` `tilBonde` |
| 39 | Godkjent eller avvist som bonde | `bonde.behandlet` (`subscribers/varsle-bonde.ts`) | K | Du er godkjent som bonde / Søknaden … er ikke godkjent | `varsle-bonde.ts` |
| 40 | Sortforslaget (godkjent, avvist, rettes) | `sortforslag.behandlet` | K | Sorten {sort} er godkjent / … | `varsle-bonde.ts` |
| 41 | Droppsøknaden (godkjent, avvist, rettes, sendt tilbake, lagt ut) | `droppsoknad.behandlet`, `droppsoknad.lagt_ut` | K | Søknaden om droppet «{navn}» er godkjent / … | `varsle-bonde.ts` |

### Til Marte

| # | E-post | Utløser | Emne | Fil |
|---|---|---|---|---|
| 42 | Noe venter på godkjenning (søknad, droppsøknad, sortforslag, rettet) | Seks hendelser, også under bjella i Medusa-admin | Ny søknad om å bli bonde fra {merke} / … | `subscribers/varsle-admin.ts` |
| 43 | Omtale meldt | `workflows/vurdering/meld.ts` | Omtale meldt av {merke} | `vurdering.ts` `sendMeldtTilAdmin` |
| 44 | Samtale meldt | `samtale.ts` `sendMeldtSamtaleTilAdmin` | Samtale meldt inn: {merke} | `samtale.ts` |
| 45 | Nytt passord | Som 22, lenke til Medusa-admin | Nytt passord til Blomsterkollektivet | `glemt-passord.ts` |

### Oppsettet i dag

Det er fem oppsett, og fargene og skriftene står som konstanter i tre filer (`SANS`, `SERIF`, `BLEKK #2b2220`, `DEMPET #7a6a63`, `MERKE #5e1a2b` i `varsel.ts`, `ordre.ts` og `planlagt-brett.ts`).

| Oppsett | Brukt av | Hva det er |
|---|---|---|
| `epostHtml` i `lib/varsel.ts` | Påmelding, samtale, forespørsel, beskjedene til bonden og Marte, kobling, vurderingene til bonden | Bare avsnitt: «Hei.», tekstene, én lenke og «Blomsterkollektivet». Ingen `<html>`, ingen tabell, ingen stil, ingen forhåndstekst. Lenker står ofte som hele adresser midt i teksten |
| `ramme` i `lib/epost/ordre.ts` | E-postene om en bestilling (1 til 7, 31, 32) | Hvitt kort på 560 px på beige bunn, «Blomsterkollektivet» i burgunder øverst, tittel i Georgia, systemskrift, knapp. Ingen forhåndstekst, ingen tekstutgave, ingen bunn |
| `folgingsepostHtml` i `lib/varsel.ts` | Følgerne (24 til 30) | Som `ramme`, med forhåndstekst, avmelding øverst og nederst, «Du får denne e-posten fordi …» og tekstutgave. Det beste oppsettet i dag |
| `brettepost` i `lib/epost/planlagt-brett.ts` | Planlagt brett (8) | En kopi av `folgingsepostHtml` med lister |
| Egen HTML | Spørsmålene om vurdering (14, 15) og passordet (22) | Avsnitt med egne farger (`#5b2333`, `#666666`, som ikke finnes andre steder) |

Felles for alle: `sendEpost` i `lib/varsel.ts` sender bare emne og HTML. Den tar ikke avsendernavn, svaradresse, tekstutgave eller idempotensnøkkel, selv om `epost-resend/service.ts` kan alt det. Ingen av dem har `color-scheme` eller regler for mørk modus, og ingen har den ekstra tabellen Outlook på Windows trenger for å holde bredden. Ingen bruker bondens farger.

## 2. Funn per e-post

Alvor: **Må** rettes (lov, penger eller at kunden ikke når bonden), **Bør** rettes (forstår ikke, eller ser feil ut), **Smått**.

### Felles for alle

- **Må:** Svar går til Marte. Alt som går fra K uten svaradresse, havner i hei@ når kunden trykker Svar. For kvitteringen og påmeldingen er det det første kunden gjør. Svar skal gå til bonden (se del 4).
- **Må:** Kvitteringene sendes fra «Blomsterkollektivet» uten bondens navn, mens følgerne får «{merke} via Blomsterkollektivet». Kunden har kjøpt av bonden, og skal se det i innboksen.
- **Bør:** Fem oppsett gir fem utseender. Én kunde kan få kvitteringen i det ene, «Du er påmeldt» som rå avsnitt, og spørsmålet om vurdering i en tredje farge.
- **Bør:** Bare følgernes e-poster har tekstutgave. Uten den havner e-postene oftere i søppelposten, og skjermlesere og klokker får det verre.
- **Bør:** Ingen forhåndstekst utenom følgernes. Innboksen viser da starten på e-posten, som er «Blomsterkollektivet» eller «Hei.».
- **Bør:** Outlook på Windows leser ikke `max-width`. Kortet blir like bredt som vinduet. Trenger en tabell på 600 px rundt, bare for Outlook.
- **Bør:** Mørk modus er ikke tenkt på. Apple Mail lar e-postene stå lyse, Gmail på iPhone snur fargene selv. Det går, men burgunder blir mørkt på mørkt i tittelen der fargene snus delvis (Outlook.com).
- **Smått:** «Spør henne» (tekster om bonden) og «Svar henne» forutsetter at bonden er en kvinne. Det er husstilen i koden, men i e-poster til kunden står det på fire språk. Skriv «bonden» eller merket.

### Kvitteringen (1) og tillegget (2)

- **Må:** Kortet står ikke. En kvittering skal si hvordan det ble betalt: «598,50 kr med Visa som slutter på 0007».
- **Må:** Ingenting om avbestilling eller angrerett, bare en lenke til vilkårene. Bekreftelsen kunden får på varig medium, skal ha med at levende planter ikke har angrerett, og hva som gjelder i stedet (angrerettloven, *verifiser* paragrafen for bekreftelsen). Her: gratis avbestilling fram til fristen, deretter bindende. I sluttsalget: bindende med en gang.
- **Må:** «Rabatt» er én linje. Med rabattkoden er det to rabatter, og begge skal stå: «Mengderabatt 10 %» og «Rabattkode SLUTT20, 20 % på pluggene».
- **Må:** Organisasjonsnummeret står uten «MVA», også når selgeren er registrert for merverdiavgift. Det skal stå etter nummeret da (bokføringsforskriften kapittel 5, *verifiser* paragrafen). For aksjeselskap skal «Foretaksregisteret» også stå (foretaksregisterloven, *verifiser*). Blomster i Byen er Løge Consulting AS.
- **Må:** «Herav merverdiavgift» står alltid, med Medusas regnestykke. En bonde som ikke er registrert, kan ikke vise merverdiavgift på salget. Det trengs et felt på profilen («Registrert i Merverdiavgiftsregisteret»), og linjen står bare da. Merverdiavgift per bonde er utenfor modellen nå, men linjen må ikke vise noe som er feil.
- **Må:** Testmerket står i brødteksten i burgunder, ikke i emnet. Kunden kan tro at hun har betalt. Det skal stå først i emnet («Test: …») og som et gult felt øverst. Teksten må bli modellens: «Testbetaling. Ingen penger trekkes.» (i dag «Dette er en testbestilling. Ingen penger er trukket.», og testen er i dag den manuelle betalingen, ikke Stripes testnøkler).
- **Bør:** Fire handlinger: «Legg til flere plugger», «Skriv til», knappen «Se kvitteringen» og vilkårene. «Se kvitteringen» i en kvittering er rart. Én knapp, «Se bestillingen», og de andre som små lenker under.
- **Bør:** Toppen sier «Blomsterkollektivet», mens selgeren er bonden. Toppen skal være bondens merke.
- **Bør:** Ingen linje om hva som står på kontoutskriften. Med direkte betaling står bondens navn der, ikke vårt (*verifiser* i sandboxen). Det er den vanligste grunnen til at folk bestrider et kort.
- **Smått:** Tillegget viser to hele tabeller (det som er lagt til, og hele bestillingen). For kunden holder det med tillegget og en kort linje om hele: «Hele bestillingen: 18 plugger, 712,50 kr betalt». Bonden trenger begge.
- **Smått:** Ingen bunn som sier at dette er en kvittering som alltid kommer.

### Du har alt en bestilling (3)

- **Smått:** God. Klar grunn, én knapp, «Var det ikke deg».

### Mer er lagt til (4) og Stenger snart (5)

- **Må, når `stenger_at` kommer:** «{dropp} stenger {dato}» og «fram til droppet stenger» er feil når droppet har sluttsalg. Fristen er da ikke slutten, bare grensen for gratis avbestilling. Ny tekst: «Fristen i {dropp} er {dato}. Fram til da kan du legge til uten ny frakt, og avbestille gratis.» Det samme gjelder følgernes «Siste dager» (27): «Droppet stenger {dato}. Etter det kan du ikke bestille …» Har droppet sluttsalg, skal den si at det som er igjen, selges fram til {stenger}, og at det da er bindende.
- **Bør:** Avmeldingen er en lenke til kvitteringen, der hun trykker på en knapp. Det er riktig mot lenkeskannere, men det mangler `List-Unsubscribe`, så Gmail viser ikke sin egen knapp. Det trengs en rute som tar imot `POST` med ett trykk, som for følgerne.
- **Smått:** Emnet på 5 sier ikke hvorfor hun får den. «Siste dager for å legge til i Scoop» er klarere enn «Scoop stenger søndag 31. januar».

### Pakken er sendt (6)

- **Bør:** Sporingsnummeret er tekst, ikke en lenke. Knappen skal være «Spor pakken», til Posten eller Bring. Det krever at vi vet hvem som frakter. Et felt for fraktfirma når bonden merker sendt, eller at vi kjenner igjen formatet.
- **Bør:** Hele ordretabellen med priser står igjen. Hun trenger hva som er i pakken, ikke prisene en gang til.
- **Bør:** Ingenting om hva hun gjør hvis noe er galt med pluggene. «Ta et bilde og skriv til {merke} så snart du kan.»
- **Smått:** «Bonden har ikke lagt inn noe sporingsnummer. Spør henne …» Uten sporing skal den bare være kortere, uten å peke på bonden.

### Ny sendetid (7)

- **Smått:** God og kort. Den gamle tiden kan stå ved siden av den nye.

### Brettet ditt venter (8)

- **Smått:** God. Ett formål, én knapp, sier at den kommer én gang.

### Påmeldingen (9 til 13)

- **Bør:** Rå avsnitt («Når: …», «Hvor: …») og en hel adresse midt i teksten («skrive til {merke} fra påmeldingen din: https://…»). Skal være en faktaliste og en lenke.
- **Bør:** Svar går til Marte. «Jeg kan ikke komme likevel» er det vanligste svaret.
- **Smått:** «I morgen: {tittel}» er et godt emne. Påminnelsen kan få veibeskrivelsen som lenke (kart), når stedet har adresse.

### Spørsmålene om vurdering (14, 15)

- **Bør:** Egen HTML med egne farger, uten oppsett. Burgunder `#5b2333` er nesten, men ikke, merkefargen.
- **Bør:** Om dette er markedsføring etter markedsføringsloven § 15, er ikke avklart (*verifiser*). Avmeldingen finnes, men uten `List-Unsubscribe`.
- **Smått:** Stjernene er 44 px store lenker. Det er bra. De står som tegnet ★, som noen e-postprogram tegner som emoji. Et bilde med alt-tekst er tryggere.

### Samtalen (18, 19, 37)

- **Smått:** Klart: «Svar her», og at svar på e-posten ikke kommer fram. Meldingene står som vanlige avsnitt. En strek til venstre viser at det er sitat.

### Forespørselen (20, 21, 38)

- **Bør:** Kvitteringen til kunden går fra K, så svar havner hos Marte, mens den til bonden går fra IS. Begge bør gå fra IS, med «Skriv til {merke}» som lenker, ikke hele adresser.

### Nytt passord (22, 45) og kobling (23)

- **Bør:** Passordet er to rå avsnitt uten oppsett og uten tekstutgave. Det er e-posten folk er mest mistenksomme mot. Den bør se ut som resten.

### Beskjedene til bonden og Marte (31 til 45)

- **Må (31):** Bonden ser ikke hva hun får. Med kortbetaling skal hun se hva kunden betalte, andelen vår, Stripes gebyr og hva hun får, og at pengene kommer når hun har merket bestillingen sendt.
- **Bør (31):** Meldingen kunden skrev i kassen, står ikke i e-posten.
- **Bør (31):** Om bestillingen kan avbestilles (før fristen) eller er bindende (sluttsalg), står ikke.
- **Smått (31):** Når et dropp åpner, kan det komme mange på én dag. Senere kan hun velge én samlet e-post om dagen. Ikke nå.
- **Smått (39 til 44):** Korte og klare. Trenger bare oppsettet.

## 3. E-postene betalingen trenger

Bygget på modellen: kortet bekreftes og trekkes med en gang (`capture_method=manual`, så trekk rett etter at ordren er laget), bonden er selgeren, refusjon trekkes fra bondens saldo, og pengene utbetales når bestillingen er merket sendt.

| E-post | Til | Når | Skisse |
|---|---|---|---|
| Kvittering | Kunden | Rett etter at kortet er trukket og ordren finnes (`order.placed`) | `epost-kvittering-gratis.html`, `epost-kvittering-pro.html` |
| Kvittering for et tillegg | Kunden | Når et tillegg er betalt | Som kvitteringen, med «Lagt til nå» |
| Pakken er sendt | Kunden | `ordre.sendt` | `epost-sendt.html` |
| Refusjon | Kunden | Når en refusjon er laget (hel eller delvis) | `epost-refusjon.html` |
| Ny bestilling | Bonden | `order.placed` | `epost-ny-bestilling.html` |
| Utbetaling på vei | Bonden | Når utbetalingsjobben har laget en utbetaling | `epost-utbetaling.html` |
| Refusjon trukket | Bonden | Som refusjonen til kunden | Ingen skisse, en kort beskjed |
| Utbetalingen feilet | Bonden, og Marte under bjella | Stripe melder at utbetalingen ikke kom fram (feil kontonummer, stengt konto) | Ingen skisse |
| Bestillingen gikk ikke gjennom | Kunden | Bare når ordren skulle lages fra Stripes melding (kunden lukket fanen etter 3D Secure), og den stoppet (utsolgt, stengt). Reservasjonen på kortet er da kansellert | Ingen skisse |
| Sluttsalg med rabattkode | Kjøperne og følgerne | Når bonden trykker «Send koden» | `epost-sluttsalg.html` |

### Kvitteringen

Det som må stå, i denne rekkefølgen:

1. **Testmerket** først i emnet og som et gult felt øverst, når betalingen er i testmodus: «Testbetaling. Ingen penger trekkes.»
2. **Toppen:** bondens logo og merke, «via Blomsterkollektivet».
3. **Tittel og første linje:** «Takk for bestillingen, Kari.» «Blom i Vase har fått bestillingen din fra droppet Scoop. Pluggene er satt av til deg, og sendes i april 2027.» Formålet og det viktigste (når det kommer) står før noe annet.
4. **Hilsenen** fra bonden, bare på Pro.
5. **Faktalisten:** bestillingsnummer, dato og klokkeslett, «598,50 kr med Visa som slutter på 0007», og når det sendes.
6. **Ordretabellen:** hver sort med antall og pris per plugg, summen av pluggene, «Mengderabatt 10 %», «Rabattkode SLUTT20, 20 % på pluggene» (bare når den er brukt), frakten, «Totalt betalt», og «Herav merverdiavgift 25 %» bare når selgeren er registrert. Beløpene slik Medusa regnet dem.
7. **Avbestilling**, en egen boks. Før fristen: «Du kan avbestille gratis fram til fristen søndag 31. januar 2027 kl. 23.59. Skriv til Blom i Vase, så får du pengene tilbake innen 14 dager. Etter fristen er bestillingen bindende. Levende planter har ikke angrerett (angrerettloven § 22 b).» I sluttsalget: «Bestillingen ble gjort etter fristen, i sluttsalget. Den er bindende og kan ikke avbestilles. Levende planter har ikke angrerett (angrerettloven § 22 b).» Fasen er den da kunden betalte, lagret på ordren.
8. **Sendes til:** navn, adresse, telefon.
9. **Knappen** «Se bestillingen», og lenkene «Legg til flere plugger» (bare før fristen, eller i sluttsalget), «Skriv til {merke}» og «Vilkårene du godtok».
10. **Selgerblokken:** bonde, foretak, org.nr. (med «MVA» når registrert), adresse, e-post, og «Du har kjøpt av Blom i Vase. Blomsterkollektivet er markedsplassen, og tok imot bestillingen og betalingen for bonden. På kontoutskriften står trekket som BLOM I VASE.»
11. **Bunnen:** «Dette er kvitteringen for kjøpet ditt. Den kommer alltid, uansett hva du har valgt om e-post.», Kjøpsvilkår, Personvern.

Emne: «Kvittering for bestilling 1042 fra Blom i Vase». Forhåndstekst: «Du har betalt 598,50 kr. Scoop sendes i april 2027.»

Dette er det bokføringsforskriften kapittel 5 krever av et salgsdokument (nummer og dato, partene med navn og organisasjonsnummer, hva og hvor mye, når og hvor det leveres, vederlaget og merverdiavgiften) ([Lovdata](https://lovdata.no/dokument/SF/forskrift/2004-12-01-1558), [Altinn](https://info.altinn.no/starte-og-drive/regnskap-og-revisjon/regnskap/faktura-salgsdokumentasjon)). Stripes egen kvittering er ikke det, og skal ikke sendes: ingen `receipt_email` på betalingen, og kvitteringene av i innstillingene for bondens konto (*verifiser* at Express-kontoer ikke sender av seg selv).

### Kvittering for et tillegg

Som kvitteringen, med disse forskjellene: emnet «Kvittering for tillegg til bestilling 1042 fra Blom i Vase», tittelen «Det er lagt til på bestillingen din», ordretabellen er bare tillegget (med sin egen betaling og sitt eget kort, «Betalt nå 111,00 kr med Visa som slutter på 0007», og «Frakt 0 kr, sendes i samme pakke»), og under den en kort faktaliste for hele bestillingen (plugger, betalt til sammen, sendes). Avbestillingsboksen følger fasen da tillegget ble betalt: et tillegg i sluttsalget er bindende, selv om bestillingen før fristen kan avbestilles. Det må stå tydelig, for det er nytt.

### Pakken er sendt

Emne «Pakken fra Blom i Vase er sendt». Tittel «Pluggene er på vei». Første linje: når den ble sendt, og hvor lenge den vanligvis er underveis. Faktaliste: sendt, fraktfirma, sporingsnummer, adressen. Knappen «Spor pakken» når sporingsnummeret finnes, ellers «Se bestillingen». Det som er i pakken, uten priser. Boksen «Når pakken kommer» med det korte rådet. «Er noe galt med pluggene, ta et bilde og skriv til {merke} så snart du kan.» Hilsen på Pro.

### Refusjon

Emne med beløpet først: «Du får 99,90 kr tilbake fra Blom i Vase». Tittel «Pengene er på vei tilbake». Første linje er grunnen, valgt fra en fast liste når refusjonen lages:

| Grunn | Første linje |
|---|---|
| Kunden avbestilte | «Du avbestilte bestillingen, og Blom i Vase har betalt tilbake alt du betalte.» |
| Ikke nok av en sort | «Blom i Vase har ikke nok {sort} til alle, og har betalt tilbake det du betalte for dem. Resten av bestillingen sendes som før, {sendes}.» |
| Droppet blir ikke sendt | «Blom i Vase kan ikke sende droppet {dropp}, og har betalt tilbake alt du betalte.» |
| Annet | Bondens egen linje, høyst 200 tegn, vanlig tekst |

Faktaliste: beløpet, kortet, datoen, og «Vanligvis innen 5 til 10 virkedager» ([Stripe](https://docs.stripe.com/refunds)). Tabell over det som er refundert, med rabatten og merverdiavgiften. «Frakten refunderes ikke, for resten av bestillingen sendes.» når det er en del. Faktaliste «Bestillingen nå» når noe står igjen. Selgerblokken med «Refusjon nr. 1042-1 til bestilling nr. 1042», for refusjonen er dokumentasjonen på at salget er kreditert.

### Ny bestilling, til bonden

Alltid i Blomsterkollektivets utseende. Emne «Ny bestilling i Scoop: nr. 1042, 15 plugger». Tittel «Ny bestilling fra Kari Nordmann». Første linje: hvor mange plugger, betalt med kort, og om den kan avbestilles fram til fristen eller er bindende. Meldingen fra kunden i en boks. Bestillingen. Så «Pengene»: kunden betalte, andelen til Blomsterkollektivet (prosent av plantesalget), Stripe-gebyret, og «Du får». Gebyret er det Stripe faktisk trakk (fra betalingen etter at den er trukket), ikke et anslag. «Pengene betales ut til kontoen din når du har merket bestillingen sendt.» Adressen. Knappen «Se bestillingene i Scoop». Testmerket når det er test, med «Ingenting utbetales» i tillegg.

Tillegget til bonden (32) får det samme: hva som er nytt, pengene for tillegget, og hele pakken.

### Utbetaling på vei

Emne «Utbetaling på vei: 1 071,09 kr». Tittel «Utbetaling på vei». Faktaliste: beløpet, kontoen (siste fire), når den er på kontoen (Stripes `arrival_date`). Én linje per bestilling med det hun fikk for den, og summene: kundene betalte, refundert, andelen, Stripe-gebyret, utbetalt. «Ved refusjonen fikk du tilbake andelen vår for det som ble refundert. Stripe-gebyret kommer ikke tilbake.» når det gjelder. Knappen «Se utbetalingene». «Er ikke pengene kommet tre virkedager etter datoen over, svar på denne e-posten.» (svar går til oss).

**Utbetalingen feilet:** «Utbetalingen på 1 071,09 kr kom ikke fram», hva Stripe sa, og knappen til der hun retter kontoen. Pengene står trygt hos Stripe til da.

### Det som ikke trengs

| E-post | Hvorfor ikke |
|---|---|
| Stripes egen kvittering | Er ikke salgsdokumentasjon, og to kvitteringer forvirrer. Vår har alt |
| «Ordren er mottatt» og så «Betalingen er trukket» | Kortet trekkes med en gang. Én kvittering |
| «Betalingen feilet» i vanlige tilfeller | Kunden ser feilen i kassen, og ingenting er trukket. Bare når fanen var lukket, se «Bestillingen gikk ikke gjennom» |
| Faktura | Kvitteringen er salgsdokumentet |
| «Avbestilling bekreftet» | Avbestillingsknappen bygges ikke nå. En avbestilling blir en refusjon, og refusjonen sier det |
| «Utbetalingen er kommet fram» | «På vei» med datoen er nok. Feiler den, kommer «feilet» |
| E-post om betaling til medbønder | Medbønder gjøres opp utenom |
| Påminnelse om at fristen for gratis avbestilling nærmer seg | Det er «Stenger snart» (5), som allerede går til dem som sa ja. Uten samtykke er det markedsføring |
| Stripes e-poster til bonden om kontoen | Stripe ber selv om det som mangler (*verifiser*). Admin viser det i tillegg |

### Sluttsalget: rabattkoden på e-post

To varianter av samme e-post (`epost-sluttsalg.html`):

- **Til dem som har bestilt i droppet:** emne «20 % på restene i Scoop, for deg som har bestilt». Overlinje «Sluttsalg i Scoop», tittel «20 % på pluggene som er igjen». «Fristen i Scoop er ute, og Blom i Vase har noen plugger igjen. Du som har bestilt, får 20 % på dem. Det du legger til, sendes sammen med bestilling nr. 1042, uten ny frakt.» Hilsen på Pro. Kodeboksen: «SLUTT20», «20 % på pluggene, i tillegg til mengderabatten. Ikke på ferdige pakker eller frakt.» Sortene som er igjen, med bilde, antall og prisen med koden. «Gjelder til søndag 14. februar 2027 kl. 23.59» (`stenger_at`) og «Det du kjøper i sluttsalget, kan ikke avbestilles». Knappen «Legg til med koden» (lenken til tillegget, med koden). Bunnen: «Du får denne e-posten fordi du har bestilt i Scoop, og sa ja til e-post om droppet da du bestilte.» og «Slå av e-post om Scoop».
- **Til følgerne** (bare når koden gjelder alle): emne «Sluttsalg i Scoop hos Blom i Vase: 20 % med koden SLUTT20». Første linje uten bestillingen: «Fristen i Scoop er ute, og Blom i Vase selger det som er igjen. Med koden får du 20 % på pluggene.» Frakt som vanlig. Knappen «Bestill med koden» (`…/dropp/scoop?kode=SLUTT20`). Bunnen og avmeldingen er følgernes.

**Når den er lov å sende.** Rabattkoden er markedsføring. Markedsføringsloven § 15 krever samtykke på forhånd for e-post med markedsføring til forbrukere. Unntaket for eksisterende kundeforhold (samme selger, lignende varer, og en enkel mulighet til å si nei da adressen ble samlet inn) ville passet på dem som har bestilt, men Marte bestemte 2026-12-23 at vi ikke bruker det, og spør heller ([folg-og-varsler.md](folg-og-varsler.md), [kasse.md](kasse.md), «E-post til dem som har bestilt»; [Forbrukertilsynet](https://www.forbrukertilsynet.no/lov-og-rett/veiledninger-og-retningslinjer/forbrukertilsynets-veiledning-markedsforing-via-e-post-sms-o-l)). `kjopervarsel` begrunner sine to e-poster med avkryssingen i kassen, og den samme skal gjelde her. Reglene:

1. **Bare i sluttsalget:** etter `frist_at`, før `stenger_at`, og bare mens koden ikke er stoppet. Det er da koden virker.
2. **Kjøperne:** bare de med `droppvarsel = true`, en betalt bestilling som ikke er pakket, og (når koden er `kjopere`) lagt inn før koden ble laget. Det er de samme reglene som `lesKjopereSomKanLeggeTil` i `lib/kjopervarsel.ts`, pluss tidspunktet.
3. **Samtykket må dekke det.** I dag spør kassen: «Vil du ha e-post hvis bonden legger til mer i dette droppet, og før det stenger?» Rabatt på rester er ikke nevnt. Ny tekst, før første ekte bestilling: «Vil du ha e-post om dette droppet? Når bonden legger til mer, før fristen, og om det blir rabatt på det som er igjen etter fristen. Da kan du legge til uten ny frakt.» Hvilken tekst hun så, lagres på ordren, og e-posten går bare til dem som så den nye.
4. **Følgerne:** bare når koden gjelder alle, bare de som følger bonden med «Nye dropp» på, og ikke de som har bestilt i droppet. Valget heter i dag «Nye dropp» med linjen «Når {navn} åpner et dropp». Ny linje: «Når {navn} åpner et dropp, eller selger det som er igjen». Samtykket lagres med den nye teksten. Grensen på én e-post om dagen per bonde og stille timer gjelder som for de andre.
5. **Én gang per kode og gruppe.** Bonden trykker «Send koden til dem som har bestilt (23)» og «Send koden til følgerne (140)» i droppet i admin. Tallene står på knappene. Er det mindre enn ett døgn til `stenger_at`, sier admin fra.
6. **Gratis på alle nivåer.** Det er en fast e-post som hjelper bonden å selge, og andelen vår følger salget. Pro gir hilsenen.

## 4. Bondens merkevare i e-postene

Martes spørsmål: skal Pro og Premium kunne utforme e-postene noe selv og følge sin egen merkevare, og sendes det som Blomsterkollektivet på Gratis?

### Modellen

**E-posten ser ut som siden hennes, slik kundene ser den.** Det er én regel, og bonden trenger ingen nye innstillinger. Fargene, merket, logoen og skriften er de fra «Siden din» (`bondeside.utseende` og `bondeside.topp`), gjennom `sideForNiva` i `apps/backend/src/lib/niva.ts`, som allerede gjør egne farger om til nærmeste forslag når hun ikke har Pro.

| | Gratis | Pro | Premium |
|---|---|---|---|
| Fargene | Fargeforslaget hun har valgt (ett av åtte). Standardforslaget, burgunder, er Blomsterkollektivets eget utseende | Egne farger, som på siden, med kontrasten rettet | Som Pro |
| Merket og logoen i toppen | Ja | Ja | Ja |
| Skriften i titlene | Serif eller sans, etter skriftvalget på siden | Som Gratis | Som Gratis |
| Avsender | «{merke} via Blomsterkollektivet» &lt;hei@blomsterkollektivet.no&gt; | Som Gratis | Som Gratis. Senere: fra sitt eget domene |
| Svar går til | Ingen. «Skriv til {merke}» på nettsiden | Som Gratis | Som Gratis |
| Hilsen | Nei | Én hilsen hver til kvitteringen, «Pakken er sendt» og sluttsalget, og en signatur | Som Pro |
| Sluttsalg med rabattkode | Ja | Ja | Ja |
| Egne e-poster til følgerne | Nei | Ja: emne, tittel, tekst, ett bilde, én knapp. Høyst to i måneden | Som Pro |

Hva som er forbedret fra utgangspunktet:

- **Gratis får fargeforslaget, ikke bare Blomsterkollektivets utseende.** Fargeforslagene er gratis på siden (regel 1 i [prismodell.md](prismodell.md)), og de åtte er laget med god kontrast, så de trenger ingen kontroll. En kunde som går fra e-posten til siden, kjenner den igjen. Den som ikke har valgt noe, har standardforslaget, og da er e-posten Blomsterkollektivets. Det Marte foreslo, er altså standarden, og regelen er den samme for alle nivåer.
- **Egne e-poster til følgerne er Pro, ikke Premium.** Det står allerede slik i [prismodell.md](prismodell.md) og i `FUNKSJONER` i `lib/niva.ts` (`egne_eposter: "pro"`). Et nyhetsbrev er det Pro-bonden ellers ville betalt Mailchimp for (rundt 1 700 kr i året), og det er den tydeligste grunnen til å kjøpe Pro. Premium er API og MCP, og senere eget avsenderdomene.
- **Hilsenen er tre faste felt og en signatur, ikke en per e-post.** Kvitteringen, «sendt» og sluttsalget er de tre kunden leser som fra bonden. Resten er beskjeder.

### Det bonden kan endre, og det hun ikke kan

Kan endre (Pro): hilsenen til kvitteringen, til «Pakken er sendt» og til sluttsalget, høyst 300 tegn hver, og signaturen, høyst 60 tegn. Vanlig tekst, ingen lenker, ingen bilder, ingen HTML. Alt escapes. Står den tom, står ingenting.

Kan ikke endre, på noe nivå: emnene, titlene og knappetekstene (kundene skal kjenne igjen en kvittering, og e-postprogrammene skal ikke tro det er reklame), ordretabellen, selgerblokken, avbestillingsboksen og angreretten, merverdiavgiften, testmerket, bunnen med «Du får denne e-posten fordi …» og avmeldingen, og avsenderadressen.

### Kontrast

Fargene på siden kontrolleres ikke i dag («Fargene er hennes valg, og de sjekkes ikke», `apps/storefront/src/modules/bk/siden/tema.ts`). I e-posten må de være lesbare, for en kvittering må kunne leses. Regelen regnes ut når e-posten lages, og bonden ser resultatet i forhåndsvisningen. Ingenting av det hun har valgt, endres på siden.

- **Kortet er alltid hvitt** (`#ffffff`). Bondens `kort` brukes ikke, for en mørk flate gir problemer i mørk modus og med utskrift.
- **Teksten** er alltid vår, svart, fra 2026-12-28. Før var den bondens `blekk` når kontrasten mot hvitt var minst 7:1.
- **Titlene** er bondens `tittel` når kontrasten mot hvitt er minst 3:1 (store bokstaver), ellers blandes fargen med svart til den er det.
- **Knappen** har bondens `knapp`. Teksten på knappen er hvit når den gir minst 4,5:1, ellers blekket. I skissen gir den lyse rosa knappen 1,9:1 med hvitt, og 8,5:1 med blekket.
- **Lenkene** er `knapp` når den gir 4,5:1 mot hvitt, ellers `tittel`, ellers blekket. Lenkene er alltid understreket.
- **Flaten rundt kortet** har bondens `bunn`. Fra 2026-12-28 står «Blomsterkollektivet» øverst, og bonden står øverst i kortet.
- **Den dempede teksten** er blekket blandet med hvitt, men aldri under 4,5:1.

Kontrasten regnes som i WCAG 2 (relativ luminans). Det er en funksjon på noen linjer.

### Skrift

Nettskrifter virker i Apple Mail og iOS Mail, men ikke i Gmail eller Outlook på Windows, som er de fleste. Å hente dem fra Google Fonts viser også Google hvem som åpner e-posten. Derfor ingen nettskrifter i e-post:

- Skriftvalget «klassisk», «myk» og «lett» (Gloock, Fraunces, Instrument Serif på siden) blir Georgia i titlene.
- «moderne» (Bricolage Grotesque) blir systemskriften, halvfet, i titlene.
- Brødteksten er alltid systemskriften (`-apple-system, Segoe UI, Roboto, Helvetica, Arial`). Outlook på Windows får Arial.

### Mørk modus

- `color-scheme: light dark` og et lite stilark med `@media (prefers-color-scheme: dark)`. Apple Mail, iOS Mail og Outlook for Mac bruker det: mørk bunn (`#161312`), mørkt kort (`#211d1b`), lys tekst, og bondens farger lysnet til minst 4,5:1 mot det mørke kortet (titler og lenker) og 3:1 (knappen). Mørkverdiene regnes ut sammen med de lyse.
- Outlook.com leser bare tekstfargene (`[data-ogsc]`). Gmail på telefon snur fargene selv, og det kan vi ikke styre. Derfor ingen tekst i bilder, og ingen farger som bare virker på hvitt.
- **Logoen** står på en hvit, rund flate. En mørk logo på gjennomsiktig bunn forsvinner ellers i mørk modus. Alt-teksten er tom, for merket står som tekst ved siden av.

### Uten bilder

Alt som betyr noe, er tekst. Logoen og sortsbildene i sluttsalget kan mangle uten at noe blir borte. Bilder har faste mål, så oppsettet ikke hopper.

### Avsendernavn og svaradresse

- **Avsender:** «{merke} via Blomsterkollektivet» &lt;hei@blomsterkollektivet.no&gt; i alt kunden får om ett kjøp, én påmelding eller én bonde. Det finnes allerede som `epost.folg.fra` på fire språk. Adressen er alltid vår, for SPF, DKIM og DMARC gjelder vårt domene.
- **E-post er enveis (Marte 2026-12-28).** Ingen e-post har svaradresse til bonden, uansett nivå. Bunnen sier «Svarer du på denne e-posten, kommer svaret ikke fram.», med lenken «Skriv til {merke}».
  - **Lenken går til** samtalen på bestillingen når e-posten har en bestilling, til påmeldingen når den har en påmelding, og ellers til kontaktskjemaet på bondens side (`/bonde/<handle>#kontakt`). Har bonden skjult kontaktdelen, står bare setningen.
  - **Bondens e-post står fortsatt i selgerblokken på kvitteringen,** fordi selgeren skal kunne nås.
  - **Svar som likevel sendes:** e-postene går fra `EPOST_INGEN_SVAR` når den er satt. Er den ikke satt, går de fra `hei@`, og svar havner hos Marte. Slik er det på tjeneren nå, og slik bør det være så lenge det er få svar, så ingen forsvinner.
  - **Før 2026-12-28** gikk svar til e-posten på bondens profil.
- **Samtalene** går fortsatt fra `EPOST_INGEN_SVAR`, med «Svar her».
- **Til bonden og til Marte:** «Blomsterkollektivet», svar til oss.
- **Premium, senere:** eget avsenderdomene («Blom i Vase &lt;post@blomivase.no&gt;»). Krever at domenet hennes legges inn hos Resend med DKIM, og at vi følger med på at det virker. Ikke nå.

### Hvor i admin

- **«Siden din» (`/admin/siden`), Utseende:** fargene, skriften og logoen hun allerede velger, med én linje under: «E-postene til kundene dine bruker de samme fargene.» Ingen ny innstilling.
- **Ny side «E-poster» (`/admin/eposter`):** e-postene kundene får fra henne, med forhåndsvisning i hennes farger, avsenderen, og «Send en prøve til meg». På Pro: feltene for hilsenene og signaturen. Uten Pro: feltene låst, med Pro-merket, som på siden. Er en farge rettet for kontrast, står det: «Knappen får mørk tekst, fordi hvit tekst blir for svak på denne fargen.»
- **Droppet (`/admin/dropp/[id]`), Sluttsalg:** koden, og knappene som sender den.
- **Egne e-poster til følgerne (Pro):** egen fane på `/admin/eposter`, når de bygges.

## 5. Ett felles oppsett

Alle e-postene bygges av de samme klossene, i én fil (`apps/backend/src/lib/epost/oppsett.ts`), og alle tar et tema. Hver kloss gir både HTML og tekstutgaven, så tekstutgaven aldri kan bli glemt. Skissene viser klossene med en kommentar ved hver.

| Kloss | Hva | Kan bonden endre? |
|---|---|---|
| `dokument` | `<!doctype>`, `lang`, `color-scheme`, stilarket for mobil og mørk modus, forhåndsteksten, bunnflaten, tabellen på 600 px for Outlook | Nei |
| `testmerke` | Gult felt øverst: «Testbetaling. Ingen penger trekkes.» Settes av betalingen, ikke av e-posten | Nei |
| `topp` | Bonden øverst i kortet: logoen eller portrettet, navnet og stedet. Uten bonde: ingenting | Gjennom siden |
| `tittel` | Overlinje (dempet, liten) og tittelen | Nei |
| `tekst` | Avsnitt. Bare tekst som escapes, med enkle lenker | Nei |
| `hilsen` | Bondens hilsen og signatur, med en strek til venstre | Pro, teksten |
| `fakta` | To kolonner: navn og verdi | Nei |
| `ordretabell` | Linjer (navn, antall og pris under, beløp til høyre, valgfritt bilde), summer, total med tykk strek, merverdiavgift, merknad | Nei |
| `boks` | Viktig tekst i en lys boks: avbestilling, råd, kundens melding | Nei |
| `kodeboks` | Rabattkoden, stor og med stiplet kant | Nei |
| `knapp` | Én per e-post. Tabell med bakgrunn, så den virker i Outlook | Nei |
| `lenker` | Små lenker på én linje under knappen | Nei |
| `selger` | Bonde, foretak, org.nr., adresse, e-post, og linjen om markedsplassen | Nei, fra profilen |
| `bunn` | Hvorfor hun får e-posten, avmeldingen (bare markedsføring), vilkår og personvern, «Blomsterkollektivet, markedsplassen for blomsterbønder» | Nei |

**Temaet** er det eneste som skiller e-postene fra hverandre:

```ts
type Eposttema = {
  merke: string | null          // null: Blomsterkollektivet selv
  logo: string | null           // adressen til logoen fra «Siden din»
  skrift: "serif" | "sans"      // fra skriftvalget
  bunn: string                  // flaten rundt kortet og toppen
  tittel: string                // titler og merket, minst 3:1 mot hvitt
  blekk: string                 // brødtekst, minst 7:1
  dempet: string                // smått, minst 4,5:1
  knapp: string                 // knappens bakgrunn
  knapptekst: string            // hvit eller blekket, minst 4,5:1 mot knappen
  lenke: string                 // minst 4,5:1 mot hvitt
  linje: string                 // streker
  mork: { tittel: string; knapp: string; knapptekst: string; lenke: string; topp: string }
}
```

`epostTema(side, niva)` lager det av `sideForNiva` og kontrastreglene. `KOLLEKTIVET` er temaet med burgunder, til e-postene fra oss. Skrift og farger står ett sted, ikke i tre filer som i dag.

`sendEpost` i `lib/varsel.ts` får de feltene `epost-resend` allerede tar imot: `avsendernavn`, `svarTil`, `tekst`, `headers` og `nokkel`.

## 6. Skissene

| Fil | Hva |
|---|---|
| [`epost.html`](../design/blaatrykk/epost.html) | Oversikten: nivåene, «Kan aldri endres», og hver e-post med avsender, svaradresse, emne og forhåndstekst, i 600 px og på mobil (375 px) ved siden av hverandre. Bryterne «Mørk modus» og «Bilder av» slår på reglene for mørk modus i e-postene og tar bort bildene |
| `epost-kvittering-gratis.html` | Kvitteringen, Gratis, i testmodus. Fargeforslaget Skog |
| `epost-kvittering-pro.html` | Den samme kvitteringen på Pro: egne farger (lys rosa knapp, som gir mørk knappetekst), hilsen |
| `epost-sendt.html` | Pakken er sendt, Gratis |
| `epost-refusjon.html` | Refusjon for en del av bestillingen, Gratis |
| `epost-ny-bestilling.html` | Ny bestilling til bonden, Blomsterkollektivets utseende, testmodus |
| `epost-utbetaling.html` | Utbetaling på vei, til bonden |
| `epost-sluttsalg.html` | Sluttsalg med rabattkode til en som har bestilt, Pro med hilsen |
| `epost-bilder/` | Logoen (laget for skissen) og fire sortsbilder som JPG, for WebP vises ikke i Outlook |

Skissene er ekte e-post-HTML: tabeller, stilene inline, 600 px, et lite stilark bare for smal skjerm og mørk modus, og en tabell for Outlook i betingede kommentarer. Den største er 23 kB, godt under grensen der Gmail kutter e-posten (102 kB). Ekte i skissene: Blom i Vase, foretaket, organisasjonsnummeret og adressen (fra Enhetsregisteret, se [README.md](README.md) 2026-12-23), sortene i Scoop, Stripes gebyr og andelen på Gratis. Funnet på: kunden, beløpene og prisen per plugg, datoene, sporingsnummeret, bondens e-postadresse, logoen, hilsenene og de egne fargene.

**Sett i Chromium (Playwright), 2026-12-23:**

- `epost.html` på 1440 × 900: Gratis og Pro står ved siden av hverandre (2 × 600 px), mobilutgavene under. Hver e-post har rammen med avsender og emne. Ingen rulling sidelengs (bredden er 1440).
- `epost.html` på 390 × 844: bare mobilutgavene, i hele bredden (358 px). Ingen rulling sidelengs (bredden er 390). Bryterne ligger i to rader.
- Hver e-post alene på 680 px og 375 px: på 375 px er det ingen rulling sidelengs i noen av dem. Beløpene brytes ikke («20 %», «598,50 kr» og «nr. 1042» står samlet). Faktalisten og ordretabellen holder to kolonner.
- Mørk modus (`prefers-color-scheme: dark`) på kvitteringen på Pro og «Ny bestilling»: mørk bunn og kort, lys tekst, rosa og burgunder lysnet. Knappen beholder den lyse rosa fargen med mørk tekst. Logoen syns på den hvite flaten.
- Bilder av: sluttsalget og kvitteringen kan leses uten bilder. Chromium viser et tomt bildeikon der bildet skulle vært. Gmail viser ingenting.
- Ikke sett: Outlook på Windows, Gmail og Apple Mail selv. Skissene bør sendes gjennom Litmus eller Email on Acid før malene bygges (*verifiser*).

## 7. Det som bør bygges, i rekkefølge

Filene er under `apps/`. Ingenting av dette er endret.

**Før ekte betaling**

1. **Felles oppsett og tema.** Klossene, temaet og kontrastreglene, med tekstutgave. Flytt e-postene om en bestilling over først. `apps/backend/src/lib/epost/oppsett.ts` (ny), `apps/backend/src/lib/epost/tema.ts` (ny), `apps/backend/src/lib/epost/ordre.ts`, `apps/backend/src/lib/varsel.ts` (`sendEpost` tar avsendernavn, svaradresse, tekst, felt og nøkkel), `apps/backend/src/lib/niva.ts` (`sideForNiva` brukes av temaet).
2. **Kvitteringen som holder.** Kortet (merke og siste fire, fra betalingen, lagret på ordren), fasen da kunden betalte, rabattkoden som egen linje, avbestillingsboksen etter fasen, «MVA» og merverdiavgiften bare når bonden er registrert, testmerket i emnet og øverst etter `stripeErTest`, avsender «{merke} via Blomsterkollektivet» og svar til bonden. `apps/backend/src/lib/epost/ordre.ts`, `apps/backend/src/lib/kassevisning.ts` (betaling, fase, rabattkode), `apps/backend/src/lib/stripe.ts` (ingen `receipt_email`, kortet og gebyret på ordren), `apps/backend/src/modules/bonde/models/bonde.ts` (`mva_registrert`, med migrering), `apps/storefront/src/app/(butikk)/(bonde)/admin/profil/page.tsx` (feltet), `apps/backend/src/lib/tekster/{nb,sv,da,en}.ts`.
3. **Ny bestilling til bonden med pengene og kundens melding.** `apps/backend/src/lib/epost/ordre.ts` (`sendNyOrdreTilBonden`, `sendTilleggTilBonden`), `apps/backend/src/lib/kassevisning.ts`, tekstene.
4. **Refusjonen**, til kunden og til bonden, med de faste grunnene. `apps/backend/src/subscribers/ordre-refundert.ts` (ny), `apps/backend/src/lib/epost/ordre.ts` (`sendRefusjon`, `sendRefusjonTilBonden`), tekstene. Grunnen må velges der refusjonen lages.
5. **Utbetaling på vei og utbetalingen feilet.** `apps/backend/src/lib/epost/utbetaling.ts` (ny), jobben som betaler ut (`apps/backend/src/jobs/utbetal-alle.ts`, og utbetalingen i `apps/backend/src/workflows/betaling/utbetal.ts`), og Stripes melding om feilet utbetaling der webhooken tas imot. Siden `/admin/utbetalinger` som knappen går til: `apps/storefront/src/app/(butikk)/(bonde)/admin/utbetalinger/page.tsx` (ny).
6. **Bestillingen gikk ikke gjennom**, bare fra webhooken. Der ordren lages fra Stripes melding (`apps/backend/src/lib/stripe.ts` og ruten for webhooken), `apps/backend/src/lib/epost/ordre.ts`.
7. **Tekstene som blir feil med `stenger_at`:** «Stenger snart» og følgernes «Siste dager». `apps/backend/src/lib/epost/ordre.ts` (`sendStengerSnart`), `apps/backend/src/lib/varsel.ts` (`fristSnartDel`), `apps/backend/src/lib/tekster/{nb,sv,da,en}.ts`, `apps/storefront/src/i18n/meldinger/{nb,sv,da,en}/folg.json` (`sisteDagerLinje`).

**Sluttsalget**

8. **Samtykket i kassen og valget for følgerne får de nye tekstene**, og versjonen lagres. `apps/storefront/src/i18n/meldinger/{nb,sv,da,en}/kasse.json` (`varsel`, `varsel.av`), `apps/storefront/src/i18n/meldinger/{nb,sv,da,en}/folg.json` (`nyeDroppLinje`), og der samtykket lagres (`ordre.metadata`, og `samtykke` i `apps/backend/src/modules/folging`).
9. **E-posten med rabattkoden**, begge variantene, og knappen i droppet (bygget som én knapp for begge gruppene). `apps/backend/src/workflows/dropp/send-rabattkode.ts` (ny), `apps/backend/src/lib/epost/sluttsalg.ts` (ny), `apps/backend/src/lib/kjopervarsel.ts` (kjøperne før koden), en ny utsendingstype i `apps/backend/src/modules/folging/models/felles.ts` og `apps/backend/src/workflows/folging/utsending.ts`, ruten `apps/backend/src/api/store/bonde/dropp/[handle]/rabattkode/send/route.ts` (ny), og `apps/storefront/src/app/(butikk)/(bonde)/admin/dropp/[id]/page.tsx`.
10. **Ett trykk for å slå av e-post om droppet** (`List-Unsubscribe` på 4, 5 og sluttsalget). `apps/backend/src/api/varsler/av/[nokkel]/route.ts` som mønster, en ny rute for bestillingen, og `apps/backend/src/lib/epost/ordre.ts`.

**Merkevaren**

11. **Bondens tema og avsender i alt kunden får om én bonde:** e-postene om en bestilling, påmeldingen, vurderingene, følgernes og planlagt brett. `apps/backend/src/lib/epost/*.ts`, `apps/backend/src/lib/varsel.ts` (`folgingsepostHtml`), `apps/backend/src/workflows/folging/send.ts`, `apps/backend/src/workflows/brett/planlagt-brett.ts`.
12. **Hilsenen på Pro og siden «E-poster».** `apps/backend/src/modules/bonde/models/bondeside.ts` (feltet `eposter`, med migrering), `apps/backend/src/workflows/bondeside/skjema.ts` (`eposterSkjema`), `apps/backend/src/lib/niva.ts` (hilsenen bare med Pro), ruten for å lagre og for prøve-e-posten (`apps/backend/src/workflows/folging/prove.ts` som mønster), `apps/storefront/src/app/(butikk)/(bonde)/admin/eposter/page.tsx` (ny), `apps/storefront/src/modules/bk/eposter/` (ny), og linjen under Utseende i `apps/storefront/src/modules/bk/siden/rediger-utseende.tsx`.

**Resten**

13. **Alle de andre e-postene over på oppsettet**, med tekstutgave: påmeldingen, vurderingene, samtalen, forespørselen, passordet, koblingen og beskjedene til bonden og Marte. `apps/backend/src/lib/epost/{pamelding,vurdering,samtale,foresporsel}.ts`, `apps/backend/src/subscribers/{glemt-passord,varsle-admin,varsle-bonde}.ts`, `apps/backend/src/workflows/folging/kobling.ts`. Slett `epostHtml` når ingen bruker den.
14. **Egne e-poster til følgerne (Pro).** Egen bolk. Ny utsendingstype, redigering med forhåndsvisning, grensen på to i måneden, og samme avmelding.
15. **Eget avsenderdomene (Premium).** Senere.

### Bygget (2026-12-23)

- **Oppsettet og temaet** (punkt 1): klossene i `apps/backend/src/lib/epost/oppsett.ts`, temaet og kontrastreglene i `tema.ts`, med enhetstester (`src/lib/__tests__/eposttema.unit.spec.ts`). `sendEpost` i `lib/varsel.ts` tar avsendernavn, svaradresse, tekstutgave, felt og nøkkel. Ingen e-post har egne farger lenger.
- **Alle e-postene er på oppsettet**, med tekstutgave og forhåndstekst: bestillingene (`lib/epost/ordre.ts`), påmeldingen, vurderingene, samtalen, forespørselen, passordet, koblingen, følgernes, planlagt brett, beskjedene til bonden og Marte, og utbetalingen (`lib/epost/utbetaling.ts`). Det kunden får om én bonde, har bondens tema og går fra «{merke} via Blomsterkollektivet» med svar til bonden (punkt 11).
- **Kvitteringen** (punkt 2): kortet per betaling, mengderabatten og rabattkoden på hver sin linje, avbestillingsboksen etter fasen da kunden betalte (lagret på ordren som `metadata.fase` og `metadata.frist_at`), selgerblokken og testmerket i emnet og øverst. Tillegget har sin egen kvittering med sitt eget kort. Kvitteringssiden viser kortet for hvert tillegg.
- **Merverdiavgiften** bare når bonden er registrert (`bonde.mva_registrert`, i profilen og i selgeren på ordren): i kvitteringen, på kvitteringssiden, i kassen og brettet, og «MVA» etter organisasjonsnummeret. Ordre fra før feltet fantes, bruker det bonden har nå.
- **Ny bestilling til bonden** (punkt 3) med kundens melding og pengene: det kunden betalte, andelen vår fra betalingen, og Stripes gebyr som sats, ikke som tall.
- **Refusjonen** (punkt 4) til kunden og til bonden. De faste grunnene er ikke bygget: refusjonen lages i Medusa-admin, som ikke spør om grunn.
- **Utbetalingen** (punkt 5): «Utbetaling på vei», «Utbetalingen kom ikke fram» og «Du kan nå ta imot betaling».
- **Bestillingen gikk ikke gjennom** (punkt 6), fra webhooken, én gang per betaling.
- **Tekstene med `stenger_at`** (punkt 7): «Stenger snart» sier også at kunden kan avbestille gratis til fristen.
- **Ett trykk for å slå av e-post om droppet** (punkt 10) i «Mer er lagt til», «Stenger snart» og e-posten med rabattkoden: lenken nederst og `List-Unsubscribe` går til `/varsler/bestilling/:nokkel` (`avmeldingForKjoper` i `lib/kjopervarsel.ts`).
- **Send koden** (punkt 8 og 9): bonden har én knapp, «Send koden», i kortet «Sluttsalg og rabattkode» i droppet (`apps/storefront/src/modules/bk/bonde/sluttsalg.tsx`). Kortet viser hvor mange som får den i hver gruppe (bare antall), spør før det sender, og viser etterpå når den ble sendt og til hvor mange. Ett trykk sender til begge gruppene: kjøperne med en gang, fra bonden, med lenken som legger til på bestillingen med koden, og følgerne gjennom utsendingene, med grensen på én e-post om dagen og stille timer (`apps/backend/src/workflows/dropp/send-rabattkode.ts`, e-posten i `lib/epost/sluttsalg.ts`). Hver gruppe får samme kode én gang. Kjøpere får den bare med samtykket fra kassen i den versjonen som nevner sluttsalget (`metadata.droppvarsel_versjon`), og følgere bare med samtykket til «Nye dropp» i den nye teksten (`lib/kjopervarsel.ts`). Avmelding med ett trykk som over. E-posten har ingen plantebilder, fordi bildene er WebP, som Outlook ikke viser.

**Gjenstår:** hilsenen på Pro og siden «E-poster» (punkt 12), egne e-poster til følgerne (punkt 14), eget avsenderdomene (punkt 15), grunnene ved refusjon, fraktfirma og «Spor pakken», og linjen om hva som står på kontoutskriften. Ingen av e-postene er sett i Outlook, Gmail eller Apple Mail.

## Å sjekke

- Paragrafene for «MVA» etter organisasjonsnummeret, «Foretaksregisteret» for aksjeselskap, og bekreftelsen på varig medium etter angrerettloven. Bør leses av en regnskapsfører eller jurist sammen med [vilkar.md](vilkar.md).
- Om spørsmålene om vurdering er markedsføring.
- At bondens navn står på kontoutskriften med direkte betaling, og at Express-kontoer ikke sender Stripes egne kvitteringer.
- Skissene i Outlook på Windows, Gmail (nett og telefon) og Apple Mail, gjennom et testverktøy.
- Kassen skriver «Testbetaling. Ingen penger er trukket.» i skissen `kasse-kvittering.html`, modellen sier «Ingen penger trekkes.». Én tekst bør brukes i kassen, kvitteringen og e-postene.
