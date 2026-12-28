# Teknisk plan

Plan 2026-12-20. Planen for alt som er tegnet og bestemt i desember: bondens side, admin, følge og varsler, vurderinger, forespørsler, Gratis, Pro og Premium, kurs med påmelding, widgets, og API og MCP. API og MCP har en egen plan i [api-og-mcp.md](api-og-mcp.md).

Status 2026-12-21: fase 1 til 9 er bygget lokalt i worktreen `Dropp`, uten ekte betaling og uten at noe er satt i drift. Under hver fase står det som er bygget, valgene som ble tatt, og det som gjenstår. Bondens innloggede del heter «admin» (`/admin`), og Martes eget panel heter «Medusa-admin».

Skissene i `design/blaatrykk/` er fasit for hvordan det skal se ut. Denne planen sier hva som må finnes under.

## Det som finnes i dag

Sjekket i koden 2026-12-21.

- **Moduler** i `apps/backend/src/modules`: `bonde` (profil, `bondeside`, `hendelse`, `gardsbilde`, `abonnement`, `onske`), `dropp` (dropp, droppvare, droppsøknad, rabattrinn, pakkeinnhold, og den gamle `varsel`), `plantebibliotek`, `folging`, `vurdering`, `pamelding`, `foresporsel`, `kart`, `bondeapi`, `oauth` og `epost-resend`.
- **Koblinger** i `src/links`: bonde til dropp, droppsøknad, kunde, lagersted og plantesort. Dropp til handlekurv og ordre. Droppvare til produkt og plantesort. Abonnent til kunde.
- **Bonden logger inn som kunde.** `authenticate("customer")` på `/store/bonde/*`, og koblingen `bonde-kunde` avgjør hvilken bonde kontoen hører til (`apps/backend/src/api/middlewares.ts`). API-et (`/bondeapi/v1`) bruker nøkler eller OAuth i stedet.
- **Jobber** i `src/jobs`: `apne-dropp`, `frist-snart`, `send-varsler`, `finn-manglende-utsendinger`, `paminnelse-pamelding`, `vurdering-invitasjoner`, `last-postnumre` og `rydd-oauth`.
- **Butikken:** alle adressene står i [sidekart.md](sidekart.md). Startmalens sider gir 404.
- **MCP-tjenesten** er en egen app, `apps/mcp`. Se [api-og-mcp.md](api-og-mcp.md).
- **Mangler:** en ekte betaling, Redis i drift (hendelsene og grensene ligger i minnet), Turnstile på skjemaene, og tester utover tre enhetstester i `apps/backend/src/lib/__tests__`.

## Rekkefølgen

Hver fase bygger på den forrige. Størrelse: S er dager, M er en til to uker, L er mer.

| Fase | Hva | Trenger | Størrelse | Status 2026-12-21 |
|---|---|---|---|---|
| 0 | Kasse, Vipps per bonde, ordre, e-post, Redis og jobber | Avtale med Vipps | L | Kasse, ordre, e-post og jobber bygget. Betaling, Redis og Turnstile gjenstår |
| 1 | Nye adresser: `/bonde/<bonde>`, `/admin` | Ingenting | S | Bygget, unntatt at droppet flytter under bonden |
| 1b | Språkstøtte | Ingenting | S, og M for teksten som finnes | Bygget, med fire språk |
| 2 | Bondens side og «Siden din» i admin | 1 | L | Bygget |
| 3 | Følge og varsler | 0 (jobber og e-post), 2 | M | Bygget |
| 4 | Gratis, Pro og Premium | 2 | M | Bygget, uten betaling for abonnementet |
| 5 | Vurderinger | 0 (ordre), 3 (utsending) | M | Bygget |
| 6 | Kurs og hendelser med påmelding | 2, 3 | M | Bygget, gratis påmelding |
| 7 | Forespørsler | 2 | M | Bygget |
| 8 | Widgets på bondens egen nettside | 2 | S | Bygget |
| 9 | API og MCP for Premium | 4, og det som skal kunne styres | L | Bygget, uten webhooks |
| Senere | Betaling for kurs, egne e-poster til følgerne (Pro), stilker til butikker | 0, 3, 6 | | Ikke bygget |
| Ny | Kartet over bøndene på `/bonde` | 2 | M | Bygget, se [kart.md](kart.md) |

## Fase 0: grunnmuren

**Bygget 2026-12-21:** kassen på `/dropp/<dropp>/kasse`, ordren lenket til droppet (`dropp-ordre`), kvitteringen på `/bestilling/<ordre>`, bondens bestillinger og pakkeliste, kundens bestillinger, e-post gjennom Resend med `List-Unsubscribe`, ren tekst og `Reply-To`, og jobbene. Se [kasse.md](kasse.md). Valg: betalingen kan byttes ut, og lokalt er den Medusas testbetaling, som bare virker med `BETALING_MANUELL=1` og aldri skal settes i drift. Uten en ekte betaling er knappen sperret. Ett frakttillegg per dropp. Medusas egen rute for å fullføre en handlekurv avviser brett.

**Gjenstår:** valg av betaling og avtalen (punktene under), avregningen av andelen, Redis i drift, Turnstile, og at grensen per avsender (`apps/backend/src/lib/grense.ts`) flyttes fra minnet til Redis. Webhooken fra Resend må settes opp, se [drift.md](drift.md).

Det meste står allerede i [for-lansering.md](for-lansering.md), [betaling.md](betaling.md) og [blomsterbonder.md](blomsterbonder.md). Det som gjelder alt det nye:

- **Betalingen er Stripe Connect,** bygget 2026-12-23 og i testmodus ([betaling-i-kassen.md](betaling-i-kassen.md)). Det som står videre i dette punktet, er vurderingen fra før valget (Marte 2026-12-20: «vi tar Vipps etterpå»). Stripe Connect er den letteste, fordi andelen vår trekkes av seg selv og Vipps er med. Se sammenligningen i [betaling.md](betaling.md), «Flere bønder i samme butikk». Skal vi til Sverige og Danmark ([norden.md](norden.md)), må løsningen også ha Swish og MobilePay. Det har både Stripe og Dintero, men ikke Vipps direkte. Punktene om Vipps under gjelder bare hvis vi går direkte til Vipps.

- **Vipps per bonde er mulig.** Hver bonde er egen Vipps-kunde med eget salgssted (MSN). Med partnernøkler lager vi betalinger for alle bøndene med én nøkkel og hennes MSN i hodet `Merchant-Serial-Number`. Det krever en partneravtale med Vipps. Uten avtale må hver bonde gi oss sine egne nøkler. Kilder: [partnernøkler](https://developer.vippsmobilepay.com/docs/partner/partner-keys), [salgssteder](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units). Det er dokumentert, men ikke prøvd. Det som gjenstår:
  - **Vipps må godta oppsettet:** flere selgere i én butikk, med plattformen som partner.
  - **Vipps må gi skriftlig tillatelse til forskudd.** Beløpet kan ikke trekkes før varen er klar til sending ([reserver og trekk](https://developer.vippsmobilepay.com/docs/knowledge-base/reserve-and-capture)). Det gjelder både plugger som sendes i april og kurs som er uker frem.
  - **Ingen ferdig Vipps-modul for Medusa 2.** Vi må skrive en betalingsleverandør som velger MSN ut fra bonden som eier droppet.
- **Vipps deler ikke en betaling**, så med Vipps direkte faktureres andelen vår bonden etterpå. Det trengs en månedlig avregning: en jobb som summerer salget per bonde og nivå, og lager grunnlaget for fakturaen. Med Stripe Connect trekkes andelen på hver betaling, og avregningen blir bare en rapport.
- **E-posten på ordren.** Med Vipps direkte ber vi om den med `profile.scope` (`name email phoneNumber`), og kunden sier ja i Vipps ([profildeling](https://developer.vippsmobilepay.com/docs/APIs/epayment-api/api-guide/features/profile-sharing)). Med Stripe fyller kunden den inn i kassen. Uansett har hver ordre en e-post, også uten konto. Det trengs for kvitteringen, for vurderingene og for å koble ordren til en kunde.
- **Jobber og Redis:** Medusa-jobber i `src/jobs` (utsending, invitasjoner, avregning, rydding) og Redis for hendelser og køer i drift.
- **E-post:** Resend-kontoen og domenet. Leverandøren i `epost-resend` sender i dag bare emne og HTML. Den må også kunne sende `List-Unsubscribe` og `List-Unsubscribe-Post`, ren tekst og `Reply-To`.
- **Vern mot spam og misbruk:** Cloudflare Turnstile på skjemaene (står i [drift.md](drift.md)), og en grense per adresse og IP i Redis.

## Fase 1: adressene

Se [sidekart.md](sidekart.md). Bondens side flyttes til `/bonde/<bonde>`, og panelet flyttes fra `/bonde/...` til `/admin/...`. De gamle adressene sendes videre med 301. `robots.txt` rettes samtidig.

**Bygget 2026-12-21:** `/bonde/<bonde>`, listen `/bonde`, og admin på `/admin` på alle språk. `/bonder/...`, `/bakrommet/...` og de gamle `/bonde/profil`, `/bonde/sorter` og `/bonde/dropp/...` sendes videre. `robots.txt` stenger `/admin`, ikke `/bonde`. Marte ba om «admin» i stedet for «Bakrommet» samme dag. **Gjenstår:** droppet ligger fortsatt på `/dropp/<dropp>`, og `/d/<dropp>` er en midlertidig videresending dit.

## Fase 1b: språkstøtte

Marte 2026-12-20: legge inn språkstøtte før vi får innhold. Ja, men bare der innholdet er felles. Se [norden.md](norden.md).

**Bygget 2026-12-21,** og med flere språk enn planen under: Marte ba om norsk, svensk, dansk og engelsk. Valgene:

- **Språket står ikke i adressen.** Det kommer fra informasjonskapselen `sprak`, ellers fra domenet (`.se` gir svensk, `.dk` dansk, ellers norsk). Engelsk velges i språkvelgeren nederst og har ingen egne sider for søkemotorer. Språket lagres på kundekontoen.
- **Tekstlistene** ligger i `apps/storefront/src/i18n` (next-intl), og backends e-poster og feilmeldinger i `apps/backend/src/lib/tekster`. E-post til bonden går på `bonde.sprak`.
- **Plantebiblioteket:** `norsk_navn` er `navn`, og navn og omtale på slekt og art, dyrkerådet på arten, omtalen på serien og fargen og omtalen på sorten er merket `.translatable()`. Oversettelsene rettes i Medusa-admin i et eget felt ved siden av norsk, fordi Medusas egen oversettelsesside åpner på norsk og ville skrevet over den norske teksten.
- **Svensk, dansk og engelsk er oversatt av agenten** og må leses av noen med språket som morsmål. Ordlisten er `apps/storefront/src/i18n/ORDLISTE.md` («drop» på svensk, dansk og engelsk).

Planen slik den var:

**Tre slags tekst:**

| Tekst | Hvem skriver | Flere språk? |
|---|---|---|
| Butikken, admin og e-postene | Vi | Ja, fra en tekstliste |
| Plantebiblioteket: navn og omtale på slekt og art | Vi | Ja, med Medusas oversettelser |
| Bondens side, droppene, hendelsene og svarene hennes | Bonden | Nei. Hun skriver på sitt språk, og hun selger i sitt eget land |

Sortnavn som `'Black Knight'` og latinske navn er like på alle språk.

**Det vi gjør nå:**

1. **Plantebiblioteket.**
   - `norsk_navn` på arten blir `navn`, med en migrering.
   - `navn` og `omtale` på slekt og art merkes `.translatable()`. Teksten vi skriver nå, er da den norske, og svensk legges til i Medusa-admin senere ([Medusa: oversettelser](https://docs.medusajs.com/resources/commerce-modules/translation/custom-data-models)).
   - Rutene i `/store/plantebibliotek` sender `req.locale` videre til `query.graph`.
   - Om `andre_navn`, som er en liste, kan oversettes, er ikke sjekket.
2. **Bonden får `land` og `sprak`.** Hennes innhold vises med hennes språk i `lang`.
3. **Butikken.**
   - `next-intl` med norsk (`nb`) som eneste språk.
   - Språket kommer fra domenet: `.no` gir `nb`, `.se` gir `sv` og `.dk` gir `da`. Adressene får ikke `/sv/` foran.
   - Butikken sender språket til Medusa med `x-medusa-locale`.
4. **Regelen fra nå:** nye sider og e-poster henter teksten fra tekstlisten. Dato, tall og penger formateres med `Intl` og språket, aldri med «kr» skrevet rett i koden.
5. **Teksten som finnes,** i 30 filer i våre egne sider, flyttes over etter hvert som sidene likevel endres. Sidene fra startmalen flyttes ikke. De skal bort.

**Det vi ikke gjorde den gang:** svensk tekst, svenske sider, `hreflang` og svenske vilkår. Svensk tekst er nå med. `hreflang` og svenske vilkår er ikke laget.

## Fase 2: bondens side og «Siden din»

**Bygget 2026-12-21,** enklere enn planen under: innholdet ligger som JSON per del i modellen `bondeside`, og bare hendelser og gårdsbilder har egne modeller (`hendelse`, `gardsbilde`). Tilbud, besøk og åpningstider, fakta og kontakt er deler i `bondeside`. Utkastet til forhåndsvisningen lagres i backend, ikke bare i nettleseren. Siden for kundene hentes uten mellomlagring (`cache: "no-store"`). Valg: toppen står først og «Følg» og «Selger» sist, toppen, omtalene, «Følg» og «Selger» kan ikke skjules, fargene må være fargekoder, og tilbudene er åtte faste typer. «Ta kontakt» har en felle mot roboter, høyst fem meldinger i timen fra samme sted, og svar går rett til kunden. **Gjenstår:** delingsbildet, og at en tom side får `noindex`.

Planen slik den var:

**Datamodell.** Nye modeller i `bonde`-modulen, fordi alt hører til én bonde:

- `bondeside` (én per bonde):
  - `deler`: rekkefølgen og hva som er skjult, som JSON (`[{ id, skjult }]`).
  - `utseende`: `tema`, `farger` (fem felt), `skrift` og `topp`.
  - `tittel`, `ingress`, `snarveier`, `stempel`.
  - `kontakt`: emner, e-post eller telefon synlig, og svartid.
  - `egne_sporsmal`.
- `tilbud`: type, på eller av, én linje, bilde og rekkefølge.
- `album` og `gardsbilde`: fil, album, tekst, utsnitt og rekkefølge.
- `hendelse`: type (kurs, åpen hage, selvplukk, marked), tittel, tekst, tid, sted, pris, bilde og gjentakelse. Det samme som tegnes i «Det som skjer».
- `besokssted` og `apningstid`: dager, tider og sesong.
- `gardfakta`: korte fakta om gården, som nøkkel og verdi.

Profilen som finnes (`bonde`), beholdes for navn, sted, foretak og lenker.

**Lagring.** «Lagre» er en workflow per del (`lagre-bondeside-del`), som tar delen og validerer den. Utkastet lever bare i nettleseren til hun lagrer, slik skissen gjør. Å bryte av og på eller flytte lagres med en gang. Bilder går gjennom den samme opplastingen som i dag (`/store/bonde/bilder`).

**Siden for kundene.** `/bonde/<bonde>` lages på serveren fra én lesing (`GET /store/bonder/<bonde>/side`) og mellomlagres. Den lages på nytt når bonden lagrer (Next `revalidateTag`), og Cloudflare mellomlagrer den i kort tid. De strukturerte dataene lages på serveren av de samme dataene.

**Fargene** settes som CSS-variabler på `<body>`. Forslagene er faste verdier i koden, og egne farger lagres bare med Pro.

## Fase 3: følge og varsler

Alt står i [folg-og-varsler.md](folg-og-varsler.md). Kort:

- **En ny modul `varsler`:** `abonnent`, `folging` (bonde, plante eller nyhetsbrev), `samtykke`, `utsending` og `mottaker`. Den gamle `varsel` i `dropp`-modulen flyttes over, og påmeldingene beholdes.
- **Hendelser gir utsendinger.** En subscriber på hendelser som `dropp.apnet`, `dropp.frist_nar` (jobb), `hendelse.lagt_ut` og `plantesort.i_dropp` lager én utsending. Jobben sender til mottakerne i porsjoner, og hver mottaker får én rad, så ingen får samme e-post to ganger.
- **Avmelding med ett trykk** via signerte lenker (`/varsler/av/<lenke>`) og `List-Unsubscribe-Post`.
- **Bonden ser bare antallet** følgere, i admin.

**Bygget 2026-12-21** etter [folg-og-varsler.md](folg-og-varsler.md), med modulen `folging`. Valg: en avmeldingslenke virker bare første gang, så et valg hun tar etterpå blir stående. Melder Resend at en adresse ikke finnes eller er merket som søppel, sperres den (krever webhooken). Tekstene bruker gårdsnavnet. Følge en plante gjelder slekt og sort, og e-posten går når et dropp med planten åpner (`dropp_apnet`), ikke som en egen hendelse `plantesort.i_dropp`.

## Fase 4: Gratis, Pro og Premium

- **Modellen `abonnement`** på bonden: `niva` (`gratis` | `pro` | `premium`), `provetid_til`, `gyldig_til`, `fornyes`, og `andel_dropp`/`andel_plass` som tall, så prisen ligger i data og ikke i koden.
- **Én funksjon avgjør tilgangen:** `harTilgang(bonde, "egne_farger")`. Den brukes både i backend og i butikken. En liste i koden sier hvilke funksjoner hvert nivå har. Å flytte en funksjon mellom nivåene er da én linje.
- **Det som er låst, vises med merket og boksen om å oppgradere** (skissen `bakrommet-siden.html`). Backend avviser det samme, så det ikke kan omgås.
- **Går hun ned et nivå,** beholdes dataene. Egne farger faller tilbake til forslaget de kom fra, Pro-deler skjules, og API-nøkler slutter å virke.
- **Betalingen for abonnementet:** første sesong er gratis, så den kan vente. Etterpå enten faktura en gang i året, eller Vipps Faste betalinger (Recurring) på plattformens eget salgssted. Forslag: faktura først.
- **Andelen per salg** regnes ut fra nivået på ordretidspunktet og lagres på ordren, så avregningen er riktig selv om hun bytter nivå.

**Bygget 2026-12-21:** modellen `abonnement` med `niva`, `provetid_til`, `gyldig_til`, `prove_startet`, `andel_dropp`, `andel_plass` og `fast_avgift_dropp`, og `harTilgang` i `apps/backend/src/lib/niva.ts` (og en kopi av listen i butikken, `apps/storefront/src/lib/bk/niva.ts`). Valg: Pro-delen er Sesongen. «Prøv Pro gratis ut sesongen» gir Pro til 31. oktober, én gang per bonde. Marte setter nivå og prøvetid i Medusa-admin under Bønder. Uten Pro vises egne farger som nærmeste forslag. Går bonden ned fra Premium, slutter nøklene å virke med en gang. **Gjenstår:** betaling for abonnementet, og at andelen regnes ut og lagres på ordren.

## Fase 5: vurderinger

Alt står i [vurderinger.md](vurderinger.md). Kort:

- **En ny modul `vurdering`:** `vurdering`, `vurdering_svar` og `vurdering_invitasjon`.
- **Bare betalende kunder.** Invitasjonen lages fra en betalt ordre eller en betalt plass, med e-posten fra kassen eller fra Vipps. Lenken i e-posten er signert og gjelder bare den ordren. Det finnes ingen annen vei inn.
- **Invitasjonene sendes av jobben:**
  - Pakken: et fast antall dager etter at droppet er sendt, fordi vi ikke vet når pakken kom fram.
  - Blomstringen: fra blomstringstiden til arten.
  - Kurset: dagen etter.
- **Snittet og antallet** regnes ut når en vurdering lagres, og lagres på bonden og sorten, så siden ikke må telle hver gang.
- **Meldte omtaler** går til Medusa-admin. Bare vi kan fjerne en omtale, og grunnen lagres.

**Bygget 2026-12-21:** modulen `vurdering` (med snitt, meldinger og avmelding i tillegg), jobben `vurdering-invitasjoner`, skjemaet `/vurdering/<lenke>`, innboksen `/admin/vurderinger` og «Meldte omtaler» i Medusa-admin. Se [vurderinger.md](vurderinger.md), «Slik er det bygget».

## Fase 6: kurs og hendelser med påmelding

**Bygget 2026-12-21:** `hendelse` har `plasser`, `pamelding` og `pris`, og modulen `pamelding` har påmeldingene. Påmeldingen er på bondens side og på `/bonde/<bonde>/pamelding/<hendelse>`, og kunden ser og melder seg av på `/pamelding/<nøkkel>`. Bonden ser listen på `/admin/pameldinger`. Påminnelsen sendes av jobben `paminnelse-pamelding`. Valg: påmelding til kurs, selvplukk og åpen hage er gratis. Er det fullt, sier siden fra, og det finnes ingen venteliste. Flytter eller sletter bonden en hendelse, får de påmeldte e-post. **Gjenstår:** betaling for kurs.

Planen slik den var:

- `hendelse` får `plasser`, `pamelding` (av eller på) og `pris`.
- **Ny modell `pamelding`:** navn, e-post, antall og status.
- E-post når hun melder seg på, og en påminnelse dagen før.
- Bonden ser listen i admin.
- **Betaling for kurs kommer senere.** Når den kommer, er den lik droppet: plassen betales til bondens Vipps, og andelen vår (4, 3 eller 2 %) faktureres. Det som må løses først:
  - forskudd, se fase 0,
  - avlysning og refusjon,
  - venteliste,
  - de som ikke kommer.

## Fase 7: forespørsler

**Bygget 2026-12-21:** modulen `foresporsel`, `/foresporsel` i butikken og innboksen `/admin/foresporsler`. Postnumrene til koordinater ligger i modulen `kart` (Kartverket for Norge, GeoNames for Sverige og Danmark), lastet av jobben `last-postnumre`. Valg: kunden velger opptil fem bønder, hva bonden tar av oppdrag velger hun under Profil, og kunden kan ikke legge ved bilder.

**Innboksen (bygget 2026-12-22):**
- **Modulen `samtale`:** `samtale` og `melding`, med workflows i `src/workflows/samtale/`.
- **Jobbene:** `samtalevarsler` (hvert minutt, høyst én e-post per samtale hvert kvarter) og `rydd-samtaler` (sletter 13 måneder etter siste melding).
- **Hva som starter en samtale:** kontaktskjemaet, forespørselen (én per mottaker), påmeldingen med melding, omtalen med melding til bonden, og bestillingen når noen skriver. Når en bestilling er pakket eller sendt, kommer det en systemlinje.
- **Forespørsler:** bonden svarer i innboksen, ikke fra sin egen e-post. E-postene har ingen svaradresse.
- **Kunden** kommer inn med lenken `/samtale/<nokkel>` eller `/konto/meldinger`. En samtale kobles bare til en konto når kunden var innlogget da den ble laget.
- **Marte** ser bare innmeldte samtaler, på siden «Innmeldte samtaler» i Medusa-admin.
- **Eldre forespørsler** fikk samtaler gjennom `src/migration-scripts/samtaler-for-foresporsler.ts`.
- **Kjent tak:**
  - Samtalesiden henter nye meldinger hvert 20. sekund. Neste steg er SSE.
  - Telleren for grensene ligger i minnet og skal i Redis i drift.
  - Kvitteringen fra kontaktskjemaet kan sendes til en adresse som ikke er bekreftet. Den har ingen tekst avsenderen har skrevet, og grensene er 5 i timen per avsender og 30 i timen per bonde. Neste steg ved misbruk er Turnstile eller at kunden må bekrefte adressen først.

Planen slik den var:

- **Nye felt på bonden for å finne riktige bønder:**
  - anledninger og produkter,
  - leveringsområde i km, og om hun sender med posten,
  - om hun sprøyter, og svartid,
  - koordinater fra postnummeret.
- Fargene hun dyrker, kommer fra `fargegrupper` på sortene hun har valgt.
- **Ny modell `foresporsel`:** svarene fra trinn 1, kontaktinfo og bøndene den gikk til (opptil fem).
- Hver bonde får en e-post, og en innboks i admin (ikke tegnet).
- **Postnummer til koordinater:** et åpent postnummerregister, lastet inn i databasen. Avstanden regnes i luftlinje.
- **Rangeringen** (passer, sorteres etter antall treff og avstand) er den samme som i skissen. Den kan regnes i backend for de godkjente bøndene uten noe eget søkesystem så lenge de er få.

## Fase 8: widgets

Se [innebygd.md](innebygd.md).

**Bygget 2026-12-21:** `/innebygd/<bonde>/dropp`, `skjer`, `folg` og `omtaler`, koden på `/admin/innebygd`, og rammereglene i `apps/storefront/next.config.js`. Widgeten bruker temaet fra bondens side.

- **Nye sider under `/innebygd/<bonde>/...` i Next,** uten topp og bunn og med `noindex`.
- **Bare disse sidene sier `Content-Security-Policy: frame-ancestors *`.** Resten av butikken sier `frame-ancestors 'self'`.
- **«Bestill» åpner en ny fane hos oss.**
- **Med Pro** forsvinner linjen «Gjennom Blomsterkollektivet».

## Fase 9: API og MCP

Se [api-og-mcp.md](api-og-mcp.md).

**Bygget 2026-12-21:** API-et på `/bondeapi/v1` med nøkler på `/admin/api`, OAuth 2.1 og «Koble til KI» (`/admin/ki`, `/admin/koble-til`), og MCP-tjenesten i `apps/mcp`. Valg: nøklene vises én gang og lagres som hash, grensen er 60 kall i minuttet, og hendelser fra API-et varsler ikke følgerne før bonden bekrefter. **Gjenstår:** webhooks, og Angre i loggen.

## Gjennom alt

- **Norden:** et felt `land` på bonde, dropp, abonnement og forespørsel (bygget på bonde og forespørsel). Valuta gjennom regionene i Medusa. Tekst i nye sider fra en tekstliste, og navn per språk i plantebiblioteket. Se [norden.md](norden.md).
- **Tilgang:** alt som bonden endrer, sjekkes mot koblingen `bonde-kunde` på serveren. Det samme gjelder API-nøkler.
- **Tester:** tre enhetstester finnes (kassen, e-postene til følgerne og webhooken fra Resend). Resten bør dekke det som har med penger og tilgang å gjøre:
  - andelen per nivå og avregningen,
  - rabattrinnene,
  - `harTilgang`,
  - at en kunde ikke kan endre en annen bondes side,
  - at bare betalende kunder kan vurdere.
- **Personvern:** kunde-e-post vises aldri for bonden i varsler eller følgere, bare antallet. Ordrene viser det hun trenger for å pakke og sende.
- **Logg:** hver endring på bondens side lagres med hvem og når. Det trengs for API og MCP, og når en bonde spør hva som skjedde. Bygget for det som gjøres med API og MCP, og for nøkler og tilkoblinger (`endringslogg` i modulen `bondeapi`). Endringer bonden gjør selv i admin, logges ikke.

## Det som må avklares

- **Vipps:**
  - partneravtale,
  - flere selgere i én butikk,
  - forskudd for plugger og kurs.
- **Hvilke funksjoner som er Pro og Premium**, utover det som er tegnet.
- **Betaling for abonnementet:** faktura eller Vipps Faste betalinger.
- **Hvem som fakturerer andelen, og med hvilket system.** Det er et spørsmål til regnskapsfører.
