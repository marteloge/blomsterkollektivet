# Frakt og hentested i Medusa

Research etter spørsmål fra Marte 2026-12-28: hvordan kan frakt og valg av leveringssted bygges inn gjennom Medusa? Skrevet av en egen agent som bare leste. Henger sammen med [sending.md](sending.md) («Hent selv», «Modellen») og [frakt-og-levering.md](frakt-og-levering.md) (Bring og priser).

Skrevet 2026-12-28. Bare lest, ingenting er bygget eller prøvd mot en kjørende server. Installert versjon er Medusa 2.25.0 (`apps/backend/package.json:24-32`, `@medusajs/medusa/package.json`, lest i koden). npm har 2.25.6 fra samme dag (registry.npmjs.org, lest i Medusas dokumentasjon), den er ikke sett på.

**Slik kildene står skrevet.** Pakkene ligger i pnpm-lageret, ikke rett under `apps/backend/node_modules/@medusajs/`. Jeg skriver dem kort:

- `core-flows/…` er `node_modules/.pnpm/@medusajs+core-flows@2.25.0_*/node_modules/@medusajs/core-flows/dist/…`
- `fulfillment/…`, `fulfillment-manual/…`, `types/…`, `utils/…`, `medusa/…`, `tax/…`, `link-modules/…` på samme måte.
- `dashboard/…` er `apps/backend/node_modules/@medusajs/dashboard/dist/…`
- Repoets egne filer står med sti fra roten.

Merkene: **lest i koden** (installert pakke eller repoet), **lest i Medusas dokumentasjon** (docs.medusajs.com eller annen nettside som er oppgitt), **antatt** (min slutning, ikke sett).

## Kort

- Frakten i dag er Medusas vanlige byggeklosser: lagersted, leveringssett av typen `shipping`, sone for Norge, én fraktmåte med fast pris per dropp, og den manuelle leverandøren. Kassen legger den på selv, og `kontrollerFrakt` slipper bare droppets egen gjennom (lest i koden: `apps/backend/src/workflows/kasse/sikre-fraktmate.ts:81-213`, `apps/backend/src/lib/kasse.ts:66-84`).
- «Henting» er i Medusa bare teksten `pickup` i `type` på leveringssettet. Kjernen i Medusa (core-flows) vet ikke om den. Det er admin og startbutikken som viser henting annerledes (lest i koden: `types/fulfillment/common/fulfillment-set.d.ts:18`, ingen treff på «pickup» i `core-flows/`, `dashboard/order-detail-QCMUDGY2.mjs:2056-2085`).
- Hentestedets adresse kommer i Medusa fra lagerstedet leveringssettet hører til. Ett leveringssett hører til ett lagersted. Medusa har ingen måte å si «reservert her, utlevert der» (lest i koden: `link-modules/definitions/fulfillment-set-location.js:45-66`, `core-flows/order/workflows/create-fulfillment.js:113-119`).
- Medusa krever ikke adresse for å legge på en fraktmåte eller fullføre handlekurven. Uten land på adressen regner Medusa ingen merverdiavgift (lest i koden: `fulfillment/services/fulfillment-module-service.js:865-882`, `core-flows/tax/steps/get-item-tax-lines.js:6-17`).
- Anbefalt: én fraktmåte «Hent selv» per dropp, i et leveringssett av typen `pickup` på hovedbondens lagersted, med valgt hentested i `shipping_method.data`. Hentestedene er en egen modell hos oss. Kassen kontrollerer valget (antatt, begrunnet under).
- Den manuelle leverandøren lagrer hva som helst kunden sender i `data`, og Medusas egen rute tar imot `data` fra klienten. Valget av hentested må derfor kontrolleres av oss før kjøpet (lest i koden: `fulfillment-manual/services/manual-fulfillment.js:21`, `medusa/api/store/carts/validators.js:64-73`).
- Bring kan komme senere som en egen fraktleverandør i Medusa: pris fra Bring i `calculatePrice`, hentested hos Posten i `shipping_method.data`, etikett og sporingsnummer i `createFulfillment` (lest i koden: `types/fulfillment/provider.d.ts:63-129`). Ingen ferdig modul for Bring eller Posten finnes på npm eller GitHub. Det finnes for nShift, Sendcloud og en halvferdig for PostNord.
- Én fraktmåte per fraktprofil per handlekurv er Medusas regel. Det passer «én frakt per adresse per sending» så lenge én handlekurv er én sending (lest i koden: `core-flows/cart/workflows/add-shipping-method-to-cart.js:124-138`).

## Slik er frakten bygget i dag

**Lagerstedet.**

- Hver bonde får sitt eget lagersted første gang hun godkjennes. Det kobles til butikkens salgskanal og til bonden (lest i koden: `apps/backend/src/workflows/bonde/behandle-bonde.ts:61-86`, `apps/backend/src/links/bonde-lagersted.ts`).
- Adressen på lagerstedet er tom gate og bondens `sted` som by (lest i koden: `apps/backend/src/workflows/bonde/behandle-bonde.ts:67`).
- Lageret for alle sortene i et dropp legges på hovedbondens lagersted, også sorter medbonden har plugger i (lest i koden: `apps/backend/src/workflows/dropp/opprett-dropp.ts:179`, `:366-373`).

**Leverandør, leveringssett og sone.** Første gang noen går til kassen i et dropp, sørger `sikre-fraktmate` for dette (lest i koden: `apps/backend/src/workflows/kasse/sikre-fraktmate.ts:79-142`):

- lagerstedet kobles til den manuelle leverandøren `manual_manual` (`apps/backend/src/lib/kasse.ts:25`)
- lagerstedet får et leveringssett `frakt-<lagersted_id>` av typen `shipping`, med én sone for Norge (`geo_zones: country no`)
- det som lages, tas bort igjen hvis arbeidsflyten feiler

Leverandøren `manual_manual` er med fordi Medusa laster den manuelle leverandøren av seg selv når `medusa-config.ts` ikke sier noe om fraktmodulen (lest i koden: `utils/common/define-config.js:261-270`, `apps/backend/medusa-config.ts:108-137` har ingen fraktmodul). Id-en i databasen er `manual_manual`. Medusas dokumentasjon skriver `fp_manual_manual`, som er navnet i containeren (lest i koden: `fulfillment/loaders/providers.js:8-15`; lest i Medusas dokumentasjon: https://docs.medusajs.com/resources/commerce-modules/fulfillment/fulfillment-provider).

**Fraktprofilen.** Standardprofilen. Varene i droppene har den, og fraktmåten må ha den samme (lest i koden: `apps/backend/src/workflows/kasse/sikre-fraktmate.ts:56-61`, `apps/backend/src/workflows/dropp/opprett-dropp.ts:89`, `:384`).

**Fraktmåten og prisen.**

- Én fraktmåte per dropp, «Frakt: <droppnavn>», `price_type: flat`, én pris i `nok` lik `dropp.frakt`, type `frakt`, `data: { dropp_id }`, og reglene `enabled_in_store = true` og `is_return = false` (lest i koden: `apps/backend/src/workflows/kasse/sikre-fraktmate.ts:185-204`).
- En egen fraktmåte per dropp for tillegg: «I pakken fra før», 0 kr, `data: { dropp_id, tillegg: true }` (samme sted).
- Endres frakten på droppet, rettes prisen neste gang noen går til kassen (lest i koden: `apps/backend/src/workflows/kasse/sikre-fraktmate.ts:208-218`).
- Prisene regnes med merverdiavgift, fordi valutaen `nok` har `is_tax_inclusive: true` (lest i koden: `apps/backend/src/migration-scripts/sett-opp-norge.ts:76-78`).
- Fraktmåten finnes ved å lese alle fraktmåtene i sonen og lete etter `data.dropp_id` (lest i koden: `apps/backend/src/workflows/kasse/sikre-fraktmate.ts:150-158`).

**Fra handlekurv til ordre.**

- `forbered-kasse` lagrer adressen med `country_code: no` på handlekurven, sikrer fraktmåten og kaller Medusas `addShippingMethodToCartWorkflow` med den, uten `data` (lest i koden: `apps/backend/src/workflows/kasse/forbered-kasse.ts:70-85`, `:106-122`).
- Medusa lager fraktlinjen (`shipping_method`) med navn, beløp, om beløpet er med mva, og `data` fra leverandøren (lest i koden: `core-flows/cart/workflows/add-shipping-method-to-cart.js:99-123`).
- Butikken vår spør aldri Medusa om fraktmåter. Kassen legger den på på serveren (lest i koden: ingen kall til `/store/shipping-options` i `apps/storefront/src/modules/bk/`).
- Før kjøpet krever `kontrollerFrakt` nøyaktig én fraktlinje, at fraktmåten har droppets `dropp_id`, riktig tilleggsmerke, og beløpet lik frakten eller 0 for tillegg (lest i koden: `apps/backend/src/lib/kasse.ts:66-84`, kalt fra `:193-194`).
- Når handlekurven blir ordre, følger fraktlinjen og `data` med til ordren. Medusa leser `order.shipping_methods.data` når en forsendelse lages (lest i koden: `core-flows/order/workflows/create-fulfillment.js:135`, `:307-313`).

**«Pakket» og «sendt».**

- «Pakket» er `createOrderFulfillmentWorkflow` uten `location_id`. Den trekker pluggene ut av lageret (lest i koden: `apps/backend/src/workflows/ordre/ordre.ts:23-25`, `:159-163`).
- «Sendt» er `createOrderShipmentWorkflow` med sporingsnummeret som etikett, og hendelsen `ordre.sendt` (lest i koden: `apps/backend/src/workflows/ordre/ordre.ts:193-205`).
- Statusen leses av forsendelsene: en sendt forsendelse gir «sendt», en forsendelse gir «pakket», ellers «betalt» (lest i koden: `apps/backend/src/lib/ordre.ts:76-88`).
- Utbetalingen og vurderingene følger «sendt» og `shipped_at` (lest i koden: `apps/backend/src/lib/utbetaling.ts:75-84`, `apps/backend/src/subscribers/utbetal-sendt.ts:27`, `apps/backend/src/lib/vurdering.ts:169`, `:200`).
- Tillegg til en bestilling får egne forsendelser og pakkes og sendes sammen med bestillingen (lest i koden: `apps/backend/src/workflows/ordre/ordre.ts:118-155`).

## Henting i Medusa

**Hva Medusa selv har.**

- `type` på et leveringssett er fri tekst (lest i koden: `types/fulfillment/common/fulfillment-set.d.ts:18`, `fulfillment/models/fulfillment-set.js:10`). Medusas dokumentasjon viser eksempelet `type: "pick-up"` (lest i Medusas dokumentasjon: https://docs.medusajs.com/resources/commerce-modules/fulfillment/concepts). Admin og startbutikken ser bare etter `pickup` (lest i koden: `dashboard/location-detail-BPDLOWTX.mjs:203-205`).
- Ingen arbeidsflyt i core-flows behandler henting for seg. Ordet «pickup» finnes ikke der (lest i koden: søk i `core-flows/`). Medusa kan filtrere fraktmåter på `fulfillment_set_type`, men kassens arbeidsflyter bruker det ikke (lest i koden: `fulfillment/services/fulfillment-module-service.js:833-863`).
- Et lagersted kan ha flere leveringssett. Et leveringssett har ett lagersted (lest i koden: `link-modules/definitions/fulfillment-set-location.js:45-66`).
- Navnet på et leveringssett og på en sone må være unikt (lest i koden: `fulfillment/models/fulfillment-set.js:16-21`, `fulfillment/models/service-zone.js:23-28`).

**Admin.**

- Lagerstedet har to deler, «Pickup» og «Shipping». Admin viser det første leveringssettet av hver type, så ett per type per lagersted i praksis (lest i koden: `dashboard/location-detail-BPDLOWTX.mjs:198-215`, `:553-557`).
- En sone, også for henting, må ha minst ett land i admin (lest i koden: `dashboard/location-service-zone-create-YUKQIWEV.mjs:61`, `:84`).
- En hentemåte har ingen pristype i admin, og prisen fylles med 0 (lest i koden: `dashboard/location-service-zone-shipping-option-create-S4WAQXHH.mjs:178`, `:422-431`).
- På ordren viser admin «Awaiting pickup» og «Mark as picked up» for en forsendelse med hentemåte, og skjuler «Mark as shipped». «Picked up» er Medusas `delivered_at` (lest i koden: `dashboard/order-detail-QCMUDGY2.mjs:2056-2105`). Medusas brukerguide sier at det ikke kan angres, og at forsendelsen og ordren ikke kan kanselleres etterpå (lest i Medusas dokumentasjon: https://docs.medusajs.com/user-guide/orders/fulfillments). Modulen nekter å kansellere en levert forsendelse (lest i koden: `fulfillment/services/fulfillment-module-service.js:784-792`).
- Når admin lager en forsendelse, sendes lagerstedet til fraktmåten med som `location_id` (lest i koden: `dashboard/order-create-fulfillment-NPVGAHYM.mjs:399-404`, `:416-423`).

**Startbutikken fra Medusa.**

- Kopien i repoet deler fraktmåtene i sending og henting etter `service_zone.fulfillment_set.type === "pickup"`, og viser lagerstedets adresse ved hver hentemåte (lest i koden: `apps/storefront/src/modules/checkout/components/shipping/index.tsx:72-80`, `:321-350`).
- Den sperrer en hentemåte når `insufficient_inventory` er satt (lest i koden: samme fil `:326`).
- Den ligger under `apps/storefront/src/app/_startmal/` og er ikke kassen vi bruker (lest i koden). At mappen ikke er en rute fordi navnet starter med understrek, er Next.js sin regel (antatt).

**Trenger handlekurven adresse?**

- Nei, for å liste og legge på en fraktmåte. Uten adresse lages ingen filtrering på soner, og alle fraktmåtene i salgskanalens leveringssett kommer med (lest i koden: `fulfillment/services/fulfillment-module-service.js:865-882`, `core-flows/cart/workflows/list-shipping-options-for-cart.js:201-208`).
- Nei, for å fullføre. Kontrollen av land hopper over en handlekurv uten adresse (lest i koden: `core-flows/cart/workflows/complete-cart.js:365-370`, `core-flows/cart/steps/validate-cart-shipping-country.js`).
- Men uten land på adressen lager Medusa ingen mva-linjer, verken på varene eller frakten (lest i koden: `core-flows/tax/steps/get-item-tax-lines.js:6-17`, `:104-106`). Summen er den samme fordi prisene er med mva, men mva-beløpet på ordren og kvitteringen blir 0 (antatt).
- Har handlekurven en adresse, filtreres fraktmåtene på sonens land. En sone uten land faller da trolig bort (antatt, fra `fulfillment/services/fulfillment-module-service.js:865-882`). Hentesonen bør derfor ha Norge, som admin krever.

**Hvor hentestedets adresse kommer fra.**

- I Medusa: lagerstedet til leveringssettet. Lista over fraktmåter for en handlekurv tar med `service_zone.fulfillment_set.location.address` (lest i koden: `core-flows/cart/workflows/list-shipping-options-for-cart.js:233-236`). Den lista er åpen for alle som har id-en til en handlekurv (lest i koden: `medusa/api/store/shipping-options/route.js`).
- Lagerstedene våre har ingen gateadresse i dag (lest i koden: `apps/backend/src/workflows/bonde/behandle-bonde.ts:67`). Bonden har adresse, postnummer, poststed og et kryss `henting` på profilen (lest i koden: `apps/backend/src/modules/bonde/models/bonde.ts:36-38`, `:55-56`).
- Medusa har ingen felt for hentetider eller «hentes mandag til fredag etter beskjed» (lest i koden: modellene i `fulfillment/models/` og `stock-location`; antatt at ingenting annet sted dekker det).

**Hva `data` kan bære.**

- `shipping_option.data` er fri JSON, satt når fraktmåten lages (lest i koden: `fulfillment/models/shipping-option.js:18`). Vi bruker den til `dropp_id` og `tillegg`.
- `shipping_method.data` kommer fra den som legger på fraktmåten, og går gjennom leverandørens `validateFulfillmentData(option_data, method_data, context)`. Det leverandøren gir tilbake, lagres (lest i koden: `core-flows/cart/workflows/add-shipping-method-to-cart.js:83-118`). `context` har handlekurven og `from_location`, lagerstedet til fraktmåten (samme sted, `:90-93`).
- Den manuelle leverandøren gir tilbake det den fikk, uten kontroll (lest i koden: `fulfillment-manual/services/manual-fulfillment.js:21-23`).
- Medusas rute `POST /store/carts/:id/shipping-methods` tar `data` fra klienten (lest i koden: `medusa/api/store/carts/validators.js:64-73`, `medusa/api/store/carts/[id]/shipping-methods/route.js`). Repoet stenger ikke den ruten (lest i koden: `apps/backend/src/api/middlewares.ts:397-399` stenger bare `complete` og metadata).
- `shipping_method.data` følger med til ordren og videre til leverandørens `createFulfillment` (lest i koden: `core-flows/order/workflows/create-fulfillment.js:135`). Forsendelsen har også egen `data` og `delivery_address` (lest i koden: `fulfillment/models/fulfillment.js:20`, `:39`).

**Lager og forsendelse når varene ligger ett sted og hentes et annet.**

- Reservasjonen ved kjøpet legges på et lagersted i salgskanalen som har varen. Fraktmåten spiller ingen rolle (lest i koden: `core-flows/cart/utils/prepare-confirm-inventory-input.js:83-103`, `:165-186`). For oss blir det hovedbondens.
- Forsendelsens `location_id` er `location_id` fra den som lager den, ellers lagerstedet til fraktmåten (lest i koden: `core-flows/order/workflows/create-fulfillment.js:113-119`).
- Lageret trekkes fra `location_id` fra den som lager den, ellers fra reservasjonens lagersted (lest i koden: `core-flows/order/workflows/create-fulfillment.js:175`, `:185`). Repoet sender ikke `location_id`, så trekket skjer hos hovedbonden uansett fraktmåte (lest i koden: `apps/backend/src/workflows/ordre/ordre.ts:161-163`).
- `insufficient_inventory` på en fraktmåte er bare til visning. Ingen kontroll i Medusa stopper en fraktmåte med det merket (lest i koden: eneste treff er `core-flows/cart/workflows/list-shipping-options-for-cart.js:278`).

## Måter å bygge Hent selv på

Tre måter. Alle trenger en egen liste over hentesteder per dropp hos oss, med bonde, adresse og tider, fordi Medusa ikke har tider og fordi lagerstedene ikke har gateadresse (antatt, fra det over).

**A. Én hentemåte per hentested, på hentebondens eget lagersted.**

- Medusa krever: på hvert hentebondens lagersted et leveringssett `pickup` med sone for Norge, koblet til `manual_manual`, og en fraktmåte «Hent selv hos X: <dropp>» med 0 kr og `data: { dropp_id, henting: true }`. Lagerstedet må ha riktig adresse (lest i koden: kravene i `apps/backend/src/workflows/kasse/sikre-fraktmate.ts:79-142` gjelder per lagersted).
- Lager og forsendelse: reservasjonen ligger hos hovedbonden. Forsendelsen får medbondens lagersted, og lageret trekkes hos hovedbonden, så lenge `location_id` ikke sendes (lest i koden, se forrige avsnitt). Lager Marte forsendelsen i Medusa-admin, sendes medbondens lagersted som `location_id`, og trekket prøves der det ikke finnes lager. Det feiler trolig (lest i koden: `dashboard/order-create-fulfillment-NPVGAHYM.mjs:401`, `:416-423`; antatt at trekket feiler, og Medusas guide sier «If the item doesn't have stock in the chosen location, the fulfillment will fail», https://docs.medusajs.com/user-guide/orders/fulfillments).
- Det som brekker: `sikre-fraktmate` må sette opp mange lagersteder og fraktmåter per dropp. `kontrollerFrakt` må godta flere fraktmåter per dropp. Tillegg må følge hentemåten. Fraktmåtene får `insufficient_inventory`, så startbutikkens mal ville sperret dem (lest i koden: `apps/storefront/src/modules/checkout/components/shipping/index.tsx:326`). Adressen på lagerstedet må holdes lik bondens.
- Størrelse: stor (antatt).

**B. Én hentemåte per dropp på hovedbondens lagersted, med valgt hentested i `shipping_method.data`.**

- Medusa krever: et leveringssett `pickup` med sone for Norge på hovedbondens lagersted, og en fraktmåte «Hent selv: <dropp>» med 0 kr og `data: { dropp_id, henting: true }`. Kassen legger den på med `data: { hentested_id }` (lest i koden: `addShippingMethodToCartWorkflow` tar `options[].data`, `core-flows/cart/workflows/add-shipping-method-to-cart.js:89`).
- Lager og forsendelse: alt skjer på hovedbondens lagersted, der varene er og pakkes. Admin virker som i dag (lest i koden: samme kilder som over).
- Det som brekker: `kontrollerFrakt` må godta hentemåten til 0 kr og kontrollere at `hentested_id` er et aktivt hentested i droppet, fordi den manuelle leverandøren og Medusas rute slipper alt gjennom (lest i koden: `apps/backend/src/lib/kasse.ts:66-84`, `fulfillment-manual/services/manual-fulfillment.js:21-23`). `lesKurv` må lese `shipping_methods.data` (lest i koden: `apps/backend/src/lib/kasse.ts:104-108`). Tillegg må arve hentestedet. Adressen til hentestedet vises fra vår egen modell, ikke fra Medusa.
- Størrelse: middels (antatt).

**C. Hent selv som en vanlig fraktmåte til 0 kr, med hentestedet i metadata.**

- Medusa krever: én fraktmåte til i det leveringssettet som finnes (`shipping`), med type `henting`. Hentestedet står i handlekurvens og ordrens metadata (antatt løsning).
- Lager og forsendelse: som i dag.
- Det som brekker: Medusa og admin ser det som sending, med «Awaiting shipping». Metadata kan skrives av kunden gjennom Medusas rute og må kontrolleres på samme måte (lest i koden: `apps/backend/src/lib/kasse.ts`, `stoppMetadataPaBrett`, og kommentaren i `apps/backend/src/lib/tillegg.ts:9-13`). Valget ligger to steder.
- Størrelse: liten nå, gjeld senere (antatt).

| | A. Per hentested | B. Per dropp, sted i `data` | C. Vanlig frakt, sted i metadata |
|---|---|---|---|
| Leveringssett | `pickup` på hver hentebondes lagersted | `pickup` på hovedbondens | `shipping` som i dag |
| Fraktmåter per dropp | 1 + antall hentesteder | 2 (frakt og henting), pluss tillegg | 2, pluss tillegg |
| Hentestedets adresse | Lagerstedet i Medusa | Vår modell | Vår modell |
| Lager trekkes hos | Hovedbonden, men admin prøver medbonden | Hovedbonden | Hovedbonden |
| Admin viser henting | Ja | Ja | Nei |
| Kontroll av valget | Fraktmåtens id | `data` i `kontrollerFrakt` | Metadata i `kontrollerFrakt` |
| Passer sendingen senere | Dårlig, mange fraktmåter per sending | Godt, én hentemåte per sending | Middels |
| Samme mønster som hentested hos Posten | Nei | Ja, Posten-stedet ligger også i `data` | Nei |
| Størrelse | Stor | Middels | Liten |

Merkene i tabellen: lest i koden for det Medusa gjør (kildene i avsnittene over), antatt for størrelsen og hvor godt det passer senere.

**Anbefaling: B.** Varene reserveres, pakkes og trekkes på hovedbondens lagersted, og det er der forsendelsen bør stå. Medbondens lagersted trenger ingen oppsett. Hentetider og regler har Medusa ikke, så de må være våre uansett. Valget i `data` er det samme mønsteret som Bring bruker for hentested hos Posten senere, der leverandøren kontrollerer det i `validateFulfillmentData` (antatt, begrunnet i kildene over).

**Statusene for henting med B** (antatt forslag):

- «Klar til henting» som Medusas shipment uten sporingsnummer. Da virker e-posten, utbetalingen og vurderingene som for «sendt» (lest i koden: de følger `shipped_at` og `ordre.sendt`, se «Slik er frakten bygget i dag»). Core-flows stopper ikke en shipment på en hentemåte, bare admin skjuler knappen (lest i koden: ingen «pickup» i `core-flows/`, `dashboard/order-detail-QCMUDGY2.mjs:2085`).
- «Hentet» som `markOrderFulfillmentAsDeliveredWorkflow` (`delivered_at`). Den kan ikke angres (lest i Medusas dokumentasjon: https://docs.medusajs.com/user-guide/orders/fulfillments). `statusFor` må da lese `delivered_at` (lest i koden: `apps/backend/src/lib/ordre.ts:78-88` leser den ikke i dag).

**Adressen på handlekurven med B** (antatt forslag): kundens navn og telefon og `country_code: no`, så Medusa regner mva. Gateadressen kan stå tom, eller være hentestedets. Om Medusa godtar tomme adressefelt, er ikke prøvd. `sammeAdresse` for tillegg og pakkelisten leser `shipping_address` (lest i koden: `apps/backend/src/lib/tillegg.ts:71-73`, `:223`, `apps/backend/src/lib/ordre.ts:353-358`).

## Fraktselskap senere

**Grensesnittet i 2.25.0** (lest i koden: `types/fulfillment/provider.d.ts:63-129`, `utils/fulfillment/provider.js:98-365`):

| Metode | Hva den gjør for Bring (antatt bruk) |
|---|---|
| `getFulfillmentOptions()` | Lista admin velger fra når en fraktmåte lages: Brings tjenester, som «Pakke til hentested» og «Pakke i postkassen» |
| `validateOption(data)` | Kontrollerer `shipping_option.data` når fraktmåten lages |
| `canCalculate(data)` | Sier om fraktmåten kan ha `price_type: calculated` |
| `calculatePrice(optionData, data, context)` | Prisen for handlekurven. `context` har handlekurven og `from_location` (lest i koden: `core-flows/cart/workflows/list-shipping-options-for-cart-with-pricing.js:316-337`) |
| `validateFulfillmentData(optionData, data, context)` | Kontrollerer kundens valg, som hentested hos Posten, og gir tilbake det som lagres i `shipping_method.data` |
| `createFulfillment(data, items, order, fulfillment)` | Bestiller sendingen. Gir tilbake `data` og `labels` med `tracking_number`, `tracking_url` og `label_url` |
| `cancelFulfillment(data)` | Avbestiller sendingen |
| `createReturnFulfillment(data)` | Returetikett |
| `getFulfillmentDocuments`, `getShipmentDocuments`, `getReturnDocuments`, `retrieveDocuments` | Dokumenter. Standard er tomt |

- `price_type` er `flat` eller `calculated` (lest i koden: `utils/fulfillment/shipping-options.js:17`, `:23`). Den manuelle leverandøren kan ikke regne (lest i koden: `fulfillment-manual/services/manual-fulfillment.js:27`).
- Med `calculated` regnes prisen når fraktmåtene listes, når den legges på, og når handlekurven endres. Ikke når ordren lages (lest i Medusas dokumentasjon: https://docs.medusajs.com/resources/commerce-modules/fulfillment/shipping-option). Feiler `calculatePrice`, stopper kassen. Dokumentasjonen råder til en reservepris (samme side).
- Hentested hos Posten: kunden velger blant steder vi henter fra Brings Pickup Point API, og kassen sender id-en i `data` når fraktmåten legges på. Leverandøren kontrollerer den i `validateFulfillmentData` og lagrer navn og adresse. Medusa gir den videre til `createFulfillment` (antatt flyt; lest i koden for at `data` går den veien: `core-flows/cart/workflows/add-shipping-method-to-cart.js:83-118`, `core-flows/order/workflows/create-fulfillment.js:135`; Bring: https://developer.bring.com/api/pickup-point, lest i Brings dokumentasjon).
- Etikett og sporingsnummer lages i `createFulfillment`, som Medusa kaller når forsendelsen lages. Hos oss er det «Pakket» (lest i koden: `apps/backend/src/workflows/ordre/ordre.ts:161-163`). Labels lagres på forsendelsen, og repoet leser alt `labels.tracking_number` (lest i koden: `apps/backend/src/lib/ordre.ts:35`, `:112-114`). Bestilling hos Bring går gjennom Booking API, pris gjennom Shipping Guide API (lest i Brings dokumentasjon: https://developer.bring.com/api/booking, https://developer.bring.com/api/shipping-guide_2).
- Registrering: leverandøren legges i `providers` på fraktmodulen i `medusa-config.ts`. Da må den manuelle stå der også, fordi lista erstatter standardoppsettet (antatt; eksempelet hos nShift tar den med, https://github.com/SolteqExperienceCommerce/medusa-fulfillment-nshift).
- `kontrollerFrakt` sammenligner beløpet med `dropp.frakt`. Med regnet pris må den kontrollen endres (lest i koden: `apps/backend/src/lib/kasse.ts:80`).

**Det jeg fant av ferdige moduler** (søkt 2026-12-28 på npm og GitHub):

- **Bring, Posten, Mybring, Cargonizer, Helthjem:** ingenting. Pakkenavnene `medusa-plugin-bring`, `medusa-fulfillment-bring`, `medusa-plugin-posten`, `medusa-bring`, `medusa-plugin-cargonizer` finnes ikke på npm. GitHub-søk på «medusa bring», «medusa posten», «medusa mybring», «medusa cargonizer», «medusa helthjem» ga ingen fraktmodul (lest på registry.npmjs.org og api.github.com).
- **nShift:** `@solteq-excom/medusa-fulfillment-nshift` 0.1.6, for Medusa 2.13.3 og nyere. README lover regnet pris, hentesteder valgt i kassen og kontrollert mot nShift, og en sending i nShift når forsendelsen lages (lest på https://github.com/SolteqExperienceCommerce/medusa-fulfillment-nshift). `docs/frakt-og-levering.md:116` sier den ikke lager etiketter. README og dokumentet vårt sier ulikt, og jeg har ikke prøvd den. Om nShift har Bring i Norge for en liten bedrift, er ikke undersøkt.
- **Sendcloud:** `@saphes/medusa-sendcloud-plugin` 0.0.19, for Medusa 2.21.2, oppdatert 2026-12-10 (lest på registry.npmjs.org). Sendcloud har en side om Bring (https://sendcloud.com/carriers/bring). Om det gjelder sendinger i Norge, er ikke undersøkt.
- **Shipmondo:** `medusa-plugin-shipmondo` er trukket fra npm 2026-08-07 (lest på registry.npmjs.org). Ingen annen funnet.
- **PostNord:** `froze-labs/medusa-plugin-postnord` på GitHub, laget 2026-12-10, versjon 0.0.0. README sier at bestilling og etiketter ikke er laget ennå, og at den er laget fra Finland (lest på https://github.com/froze-labs/medusa-plugin-postnord).
- **Webshipper:** `medusa-fulfillment-webshipper` 1.4.3 fra 2024, for Medusa 1 (antatt fra datoen, ikke lest).

## Fallgruver

- **Én fraktlinje per fraktprofil per handlekurv.** Ny fraktmåte i samme profil erstatter den gamle (lest i koden: `core-flows/cart/workflows/add-shipping-method-to-cart.js:124-138`). En handlekurv med to sendinger kan da ikke ha to frakter uten to profiler eller egen løsning (antatt).
- **Fraktmåten hører til én sone, ett leveringssett og ett lagersted.** Utlevering et annet sted enn lageret finnes ikke i modellen (lest i koden: `link-modules/definitions/fulfillment-set-location.js:45-66`, `core-flows/order/workflows/create-fulfillment.js:113-119`).
- **Alle droppenes fraktmåter er synlige for alle handlekurver.** Alle lagerstedene er i samme salgskanal, og reglene er bare `enabled_in_store` og `is_return` (lest i koden: `core-flows/cart/workflows/list-shipping-options-for-cart.js:137-164`, `:189-200`, `apps/backend/src/workflows/kasse/sikre-fraktmate.ts:199-202`). `kontrollerFrakt` stopper kjøpet. Medusa har kroken `setShippingOptionsContext`, så en regel som `dropp_id eq …` kan skjule de andre (lest i koden: `core-flows/cart/workflows/list-shipping-options-for-cart.js:173-180`, `fulfillment/services/fulfillment-module-service.js:59-71`). Med hentesteder i A blir lista lang.
- **`data` fra klienten.** Den manuelle leverandøren lagrer alt (lest i koden: `fulfillment-manual/services/manual-fulfillment.js:21-23`). Alt i `data` må kontrolleres av oss.
- **Uten land på adressen ingen mva-linjer** (lest i koden: `core-flows/tax/steps/get-item-tax-lines.js:15-17`).
- **Frakten har mva som varene.** Frakten får mva-linjer fra skatteregionen for Norge, 25 % (lest i koden: `apps/backend/src/migration-scripts/sett-opp-norge.ts:57-63`, `core-flows/tax/steps/get-item-tax-lines.js:110-112`). En egen sats for en fraktmåte kan settes med en regel på `shipping_option` (lest i koden: `tax/services/tax-module-service.js:206`, `:334-339`).
- **Prisen er per valuta eller region.** Vi har bare `nok` uten region (lest i koden: `apps/backend/src/workflows/kasse/sikre-fraktmate.ts:194`). Pris etter vekt eller kurvens sum kan settes med prisregler (lest i Medusas dokumentasjon: https://docs.medusajs.com/resources/commerce-modules/fulfillment/shipping-option).
- **Admin sender lagerstedet til fraktmåten** når en forsendelse lages (lest i koden: `dashboard/order-create-fulfillment-NPVGAHYM.mjs:401`). Med A feiler det trolig (antatt).
- **`pickup` må skrives akkurat slik.** Dokumentasjonens eksempel `pick-up` gjør at admin ikke ser henting (lest i koden: `dashboard/location-detail-BPDLOWTX.mjs:205`; lest i Medusas dokumentasjon: https://docs.medusajs.com/resources/commerce-modules/fulfillment/concepts).
- **Admin viser ett leveringssett per type per lagersted** (lest i koden: `dashboard/location-detail-BPDLOWTX.mjs:203-215`). Flere `pickup`-sett på samme lagersted ville ikke vises.
- **Unike navn.** Et nytt leveringssett må hete noe annet enn `frakt-<lagersted_id>`, for eksempel `henting-<lagersted_id>` (lest i koden: `fulfillment/models/fulfillment-set.js:16-21`).
- **Flere forsendelser per ordre** er lov i Medusa. Repoet regner en ordre som «pakket» når én er laget (lest i koden: `apps/backend/src/lib/ordre.ts:76-88`). Hver tilleggsordre har sin egen (lest i koden: `apps/backend/src/workflows/ordre/ordre.ts:118-155`).
- **«Picked up» kan ikke angres,** og forsendelsen kan ikke kanselleres etterpå (lest i koden: `fulfillment/services/fulfillment-module-service.js:784-792`; lest i Medusas dokumentasjon: https://docs.medusajs.com/user-guide/orders/fulfillments).
- **Hentestedets adresse blir offentlig** gjennom lista over fraktmåter hvis den ligger på lagerstedet (lest i koden: `core-flows/cart/workflows/list-shipping-options-for-cart.js:236`). Med B ligger den hos oss, og vi bestemmer hvem som ser den.
- **Regnet pris oppdateres ikke ved kjøpet** (lest i Medusas dokumentasjon: https://docs.medusajs.com/resources/commerce-modules/fulfillment/shipping-option).

## Anbefalt vei

Minste endring først. Hvert trinn kan tas i bruk for seg (antatt plan).

1. **Hentesteder på droppet.** Ny modell i droppmodulen: dropp, bonde, adresse, postnummer, poststed, tekst om tider, aktiv. Bonden slår på henting i Bakrommet. Filer: `apps/backend/src/modules/dropp/models/` (ny `hentested.ts`, relasjon i `dropp.ts`), ny migrering, rutene for Bakrommet og bondens API, `apps/backend/src/lib/medbonde.ts` for hvem som kan være hentested.
2. **Hentemåten i Medusa.** `sikre-fraktmate` lager også leveringssettet `henting-<lagersted_id>` av typen `pickup` med sone for Norge, og fraktmåten «Hent selv: <dropp>» til 0 kr med `data: { dropp_id, henting: true }`. Fil: `apps/backend/src/workflows/kasse/sikre-fraktmate.ts`.
3. **Kassen.** Skjemaet får valget sending eller henting, og `hentested_id`. Adressefeltene er valgfrie ved henting, `country_code: no` settes alltid. `forbered-kasse` legger på riktig fraktmåte med `data: { hentested_id }`. Filer: `apps/backend/src/workflows/kasse/skjema.ts`, `apps/backend/src/workflows/kasse/forbered-kasse.ts`, butikkens kasse i `apps/storefront/src/modules/bk/kasse/`.
4. **Kontrollen.** `lesKurv` leser `shipping_methods.data`. `kontrollerFrakt` godtar hentemåten til 0 kr bare med et aktivt hentested i droppet. Filer: `apps/backend/src/lib/kasse.ts`, `apps/backend/src/lib/__tests__/kasse.unit.spec.ts`.
5. **Tillegg.** Et tillegg arver bestillingens valg og hentested, og `kontrollerEnBestilling` sammenligner det. Filer: `apps/backend/src/lib/tillegg.ts`, `apps/backend/src/workflows/kasse/tillegg.ts`.
6. **Statusene.** «Klar til henting» som shipment uten sporing, med egen e-post. «Hentet» som `markOrderFulfillmentAsDeliveredWorkflow`. Bestem om utbetalingen følger «Klar til henting» eller «Hentet». Filer: `apps/backend/src/lib/ordre.ts`, `apps/backend/src/workflows/ordre/ordre.ts`, `apps/backend/src/subscribers/ordre-sendt.ts`, `apps/backend/src/lib/epost/ordre.ts`, `apps/backend/src/lib/utbetaling.ts`, `apps/backend/src/lib/vurdering.ts`, `apps/backend/src/lib/kassevisning.ts`.
7. **Lista per hentested.** Bonden på hentestedet ser bestillingene som skal hentes hos henne, også i andres dropp, med tilgangen sjekket gjennom hentestedet. Filer: `apps/backend/src/lib/ordre.ts`, `apps/backend/src/workflows/ordre/ordre.ts`, rutene for Bakrommet.
8. **Sendingen.** Fraktmåtene flyttes fra droppet til sendingen (`data.sending_id`). Én frakt og én hentemåte per sending. Filer: de samme som i trinn 2, 4 og 5, og modellen fra `docs/sending.md`.
9. **Bring.** Egen fraktleverandør i en ny modul under `apps/backend/src/modules/`, registrert i `apps/backend/medusa-config.ts` sammen med den manuelle. Først fast pris med etikett i `createFulfillment`, så regnet pris og hentested hos Posten.

## Det som ikke er undersøkt

- Ingenting er prøvd mot en kjørende Medusa. Alt om oppførsel er lest i koden eller dokumentasjonen.
- Om en hentesone uten land faller bort når handlekurven har adresse.
- Om Medusa godtar en adresse med bare navn, telefon og land, og hva kvitteringen da viser.
- At trekket av lager feiler når admin sender medbondens lagersted som `location_id`.
- Om en shipment på en hentemåte gir noe uventet i admin eller i ordrens status hos Medusa.
- Hendelsene Medusa sender ved «delivered», og om noe i repoet lytter på dem.
- Endringene i Medusa fra 2.25.0 til 2.25.6.
- Om nShift eller Sendcloud kan sende med Bring i Norge for en liten bedrift, og hva det koster.
- Brings krav til avtale, nøkler og avbestilling av en booket sending.
- GitHub-søket gikk bare på navn og beskrivelse av repoer, ikke på kode.
- Betaling, Stripe og utseendet i kassen, som var utenfor oppdraget.
