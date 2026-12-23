# Sidekart og adresser

Forslag 2026-12-20. Delvis bygget 2026-12-21: bondens side på `/bonde/<bonde>`, listen `/bonde`, admin på `/admin`, `/dropp` med alle droppene, `/for-bonder`, og alle de nye sidene i tabellen under. Droppet ligger under bonden, på `/bonde/<bonde>/dropp/<dropp>`, fra 2026-12-22.

Marte vil at bøndene skal markedsføre droppene sine selv, og at hver bonde skal ha en åpen side med blomstene hun dyrker, droppene, hendelsene og hvem hun er. Lenken bonden deler, er derfor bondens egen side, ikke forsiden. Skissen er [`../design/blaatrykk/bonde.html`](../design/blaatrykk/bonde.html), se [design.md](design.md), «Bondens side».

## Prinsippene

- **Bonden er navet.** Kunden handler av bonden, og det er bonden som deler. Lenken hun deler, bærer navnet hennes, og alt hun selger, ligger under den.
- **Adressen er brødsmulene.** `Blomsterkollektivet › Blomster i Byen › Scoop` er `/bonde/blomster-i-byen/dropp/scoop`. Søkemotorene får det samme som `BreadcrumbList`.
- **Det som deles, har en snarvei.** `/d/scoop` sender videre til droppets fulle adresse (Marte 2026-12-20: «kan ha begge deler, men ha en shortcut inn»). Del-knappen og QR-koden bruker snarveien. Søkemotorene ser bare den fulle adressen.
- **Norske ord i entall**, som `/blomst` og `/dropp` i dag. Ingen id-er i adressene.
- **En delt adresse dør ikke.** Flyttes en side, sendes den gamle adressen videre (301). Et dropp som er sendt, blir stående som arkiv.

## Adressene

Slik de er bygget 2026-12-21, sjekket i `apps/storefront/src/app`, `robots.ts`, `sitemap.ts` og metadataene til hver side. «Søkemotorer» sier hva som er satt: `robots.txt` stenger `/konto`, `/admin`, `/logg-inn`, `/ny-konto`, `/glemt-passord`, `/nytt-passord` og `/forhandsvis/`, og resten styres med `noindex` på siden.

| Side | Adresse | Innhold | Søkemotorer | Status |
|---|---|---|---|---|
| Forsiden | `/` | For den som har hage: hvem som dyrker blomsten, bøndene, droppene, mer enn planter og nyhetsbrevet. Se [landingsside.md](landingsside.md), «Bygget i butikken» | Ja, i sidekartet | Bygget, ny 2026-12-22 |
| Alle dropp | `/dropp` | Hva en plugg er (de animerte pluggene), slik virker et dropp, og åpne og kommende dropp fra alle bøndene, med de samme kortene som på forsiden. «Dropp» i toppen og «Alle dropp» på droppsiden går hit | Ja, i sidekartet | Bygget, ny 2026-12-22 |
| Alle bøndene | `/bonde` | Bøndene med kart, filter på tilbud og liste. Se [kart.md](kart.md) | Ja, i sidekartet. Med filter i adressen: `noindex, follow` | Bygget |
| **Bondens side** | `/bonde/<bonde>` | Toppen, tilbudene, bildene, det som skjer, droppene, det som vokser her, sesongen, om gården, besøk og åpningstider, omtalene, ta kontakt, spørsmål og svar, følg og del, selger. Uten Blomsterkollektivets topp og uten synlige brødsmuler. `/bonder/<bonde>` sendes hit (301) | Ja. I sidekartet bare når hun har et dropp i butikken. En side nesten uten innhold har `noindex, follow` (se «Tynne sider» under). `?utkast=1` (forhåndsvisningen i admin) har `noindex` | Bygget |
| Bondens kalender | `/bonde/<bonde>/kalender.ics` | Droppene, kursene og dagene i hagen som en kalender man kan abonnere på. Samme liste som «Det som skjer» | Ikke stengt. Er en fil, ikke en side | Bygget |
| Påmelding | `/bonde/<bonde>/pamelding/<hendelse>?dato=…` | Påmeldingen til et kurs eller en dag på egen side. Virker uten JavaScript, og widgetene åpner den | `noindex, follow` | Bygget |
| Påmeldingen hennes | `/pamelding/<nøkkel>` | Lenken i e-postene: hva hun er påmeldt, og «Meld av» | `noindex`, og sender ikke adressen videre (`no-referrer`) | Bygget |
| **Et dropp** | `/bonde/<bonde>/dropp/<dropp>` | Pakker, sorter og brettet. Har droppet medbønder, står alle bøndene i toppen, og tittelen er «Scoop fra Blom i vase og Blomster i Byen». Adressen ligger under hovedbonden. Før droppet åpner: planflaten med fliser og «Brettet ditt» (se [slipp.md](slipp.md), «Planlegg brettet»). `?brett=<nøkkel>` fra e-posten henter fram brettet hun lagret. Står en annen bonde i adressen, sendes kunden til riktig (308) | Ja, i sidekartet. Kanonisk adresse og delingsbilde her | Bygget, flyttet 2026-12-22. Den gamle `/dropp/<dropp>` sendes hit (301), ukjent dropp gir 404 |
| **Snarvei til et dropp** | `/d/<dropp>` | Ingen side, bare videresending. Det er denne Del-knappen og QR-koden skal bruke | Nei, de følger videresendingen | Bygget: 301 rett til `/bonde/<bonde>/dropp/<dropp>` (`app/d/[handle]/route.ts`), ukjent dropp gir 404 |
| Kassen | `/bonde/<bonde>/dropp/<dropp>/kasse` | Adresse, frakt og betaling for brettet i droppet. Se [kasse.md](kasse.md) | `noindex` | Bygget, flyttet med droppet 2026-12-22. `/dropp/<dropp>/kasse` sendes hit (301) |
| Slett et planlagt brett | `/bonde/<bonde>/dropp/<dropp>/brett/<nøkkel>/slett` | Lenken nederst i e-posten om et planlagt brett. Knappen «Slett brettet», så lenkeskannere ikke sletter. Se [slipp.md](slipp.md) | `noindex`, `no-referrer` | Bygget 2026-12-22 |
| Kvitteringen | `/bestilling/<ordre>?nokkel=<nøkkel>` | Bestillingen etter betalingen og fra e-posten. Hører til kunden, ikke droppet, så den flytter ikke | `noindex` | Bygget |
| Kurs | `/bonde/<bonde>/kurs/<kurs>` | Ett kurs med alle datoene som er igjen, pris, ledige plasser, hvor og hvem, i bondens farger. Påmelding, følg, del og `kalender.ics` for kurset. `<kurs>` lages av tittelen og endres aldri. Bare typen `kurs` har egen side. Se [kurs-og-selvplukk.md](kurs-og-selvplukk.md) | Ja. Passert eller slettet: 404 | Bygget |
| Selvplukk | `/bonde/<bonde>/selvplukk` | Selvplukkdagene hun har lagt inn, med datoene og påmelding, og åpningstidene i hagen. Se [kurs-og-selvplukk.md](kurs-og-selvplukk.md) | Ja. Uten selvplukkdager: 404 | Bygget |
| Plantebiblioteket | `/blomst`, `/blomst/<slekt>`, `/blomst/<slekt>/<sort>` | Sorten lenker til bøndene som dyrker den | Ja, i sidekartet. Søk og filter i adressen: `noindex, follow` | Bygget |
| Om oss | `/om-oss` | | Ja, i sidekartet | Bygget |
| Forespørsel | `/foresporsel` | Kunden beskriver hva hun ønsker og velger opptil fem bønder som får det. Se [design.md](design.md), «Forespørsel» | Ja, i sidekartet (trinn 1) | Bygget |
| For bønder | `/for-bonder` | Siden som selger Blomsterkollektivet til blomsterbønder: pitchen i seks seksjoner, og «Søk om å bli med» (til `/konto/bli-bonde`). Velgeren på forsiden, toppmenyen, lenken i bunnen og «Bli med» på `/bonde` går hit. Se [landingsside.md](landingsside.md), «Bygget i butikken» | Ja, i sidekartet | Bygget, ny 2026-12-22 |
| Priser | `/priser` | Hva det koster for bonden: nivåene, tabellen per salg, et regnestykke, sammenligningen og spørsmålene. «Se prisene» på `/for-bonder` går hit | Ja, i sidekartet | Bygget 2026-12-22 |
| Konto og innlogging | `/konto`, `/konto/bli-bonde`, `/logg-inn`, `/ny-konto`, `/glemt-passord`, `/nytt-passord` | | Nei: `robots.txt` og `noindex` | Bygget |
| Bestillingene | `/konto/bestillinger`, `/konto/bestillinger/<ordre>` | Kundens bestillinger med status, sporing og kvitteringen | Nei: `robots.txt` og `noindex` | Bygget |
| Følger og varsler | `/konto/varsler` | Hva kunden følger, og hva hun får. Se [folg-og-varsler.md](folg-og-varsler.md) | Nei: `robots.txt` og `noindex` | Bygget |
| Varsler fra en e-post | `/varsler/<lenke>` (innstillingene uten innlogging), `/varsler/av/<nøkkel>` (avmelding med ett trykk) | | `noindex` | Bygget |
| Skriv en vurdering | `/vurdering/<lenke>`, og `/vurdering/<lenke>/av` for å melde av e-postene | Fra e-posten etter et kjøp eller et kurs. Se [vurderinger.md](vurderinger.md) | `noindex`, `no-referrer` på skjemaet | Bygget |
| Innebygd | `/innebygd/<bonde>/dropp`, `/innebygd/<bonde>/skjer`, `/innebygd/<bonde>/folg`, `/innebygd/<bonde>/omtaler` | Deler av bondens side til hennes egen nettside. Bare disse kan vises i en ramme. Se [innebygd.md](innebygd.md) | `noindex` | Bygget |
| Forhåndsvisning | `/forhandsvis/<id>` | Utkastet til et dropp | Nei: `robots.txt` og `noindex` | Bygget |
| **Admin** | `/admin` | Bondens innloggede del: oversikten over droppene og søknadene. Før `/bonde/...` og `/bakrommet/...`, som sendes hit (301) | Nei: `robots.txt` og `noindex` på alt under | Bygget |
| | `/admin/dropp/ny`, `/admin/dropp/<id>` | Søknaden om et dropp, oppsettet og endringer etter at det er lagt ut | | Bygget |
| | `/admin/dropp/<handle>/ordre` | Bestillingene, plukk- og pakkelisten, CSV og utskrift, «Pakket» og «Sendt». Se [kasse.md](kasse.md) | | Bygget |
| | `/admin/siden` | «Siden din»: der bonden redigerer siden sin, del for del, med forhåndsvisning. Se [design.md](design.md), «Siden din i admin» | | Bygget |
| | `/admin/profil`, `/admin/sorter` | Profilen, og sortene hun har foreslått | | Bygget |
| | `/admin/abonnement` | Nivået (Gratis, Pro, Premium) og «Prøv Pro gratis ut sesongen». Se [prismodell.md](prismodell.md) | | Bygget |
| | `/admin/pameldinger` | Påmeldingene til kursene og dagene hennes | | Bygget |
| | `/admin/innboks` | Innboksen: samtaler om bestillinger, forespørsler, påmeldinger, spørsmål og omtaler. `/admin/foresporsler` sender hit | | Bygget |
| | `/samtale/<nokkel>` | Samtalen for kunden, med lenken fra e-posten og uten konto | | Bygget |
| | `/konto/meldinger` | Kundens samtaler på Min side | | Bygget |
| | `/admin/vurderinger` | Omtalene og tilbakemeldingene, med svar. Se [vurderinger.md](vurderinger.md) | | Bygget |
| | `/admin/innebygd` | Koden til widgetene | | Bygget |
| | `/admin/api`, `/admin/ki`, `/admin/koble-til` | API-nøklene og loggen, «Koble til KI», og godkjenningen når Claude eller ChatGPT ber om tilgang. Se [api-og-mcp.md](api-og-mcp.md) | | Bygget |

Videresendinger som er bygget (`apps/storefront/next.config.js`): `/bonder` og `/bonder/<bonde>` til `/bonde` og `/bonde/<bonde>` (301), `/bakrommet/...`, `/bonde/profil`, `/bonde/sorter` og `/bonde/dropp/...` til `/admin/...` (301, og 308 for bildeopplastingen, som sendes med `POST`). Snarveien `/d/<dropp>` og den gamle `/dropp/<dropp>` og `/dropp/<dropp>/kasse` sendes til droppets fulle adresse (301) av rutene `app/d/[handle]/route.ts` og `app/(butikk)/dropp/[handle]/route.ts`, for de må slå opp bonden til droppet. Spørringen følger med.

Den gamle `/dropp/<dropp>` var ikke delt, men videresendingen koster lite og fanger lenker fra testingen.

Hvor lange lenkene blir:

| Lenke | Tegn |
|---|---|
| `blomsterkollektivet.no/d/scoop` (snarveien, den som deles) | 30 |
| `blomsterkollektivet.no/bonde/blomster-i-byen` (bondens side) | 44 |
| `blomsterkollektivet.no/bonde/blomster-i-byen/dropp/scoop` (den fulle, den søkemotorene ser) | 56 |

Snarveien virker fordi et droppnavn må være ledig i hele butikken. Den står fast selv om bonden en dag bytter navn: da endres den fulle adressen, men `/d/scoop` sender fortsatt riktig. En kortere lenke gir også en enklere QR-kode, som er lettere å lese på et skilt.

```mermaid
flowchart TD
  forside["/"] --> droppliste["/dropp"]
  forside --> bonder["/bonde"]
  forside --> bibliotek["/blomst"]
  forside --> om["/om-oss"]
  bonder --> bonde["/bonde/blomster-i-byen"]
  droppliste --> dropp
  bonde --> dropp["/bonde/blomster-i-byen/dropp/scoop"]
  snarvei["/d/scoop"] -. "301" .-> dropp
  bonde --> kurs["/bonde/blomster-i-byen/kurs/fra-plugg-til-bukett (2027)"]
  bonde --> selvplukk["/bonde/blomster-i-byen/selvplukk (2027)"]
  bibliotek --> slekt["/blomst/scabiosa"]
  slekt --> sort["/blomst/scabiosa/marshmallow-scoop"]
  bonde -- "det som vokser her" --> sort
  sort -- "hvem dyrker den" --> bonde
  dropp -- "sortene" --> sort
```

Bondens side og biblioteket lenker begge veier. Det gir søkemotorene sammenhengen «denne bonden dyrker denne sorten», og kunden kan gå fra en sort hun liker til den som selger den.

## Hvorfor ikke de andre

| Forslag | Hvorfor ikke |
|---|---|
| Bare den lange adressen | 56 tegn er langt i en melding eller på et skilt. Marte ville ha kortere lenker (2026-12-20) |
| Bare `/dropp/<dropp>` | Kort, men da står ikke bonden i adressen, og droppet ligger ikke under bondens side. Marte ville ha begge deler |
| Snarvei med id, `/d/k7x2` | Kortere for lange navn, men sier ikke hva det er. Den som får lenken, ser `scoop` og vet hva hun trykker på |
| `/<bonde>` rett under domenet | Kortest, og vanlig hos Instagram og Linktree. Men hvert ord bøndene bruker, blir opptatt for alltid i roten, også ord vi trenger selv (`kurs`, `snitt`, `selvplukk`, `fro`). Startmalens `/[countryCode]` ligger der i dag og må bort først. Lite å hente for søkemotorene |
| `/dropp/<bonde>/<dropp>` | Fungerer for dropp, men da finnes bonden på to steder (`/dropp/<bonde>` og bondens side), og kurs og selvplukk trenger egne ord i roten |
| `/bonde/<bonde>/<dropp>` uten `dropp/` | Fem tegn kortere, men kurs, selvplukk og andre sider kommer ved siden av. Da må hvert droppnavn sjekkes mot en liste over ord som er tatt. Det er snarveien som skal være kort |
| Subdomene, `blomster-i-byen.blomsterkollektivet.no` | Deler domenets tyngde hos søkemotorene, og brettet og innloggingen følger ikke med uten ekstra arbeid |
| `/bakrommet` for bondens sider | Valgt først (2026-12-20), men Marte ville heller ha «admin» (2026-12-21). `/bakrommet` sendes nå til `/admin`. For at ordet ikke skal bety to ting, kalles Martes eget panel «Medusa-admin» i dokumentene |
| `/bondesider` | Marte syntes det hørtes rart ut (2026-12-20) |

### Hvorfor bondens sider må flytte

Bondens side og bondens innloggede sider kan ikke begge ligge under `/bonde`. En bonde som heter «Profil» eller «Sorter», ville kollidert med `/bonde/profil` og `/bonde/sorter`. Og i dag skiller én bokstav det private (`/bonde/profil`) fra det offentlige (`/bonder/blomster-i-byen`): kopierer hun adressen fra sitt eget panel, deler hun en side som krever innlogging. Marte valgte først `/bakrommet` (2026-12-20), og så `/admin` (2026-12-21). Menyen heter det samme, «Admin», så ordet bonden ser, er ordet i adressen. Gjort 2026-12-21.

## Navnene i adressene

- **Bonden:** lages av merket, som i dag («Blomster i Byen» blir `blomster-i-byen`). Står fast. Bytter bonden navn, bør den gamle adressen lagres og sendes videre. Ikke bygget, i dag «endres aldri».
- **Droppet:** lages av navnet, og må være ledig i hele butikken. Det er slik i dag, og snarveien trenger det. Vil to bønder bruke samme navn, får den siste et tillegg hun velger selv, for eksempel `scoop-jaeren`. Bonden ser snarveien og kan rette den før hun sender droppet til godkjenning.
- **Kurs:** samme regel som droppet, når de bygges.
- **Et dropp som kommer igjen** neste år, får årstallet: `scoop-2028`. Det gamle blir stående med «Sendt april 2027» og en lenke til det nye, så søketreff og delte lenker ikke ender i 404.

## Søkemotorer og KI-tjenester (SEO og AEO)

| Side | Tittel | Strukturerte data |
|---|---|---|
| `/` | «Blomsterkollektivet — pluggplanter og blomster fra blomsterbønder» | `WebSite` med søk (`/blomst?q=`), `Organization` |
| `/dropp` | «Åpne dropp — pluggplanter på forhåndsbestilling» | `CollectionPage` med `ItemList` |
| `/bonde` | «Blomsterbønder» | `CollectionPage` med `ItemList` av bøndene |
| `/bonde/<bonde>` | «Blomster i Byen, urban blomsterbonde i Stavanger», med tittelen og stedet hun har valgt | `ProfilePage` med bonden som `LocalBusiness` (sted, `sameAs` til Instagram og nettside, `openingHoursSpecification` per sted med sesong som `validFrom` og `validThrough`, tilbudene som `makesOffer`), `FAQPage`, `Event` per kurs, selvplukk, åpen hage og marked. Ingen `BreadcrumbList`, fordi brødsmulene ikke står på siden lenger. Skissen lager alt dette av de samme listene som tegner siden |
| `/bonde/<bonde>/dropp/<dropp>` | «Scoop: skabiosa som plugger fra Blomster i Byen» | `Product` per sort med `Offer` (`PreOrder`, frist som `priceValidUntil`, bonden som `seller`, frakt), `BreadcrumbList`. Når droppet er sendt: `SoldOut`, og siden blir stående |
| `/blomst/...` | Som i dag | Som i dag, pluss lenke til bøndene som dyrker sorten |

Det som betyr mest for deling og for KI-tjenestene:

- **Et delingsbilde per bonde og per dropp**, laget av siden selv (`opengraph-image.tsx` i Next): bildet hennes, navnet, og «Åpent dropp: Scoop». Det er det folk ser når lenken limes inn i Messenger, SMS, Facebook eller Slack. Skissen viser det i Del-boksen.
- **Svarene står som tekst på siden.** Spørsmål og svar lages av det bonden har fylt ut og av droppene: hvor hun sender, når, frakt, henting, hvem som er selger. Det er tekst som dette KI-tjenestene siterer. `FAQPage` gir ikke lenger egne treff i Google for vanlige nettsteder (fra 2023), men hjelper tolkningen.
- **Faste fakta med tall og datoer**: frist, sendetid, frakt og sted står som tekst, ikke bare i bilder.
- **Alt står i HTML-en fra serveren.** Ingenting viktig hentes med skript etterpå. Det gjør Next allerede.
- **`sitemap.xml`** med alle godkjente bønder som har innhold (i dag bare de med dropp), alle dropp også de sendte, og `lastModified` fra `updated_at`.
- **`llms.txt`** med bøndene, adressemønsteret over og droppene under hver bonde.
- **Én vertsadresse.** `blomsterkollektivet.no` er den kanoniske. `www.` og `lokaleblomster.no` sendes videre dit.
- **Tynne sider holdes ute.** En godkjent bonde uten tekst og uten dropp får `noindex, follow` til hun har fylt ut noe. Bygget 2026-12-21, regelen står i `modules/bk/bondeside/tynn.ts`: siden har innhold når den har et dropp, en hendelse, en omtale fra en kunde, eller tekst hun har skrevet selv (ingressen eller omtalen fra profilen, teksten eller sitatet om gården, teksten til et tilbud som er på, eller et eget spørsmål med svar). En del hun har skjult, teller ikke, og bilder alene teller ikke. Sidekartet tar fortsatt bare med bønder som har et dropp i butikken.

Bygget 2026-12-21: de strukturerte dataene på bondens side (`ProfilePage`, `LocalBusiness`, `Event` per hendelse og `FAQPage`, i `modules/bk/bondeside/strukturert.ts`), `llms.txt` med bøndene og droppene, og `sitemap.xml` med forsiden, `/om-oss`, `/for-bonder`, biblioteket, `/dropp` og droppene, `/bonde`, `/foresporsel` og bøndene som har dropp. `/dropp` har `CollectionPage` med droppene som `ItemList`, og `BreadcrumbList`. Delingsbildet per bonde og per dropp (`opengraph-image.tsx` ved siden av hver side, felles oppsett i `lib/bk/delingsbilde.tsx`): oppsettet fra Del-boksen, med bildet til venstre og navnet, stedet og lappen til høyre. Bondens bilde er i hennes farger, med «Åpent dropp: Scoop» når hun har et åpent dropp. Droppets bilde har toppbildet (eller bondens bilde), bonden og fristen eller når det åpner. Skriftene ligger i `apps/storefront/assets/skrift`. Bilder i WebP kan ikke tegnes i delingsbildet, så da står forbokstaven der i stedet. Ikke bygget: sendte dropp i sidekartet.

## Funnet underveis

- **Bondesidene var stengt for søkemotorene.** `robots.txt` hadde `Disallow: /bonde`, og regelen gjaldt alt som begynner med `/bonde`, også `/bonder/blomster-i-byen`. Sett med `curl localhost:8000/robots.txt` 2026-12-20. Rettet 2026-12-21: `robots.txt` stenger `/admin` og ikke `/bonde`.
- **Sidekartet tar bare med bønder som har dropp**, og bare dropp som vises på forsiden.
- **Det som vokser her finnes ikke i datamodellen.** Lenken mellom bonde og sort (`bonde-plantesort.ts`) betyr «hvem som foreslo sorten». Første utgave kan bruke sortene fra droppene hennes. Senere trengs en egen liste der hun krysser av det hun dyrker.
- **Sesongen kan hentes fra biblioteket.** Arten har `blomstring_fra` og `blomstring_til`. De er ikke fylt ut for Scabiosa ennå.
- **Bondens side trenger et toppbilde** ved siden av portrettet. Bygget 2026-12-21: toppbildet er en del av toppen på `bondeside`, og `bilde` er fortsatt portrettet.
- **Hendelser, åpningstider, tilbud og fakta fantes ikke.** Bygget 2026-12-21: modellene `bondeside` og `hendelse` i `bonde`-modulen, og tilbudene som åtte faste typer. Skissen har «Det som skjer» (kurs, selvplukk, åpen hage, marked, med dato, tid, pris og plasser), åpningstider per sted med sesong, seks tilbud og faktaene i «I korte trekk» (hagen, siden, dyrker, slik). Alt er noe bonden fyller ut i admin. Datoene for droppene (frist, åpner, sendes) finnes alt på droppene. Tilbudene bør være faste valg som hun slår på og av, så menyen ser lik ut hos alle.
- **Bondens bilder fantes ikke.** Bygget 2026-12-21: modellen `gardsbilde`. Skissen har «Fra gården» og høydepunkter med album (Gården, Buketter, Kurs, Plugger, Marked). Det trengs en liste med bilder per bonde, hvert med album, tekst og utsnitt, som hun laster opp og sorterer i admin. Albumene bør være faste valg, så høydepunktene ser like ut hos alle bøndene. Bildene bør få tekst som `alt` og stå i `ProfilePage` som `image`, så søkemotorene får dem med.

## Rekkefølge

1. Bondens sider flyttes til `/admin`: rutene, menyen (som heter «Admin»), lenkene i e-postvarslene, vakten som sender til innlogging, og `robots.txt`. Gjort 2026-12-21.
2. Bondens side flyttes til `/bonde/<bonde>`, med videresending fra `/bonder/<bonde>`. Ny side `/bonde` med alle bøndene. Gjort 2026-12-21.
3. Gjort 2026-12-22. Droppet ligger på `/bonde/<bonde>/dropp/<dropp>`, med kassen under. `/d/<dropp>` og den gamle `/dropp/<dropp>` sender videre dit (301). `/dropp` er listen over alle dropp. `droppadresse(bonde, dropp)` har bonden med, og lenkene i butikken og i e-postene følger med. Strukturerte data på droppet: `Product` per sort med `Offer` og `BreadcrumbList`. Del-knappen og QR-koden på droppsiden er ikke bygget.
4. Delingsbilde og Del-boks for bonde og dropp. Del-boksen med lenke og QR-kode er bygget på bondens side. Delingsbildene er bygget 2026-12-21.
5. Strukturerte data, sidekart, `llms.txt` og `robots.txt` etter tabellene over. Gjort for bondens side, se over.
6. Bondens side bygges etter skissen: toppbilde, høydepunkter, bildene med album, det som vokser her, sesongen, spørsmål og svar, følg. Gjort 2026-12-21. Kurs og selvplukk har ikke egne sider.

Punkt 3 bør gjøres før droppene deles.

## Spørsmål til Marte

Bestemt 2026-12-20: `/bonde/<bonde>/dropp/<dropp>` for droppet, med snarveien `/d/<dropp>` til deling. Bestemt 2026-12-21: `/admin` for det innloggede (først `/bakrommet`), `/bonde/<bonde>` for bondens side, og at bøndene kan følges hver for seg (se [folg-og-varsler.md](folg-og-varsler.md)).
