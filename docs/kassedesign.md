# Kassedesign: kort, sluttsalg, rabattkode, og hvordan ulike ting bør handles

Skrevet 2026-12-23 av designeren, uten spørsmål underveis. Marte spurte: «Vi må også se på kassedesign. For plugger, eventer osv. skal kanskje handles på litt forskjellig måte?»

Modellen for betaling, frister og rabattkode som bygges nå, er bestemt av hovedagenten (Stripe Connect med direkte betaling, `frist_at` og `stenger_at`, én rabattkode per dropp som bare virker i sluttsalget). Dette dokumentet er designet som passer med den. Det som står om kurs, selvplukk, buketter og betaling på stedet, er retning for senere og bygges ikke nå.

## Kort

1. **Pluggkassen får to trinn i stedet for tre:** «Sendes til» med frakten som én linje, og «Betaling». Frakten har ikke noe valg, så den trenger ikke et eget kort.
2. **Kortfeltet er Stripes Payment Element, bare kort, med tre felt.** Navn, e-post og land tas fra trinn 1. Feltet lages uten betaling (Stripes «deferred intent»), og betalingen lages først når kunden trykker. Da er summen alltid den Medusa har regnet akkurat da.
3. **Rundt kortfeltet står det hvem pengene går til (bonden, som er selgeren), at kortet trekkes nå, og når pluggene kommer.** Knappen er «Bestill og betal 1 091,50 kr». Hver feilmelding sier om noe er trukket.
4. **Fristen står i kassen.** Før fristen: «Du kan avbestille gratis fram til 28. februar.» I sluttsalget: et felt øverst som sier at dette er det som er igjen, at det er bindende, og når droppet lukker for pakking.
5. **Rabattkoden har et felt i brettet, både på droppsiden og i kassen, men bare i sluttsalget,** lukket bak «Har du en rabattkode?». Koden fra en lenke legges på av seg selv. Rabattkoden og mengderabatten står på hver sin linje.
6. **Én betalingsdel, flere løp foran den.** Varer som sendes eller hentes (plugger, tillegg, senere buketter og frø) går gjennom varekassen. Plasser på kurs og selvplukk med tid går gjennom en plasskasse på hendelsens side. «Betal til bonden» med QR-kode er en egen, kort side. De deler kortfeltet, selgeren, punktene og kvitteringen, men ikke trinnene.
7. **Bonden får kortet «Sluttsalg og rabattkode» på droppet, og en ny side «Utbetaling».** Begge fristene står i kortet, fordi de henger sammen.
8. **To feil i dagens kasse bør rettes uansett:** på 390 px er kortene 2 px bredere enn skjermen, så beløp og «Endre» kuttes, og et brett fra en utløpt innlogging sender kunden tilbake til droppet uten beskjed.

## Skissene

Alle i `design/blaatrykk/`, med `kassedesign.css` i tillegg til `blaatrykk.css` og `kasse.css`. Lenke fra bunnen av `index.html` («Skisse: kassen med kort, sluttsalg og rabattkode»). Hver skisse har en velger nede til høyre («Skisse. Velg tilstand») med alle tilstandene.

| Skisse | Viser | Tilstander i adressen |
|---|---|---|
| [`kasse-kort.html`](../design/blaatrykk/kasse-kort.html) | Pluggkassen med kort | `?fase=slutt`, `&kode=SCOOP20`, `&kodefeil=ukjent\|for\|kjopere\|stoppet`, `?tilstand=laster\|betaler\|avvist\|treds\|avbrutt\|utsolgt\|stengt\|endret\|ikkeklar`, `?ekte` (uten testmerket) |
| [`kasse-droppside.html`](../design/blaatrykk/kasse-droppside.html) | Toppen av droppsiden, sortene og brettet, før fristen og i sluttsalget | `?fase=for`, `?kode=SCOOP20`, `?fase=for&kode=SCOOP20` |
| [`kasse-kvittering.html`](../design/blaatrykk/kasse-kvittering.html) | Kvitteringen etter kortbetaling | `?ekte`, `?fase=slutt&ekte` |
| [`kasse-bonde-dropp.html`](../design/blaatrykk/kasse-bonde-dropp.html) | Kortet «Sluttsalg og rabattkode» på `/admin/dropp/<dropp>` | `?kode=ingen\|laget\|aktiv\|stopp\|stoppet` |
| [`kasse-bonde-utbetaling.html`](../design/blaatrykk/kasse-bonde-utbetaling.html) | `/admin/utbetaling` | `?status=ny\|mangler\|venter`, `?ekte` |
| [`kasse-kurs.html`](../design/blaatrykk/kasse-kurs.html) | Retning: kassen for et kurs med betalte plasser | |

Ekte i skissene: sortene, 75 kr per plugg, tre og tre, frakten 79 kr, rabattstigen (5 % fra 6, 10 % fra 12), Blom i vase, Fjola, Blomster i Byen og Marte. Funnet på: kunden, fristene (28. februar og 7. mars 2027), koden SCOOP20, beløpene på bondens sider, kurset og datoene.

## 1. Dagens kasse

Sett lokalt 2026-12-23 i Chromium: «Kassetest vinter» hos Testgården, tre sorter på brettet (12 plugger), adressen fylt ut, fram til knappen. Ingen bestilling er lagt inn. Lest i `kasse/page.tsx`, `modules/bk/kasse/*` og `lib/bk/kasse.ts`.

### Det som virker

- **Én side med trinn som lukkes.** Et utfylt trinn viser det kunden skrev, med «Endre». Det er lett å se hvor man er.
- **Brettet følger med.** De samme blomsterhodene, linjene og summen som på droppsiden. Kunden kjenner det igjen.
- **Summen er Medusas.** Butikken regner ingenting, og mengderabatten står med prosent og hvorfor («−5 % Du har 12 plugger»).
- **Selgeren er tydelig:** merket, foretaket, org.nr., stedet, «Selgeren er næringsdrivende», og at Blomsterkollektivet er markedsplassen.
- **Punktene kunden sier ja til** er korte, konkrete og står rett over avkryssingen.
- **Testbetalingen er merket** i kassen, på knappen og i punktene.
- **Bak knappen er det trygt:** låsene, ett trykk gir én ordre, og reglene kontrolleres på nytt i Medusa.

### Det som ikke virker

- **På 390 px går kortene 2 px utenfor skjermen.** Målt: kolonnen er 391,8 px, kortene går fra 20 til 412 px, og kanten klippes. «120 kr» og «Endre» er kuttet. Grunnen er betalingsknappen: «Legg inn testbestilling på 532,20 kr» er 352 px og kan ikke brytes (`white-space: nowrap` i `.knapp`), og rutenettet blir like bredt. På svensk og engelsk blir det verre.
- **På mobil kommer hele brettet først,** med alle linjene, før kunden ser et eneste felt. Skissen fra 2026-12-21 sa at brettet skulle være lukket til én linje på mobil. Det ble ikke bygget.
- **Frakten er et eget trinn uten noe å velge.** Et helt kort med nummer 2 for én linje.
- **Fristen står ikke i kassen.** Punktet sier «gratis avbestilling fram til fristen», men ikke hvilken dag det er.
- **Ingenting sier når pengene trekkes, eller hvem de går til.** Med testbetalingen spilte det ingen rolle. Med kort er det det viktigste kunden lurer på.
- **Betalingsmåten ser ut som et valg** (et kort med kant), selv om det bare er én.
- **«Trykker du to ganger, blir det likevel bare én bestilling»** forklarer systemet, ikke noe kunden trenger.
- **Org.nr. står uten mellomrom** (912345602). Kvitteringsskissen har 912 345 678.
- **Et brett fra en innlogging som har gått ut, kommer ikke til kassen.** Sett: droppsiden viste brettet («9 plugger · 435 kr»), men «Til bestilling» sendte meg tilbake til droppet, uten beskjed. `GET /store/brett/<id>/kasse` svarte 404 «Fant ikke brettet» med og uten den utløpte innloggingen. Jeg måtte slette kaken for å komme videre. [INFERENCE] Brettet hører til en kunde, og en anonym forespørsel får ikke se det, mens droppsiden leser det en annen vei.
- **Kvitteringen har én linje «Rabatt».** Med en rabattkode i tillegg til mengderabatten må de stå hver for seg.

Skjermbilder: `/tmp/kd-dagens-kasse-1440.png`, `/tmp/kd-dagens-kasse-steg3-1440.png`, `/tmp/kd-dagens-kasse-390.png`, `/tmp/kd-dagens-kasse-390-topp.png`.

## 2. Hva som selges, og hvordan det bør handles

| Hva | Kunden oppgir | Adresse | Antall og navn | Tid | Henting | Avbestilling | Angrerett | Kasse |
|---|---|---|---|---|---|---|---|---|
| **Plugger i et dropp** (bygges nå) | Navn, e-post, adresse, telefon (valgfritt), melding (valgfritt) | Ja, sendes i posten | Antall plugger, ingen navn | Sendeuke, uker fram | Ikke nå. Senere: hentested og dag, valgt av bonden | Gratis til fristen. Bindende i sluttsalget | Nei, levende planter (§ 22 b) | Varekassen |
| **Tillegg til en bestilling** (finnes) | Ingenting nytt. Adressen og e-posten er bestillingens | Arves | Antall plugger | Samme pakke | Som bestillingen | Som bestillingen. I sluttsalget bindende | Nei | Varekassen uten trinn 1 |
| **Kurs med betalte plasser** (senere) | Gang, antall plasser, navn på hver deltaker, e-post, telefon, melding | Nei | Plasser, ett navn per plass | Fast dato og klokkeslett | Møt opp på stedet | Bondens regel, for eksempel gratis til 14 dager før. Avlyst: alt tilbake | Nei, fritidsaktivitet med fast dato (§ 22 m) | Plasskassen |
| **Selvplukk med bestilt tid** (senere) | Dag og tidsrom, antall bøtter eller personer, navn, e-post, telefon | Nei | Bøtter eller personer | Tidsluke | På gården | Bondens regel, for eksempel til dagen før | [INFERENCE] § 22 m, må vurderes | Plasskassen |
| **Buketter som hentes** (senere) | Hentedag og hentested, navn, e-post, telefon | Nei, eller levering i nærområdet | Antall | Hentedag | Ja | Bondens regel, for eksempel til tre dager før | Nei, friske blomster (§ 22 b) | Varekassen med henting som leveringsvalg |
| **Betal til bonden** med QR-kode (senere) | Beløp eller vare, e-post hvis hun vil ha kvittering | Nei | Nei | Nå | Kjøpt på stedet | Avtales med bonden | Ikke fjernsalg når kunden står i boden [INFERENCE] | Egen kort side |

### Én kasse eller flere

**Valget: én betalingsdel, tre løp.** Ikke én kasse med trinn som slås av og på, og ikke tre kasser som hver har sin betaling.

1. **Varekassen** (`/bonde/<bonde>/dropp/<dropp>/kasse`): brett, levering, betaling. Plugger og tillegg nå. Buketter og frø senere, med henting som et valg i leveringstrinnet.
2. **Plasskassen** (for eksempel `/bonde/<bonde>/kurs/<kurs>/pamelding`): gang, plasser og deltakere, betaling. Kurs, selvplukk med tid og åpen hage med billett.
3. **Betal til bonden** (for eksempel `/bonde/<bonde>/betal`): beløp, betal. Én skjerm, for telefonen i en bod.

Det de deler, er det som skal være likt overalt: kortfeltet med tilstandene, «Slik går betalingen», selgeren, punktene kunden sier ja til (med punkter per type), testmerket, kvitteringen og e-posten.

Hvorfor ikke én kasse med brytere:

- **Spørsmålene er forskjellige, ikke bare flere eller færre.** Varekassen spør hvor pakken skal. Plasskassen spør hvem som kommer, og når. Et skjema som skal kunne begge deler, blir en samling unntak, både i koden og for kunden.
- **Tiden betyr forskjellige ting.** «Sendes i april» er et løfte om en uke. «Lørdag 13. mars kl. 11» er en avtale. Avbestillingsregelen henger på hver sin dato: fristen i droppet, eller dager før kurset.
- **Det er forskjellige ting i Medusa.** Et brett er en handlekurv med frakt, lager og lås per dropp. En plass er en påmelding med plasser per gang. Å late som en påmelding er en handlekurv, gir en kasse som må forklare frakt som ikke finnes.
- **Kunden kjøper sjelden begge deler samtidig.** Kurset er i mars og pluggene kommer i april, ofte fra forskjellige bønder. To betalinger er riktig. På kvitteringen kan det stå «Bonden har også kurs».

Hvorfor ikke tre helt egne kasser: betalingen er der feilene koster penger. Den skal bygges og prøves én gang.

Skissen [`kasse-kurs.html`](../design/blaatrykk/kasse-kurs.html) viser plasskassen: samme betalingsdel, men gangene, plasstelleren og navnefeltene foran, kurset til høyre der brettet står, ingen frakt, og bondens avbestillingsregel i punktene. Det som trengs i modellen før den kan bygges: prisen som tall (`hendelse.pris` er tekst i dag), en avbestillingsregel per hendelse (dager før), og navn per plass på påmeldingen.

## 3. Pluggkassen som bygges nå

### Oppbygningen

- **Venstre:** «Tilbake til {dropp}», «Bestilling», ingressen, sluttsalgsfeltet (bare i sluttsalget), trinn 1 «Sendes til» (adressen og frakten som én linje), trinn 2 «Betaling».
- **Høyre:** brettet, som står fast mens siden ruller: hodene, linjene, summen med rabattene hver for seg, «Å betale», merverdiavgiften, rabattkoden (bare i sluttsalget), «Endre brettet», og selgeren.
- **Mobil:** brettet er lukket til én linje øverst (tre hoder, «Brettet ditt», antall plugger, summen og en pil) og åpnes med et trykk. Så sluttsalgsfeltet, trinnene, og selgeren nederst. Knappen er hele bredden og kan brytes.
- **Trinn 1 er som i dag** (e-post, navn, adresse, telefon, melding, e-post om droppet, land). Bare frakten flyttes inn, under adressen.

### Betalingstrinnet

Rekkefølgen, ovenfra:

1. **Testmerket** (bare med testnøkler): et stiplet felt, «Testbetaling. Ingen penger trekkes.» og «Bruk testkortet 4242 4242 4242 4242, en dato fram i tid og tre sifre.»
2. **Kortfeltet:** Kortnummer, Utløpsdato, Sikkerhetskode. Under: en liten lås og «Kortnummeret går rett til Stripe. Verken Blomsterkollektivet eller bonden ser det.»
3. **Slik går betalingen**, to linjer med ikon:
   - «Du betaler **Blom i vase**, som er selgeren. Betalingen går gjennom Stripe, og beløpet står med bondens navn på kontoutskriften.»
   - «Kortet trekkes nå. Pluggene sendes: april 2027.»
4. **Dette sier du ja til** (punktene, se tekstene) og avkryssingen.
5. **Meldingen,** hvis noe gikk galt.
6. **Knappen** «Bestill og betal 1 091,50 kr», og ved siden av (under på mobil): «Avbestiller du innen 28. februar, får du alle pengene tilbake.» eller i sluttsalget «Bestillingen er bindende og kan ikke avbestilles.»

Hvorfor avkryssingen blir stående: backend krever `vilkar: true`, og tidspunktet lagres på ordren og vises på kvitteringen. Den koster ett trykk.

**Stripe-oppsettet for kortfeltet:**

- **Laget uten betaling:** `elements({ mode: "payment", amount, currency: "nok", captureMethod: "manual", paymentMethodTypes: ["card"] })`. Når kunden trykker: `elements.submit()`, så lager serveren betalingen med summen fra Medusa og den summen kunden så, og svarer med `client_secret` eller en feilkode. Så `stripe.confirmPayment({ elements, clientSecret, redirect: "if_required", confirmParams: { return_url, payment_method_data: { billing_details } } })`. Fordi betalingen lages ved trykket, blir kortet stående i feltet hvis summen har endret seg, og det lages ingen betaling hos Stripe for hver som bare ser på kassen.
- **Direkte betaling:** `loadStripe(NEXT_PUBLIC_STRIPE_KEY, { stripeAccount: <bondens konto> })`. Betalingen ligger på bondens konto, så Stripe.js må vite hvilken.
- **Feltene:** `fields: { billingDetails: { name: "never", email: "never", address: { country: "never", postalCode: "never" } } }`. Navn, e-post, land (NO) og postnummer sendes med fra trinn 1. Ingen Link, ingen Apple Pay eller Google Pay nå (`wallets: { applePay: "never", googlePay: "never" }`).
- **Språket:** `locale` er butikkens (`nb`, `sv`, `da`, `en`). Tekstene i feltet og feilmeldingen under det er Stripes egne.
- **Utseendet** (Appearance API): `theme: "flat"`, `variables: { colorPrimary: "#5E1A2B", colorBackground: "#FFFFFF", colorText: "#000000", colorDanger: "#B3402E", fontFamily: "Manrope, system-ui, sans-serif", fontSizeBase: "16px", borderRadius: "999px", spacingUnit: "4px" }`, `rules: { ".Input": { border: "1px solid color-mix(in srgb, #000 22%, #fff)", padding: "13px 20px" }, ".Input:focus": { outline: "2px solid #000" }, ".Label": { fontWeight: "600", fontSize: "14.5px" } }`, og `fonts: [{ cssSrc: <Manrope fra butikken> }]`. Da ser feltene ut som feltene i trinn 1.

### Tilstandene

| Tilstand | Kunden ser | Hva som skjer |
|---|---|---|
| **Laster** | Tre tomme felt som puster. Knappen er sperret | Stripe.js og feltet hentes |
| **Kortfeltet lastet ikke** | «Kortfeltet kunne ikke lastes. Last siden på nytt.» | Stripe.js nådde ikke fram (nett, blokkering) |
| **Klar** | «Bestill og betal 1 091,50 kr» | |
| **Betaler** (etter trykket) | Knappen «Betaler …» med et lite hjul, feltene og avkryssingen står stille. «Ikke lukk siden. Det tar noen sekunder.» | Betalingen lages, kortet bekreftes, ordren lages under låsene, og beløpet trekkes. Så kvitteringen |
| **Dobbelt trykk** | Ingenting nytt. Knappen er sperret fra første trykk | Ett kort kan bare bekreftes én gang, og fullføringen gir samme ordre to ganger. En annen fane sendes til kvitteringen |
| **3D Secure** | Bankens boks over kassen (Stripes). Knappen «Venter på banken …» | `redirect: "if_required"` holder kunden på siden |
| **3D Secure med retur** (noen banker sender videre) | `/…/kasse/betalt`: «Vi gjør ferdig bestillingen …», så kvitteringen | Ruten fullfører og sender videre med bare stien i `Location` (AGENTS.md 2026-12-22) |
| **Avbrutt i banken** | «Betalingen ble ikke godkjent hos banken, og ingenting er trukket. Lukket du vinduet fra banken, kan du trykke på knappen igjen.» | Kortet er ikke bekreftet |
| **Kortet avvist** | Stripes melding under kortnummeret («Kortet ble avvist.» på Stripes norsk). Over knappen: «Kortet ble avvist, og ingenting er trukket. Sjekk tallene, prøv et annet kort, eller spør banken din hvorfor.» Knappen virker igjen | |
| **Utsolgt i siste sekund** | «Det er bare 3 igjen av Red Velvet Scoop.» (backends melding) og «Noen bestilte samtidig med deg. Bestillingen er ikke lagt inn, og ingenting er trukket fra kortet. Du kan se et reservert beløp i nettbanken en kort stund. Det forsvinner av seg selv.» og «Endre brettet». Knappen er sperret til brettet er endret | Kortet var bekreftet (`requires_capture`), validate-kroken sa nei, og betalingen er kansellert |
| **Droppet stengte** | «Droppet stengte før bestillingen var ferdig.» og «Bestillingen er ikke lagt inn, og ingenting er trukket fra kortet.» og teksten om reservert beløp. Knappen: «Droppet er stengt» | Som over |
| **Summen er endret** (koden stoppet, et rabattrinn endret) | «Rabattkoden SCOOP20 er stoppet av bonden, og summen er endret.» eller «Summen er endret til 1 091,50 kr.» og «Ingenting er trukket. Se over brettet, og trykk på knappen igjen hvis du vil bestille.» Summen i brettet og på knappen er den nye. Kortet står i feltet | Serveren sammenligner summen kunden så, med Medusas, før betalingen lages |
| **Bonden er ikke klar** | Ingen kortfelt. «Blom i vase kan ikke ta imot kortbetaling ennå.» og «Ingenting er trukket, og brettet ditt blir liggende. Prøv igjen senere.» | Bonden mangler `utbetaling_klar`. Bør ikke skje, fordi droppet ikke kan åpnes før hun er klar |
| **Ukjent svar** (nettet falt bort etter trykket) | «Vi fikk ikke svar fra betalingen.» og «Sjekk e-posten din før du prøver igjen. Har du fått kvittering, er bestillingen lagt inn.» | Lastes siden på nytt og brettet er kjøpt, sendes hun til kvitteringen, som i dag |

Serveren bør svare med en kode (`avvist`, `utsolgt`, `stengt`, `endret`, `ikke_klar`) og meldingen, så butikken kan velge riktig tekst og om knappen skal virke.

### Testmodus

Når butikkens nøkkel begynner med `pk_test_`, og når betalingen har `livemode: false`:

- Kassen: testmerket øverst i betalingen, og punktet «Dette er en testbestilling. Ingen penger trekkes.»
- Kvitteringen: «Testbetaling. Ingen penger er trukket.» under nummeret. Kortet vises likevel («Visa som slutter på 4242»), så det kan prøves.
- E-postene: det samme som kvitteringen (se e-postdesignet).
- Bondens side: «Testmodus. Ingen ekte penger.» under ingressen.

### Rabattkoden

- **Hvor:** i brettet, under summen, både på droppsiden og i kassen. Det er samme handlekurv og samme sum, og kunden skal se prisen mens hun velger, ikke først i kassen.
- **Når:** bare i sluttsalget. Før fristen finnes ikke feltet, så kassen sender ingen ut for å lete etter koder.
- **Lukket:** «Har du en rabattkode?» Et trykk åpner feltet «Rabattkode» med knappen «Bruk». Koden skrives med store bokstaver, uten mellomrom.
- **Lagt på:** en lys rad med «SCOOP20 · 20 % på pluggene» og × for å ta den bort.
- **Fra lenken** (`…/dropp/scoop?kode=SCOOP20`): koden legges på brettet når siden åpnes, og `?kode=` tas bort fra adressen. Raden sier «Lagt på fra lenken du åpnet.» På droppsiden står i tillegg i sluttsalgsbåndet: «Rabattkoden SCOOP20 er lagt på brettet ditt. Den gir 20 % på pluggene, i tillegg til mengderabatten.» Er brettet tomt, huskes koden og legges på med første plugg: «Rabattkoden SCOOP20 blir lagt på når du legger noe på brettet.»
- **Lenken før fristen:** koden legges ikke på. Båndet sier «Koden SCOOP20 virker fra 1. mars.» og «Den gjelder sluttsalget, når bestillingsfristen er ute. Det du bestiller før det, kan avbestilles gratis fram til 28. februar.»
- **Feilene** står rett under feltet, og det kunden skrev, blir stående:
  - Ukjent: «Vi finner ingen kode som heter SCOOP20 i dette droppet. Sjekk at den er skrevet riktig.»
  - Før fristen: «Koden virker fra 1. mars, når bestillingsfristen er ute.»
  - Bare kjøpere: «Koden gjelder bare for dem som alt har bestilt i Scoop, når de legger til på bestillingen sin. Har du bestilt, bruk lenken «Legg til flere plugger» i kvitteringen.»
  - Stoppet: «Koden er stoppet av bonden og virker ikke lenger.»
  - Bare pakker på brettet: «Koden gjelder enkeltplugger, ikke ferdige pakker. Legg til en sort for å få rabatten.»
- **I summen,** hver på sin linje:
  - `−10 %` Du har 15 plugger −112,50 kr
  - `−20 %` Rabattkode SCOOP20 −202,50 kr, med «På pluggene, etter mengderabatten» under
- **Hvordan Medusa regner to prosenter:** den andre trekkes av det som er igjen etter den første (lest i `calculateAdjustmentAmountFromPromotion`, `@medusajs/utils` 2.25). Backend har prøvd det på et brett: en linje til 300 kr med 10 % mengderabatt og 20 % kode blir 216 kr, og koden er 20 % av 270 kr (kommentaren i `apps/backend/src/lib/rabattkode.ts`). Skissene viser det samme: mengderabatten først, koden av resten. Beløpene på linjene er uansett Medusas.
- **Kvitteringen** har de samme to linjene, med «Mengderabatt» i stedet for «Du har 15 plugger».

### Sluttsalget

Før fristen er alt som i dag, pluss datoen:

- Droppsiden, faktaraden: «Bestill innen · 28. februar · 12 dager igjen. Gratis avbestilling til da».
- Brettet: «Du ser frakten og hele summen før du betaler. Gratis avbestilling fram til 28. februar.»
- Kassen: ingressen slutter med «Du kan avbestille gratis fram til 28. februar.», punktet om avbestilling har datoen, og teksten ved knappen sier det samme.

I sluttsalget (etter `frist_at`, fram til `stenger_at`):

- **Droppsiden, faktaraden:** første felt blir «Sluttsalg til · 7. mars · 5 dager igjen. Det du bestiller nå, er bindende», med «Sluttsalg» som en liten burgunder lapp.
- **Droppsiden, bånd over sortene:** lappen «Sluttsalg», «Fristen var 28. februar. Nå selges det som er igjen.» og «Du kan bestille fram til droppet lukker for pakking søndag 7. mars. Bestillingen er bindende og kan ikke avbestilles.»
- **Sortene:** overskriften blir «Det som er igjen». Hver sort viser «12 igjen», og «Bare 3 igjen» i burgunder når det er få. Utsolgte sorter står blekt med «Utsolgt», så kunden ser hva som fantes.
- **Brettet:** «Du ser hele summen før du betaler. Bestillinger i sluttsalget er bindende.»
- **Kassen:** feltet øverst, før trinn 1: «Sluttsalg. Dette er det som er igjen i Scoop.» og «Fristen for å bestille var 28. februar. Det du bestiller nå, er bindende og kan ikke avbestilles. Droppet lukker for pakking søndag 7. mars.» Punktet om avbestilling byttes med sluttsalgspunktet, og teksten ved knappen er «Bestillingen er bindende og kan ikke avbestilles.»
- **Tillegg i sluttsalget:** det samme. Det som legges til, er bindende, selv om bestillingen fra før kunne vært avbestilt.

### Kvitteringen etter kortbetaling

- **Takken:** «Takk, Kari!» og «Blom i vase har fått bestillingen din, og kortet ditt er trukket. Kvitteringen er sendt til kari.nordmann@gmail.com.» Med testbetaling: uten «og kortet ditt er trukket».
- **Linjen under:** «Bestilling **nr. 1042**», «Lagt inn **23. desember 2026**», «Betalt med [VISA] **Visa som slutter på 4242**». Kortmerket og de fire sifrene kommer fra Stripe (`payment_method.card.brand` og `last4`), og lagres på ordren når beløpet trekkes.
- **Hva skjer nå,** fire kort:
  - «Nå»: «Pluggene er satt av til deg. Du har betalt 1 091,50 kr.»
  - «Fram til 28. februar»: «Du kan legge til flere plugger uten ny frakt. Vil du avbestille, skriv til Blom i vase og oppgi nummeret 1042. Da får du alle pengene tilbake på kortet.» I sluttsalget: «Fram til 7. mars»: «Du kan legge til flere plugger uten ny frakt. Bestillingen er bindende, fordi den er gjort i sluttsalget.»
  - «April 2027»: «Pluggene pakkes og sendes, alt i samme pakke. Du får e-post med sporingsnummeret når pakken er sendt.»
  - «Spørsmål?»: som i dag.
- **Summen:** som i kassen, med «Betalt», og under: «Herav merverdiavgift 218,30 kr. Trukket fra Visa som slutter på 4242, 23. desember 2026.»
- **Selgeren:** som i dag, pluss «Betalingen gikk gjennom Stripe, rett til Blom i vase.»
- **Punktene** med datoen hun sa ja, og knappene «Legg til flere plugger» og «Se alt fra Blom i vase», som i dag.

### Bondens side: «Sluttsalg og rabattkode» på `/admin/dropp/<dropp>`

Et nytt avsnitt rett under «Bestilling». Feltet «Bestillingsfrist» flyttes hit fra «Om droppet», fordi de to datoene må kontrolleres sammen.

- **Overskrift og forklaring:** «Sluttsalg og rabattkode» og «Etter bestillingsfristen kan du selge det som er igjen, fram til du lukker for pakking. Bestillinger i sluttsalget er bindende. En rabattkode virker bare i sluttsalget, så ingen kan avbestille og kjøpe det samme billigere.»
- **Tidslinjen:** tre deler, med den droppet er i, fylt: «Åpent for bestilling» (til og med 28. februar, kundene kan avbestille gratis), «Sluttsalg» (1. til 7. mars, det som er igjen, bindende, rabattkoden virker), «Lukket for pakking» (fra 8. mars, du pakker og sender i april 2027). Uten `stenger_at` er det bare to deler.
- **Datoene:** «Bestillingsfrist» med «Fram til denne dagen kan kundene avbestille gratis. Fristen kan bare flyttes senere.» og «Lukker for pakking» med «Valgfritt. Siste dag for sluttsalget. Står den tom, stenger droppet på fristen. Kan ikke være før fristen.» Knappen «Lagre datoene».
- **Statusen under «Bestilling»** sier begge: «Droppet er åpent for bestilling til og med 28. februar. Så er det sluttsalg til og med 7. mars.» I sluttsalget heter lappen «Sluttsalg», og teksten er «Fristen er ute. Kundene kan kjøpe det som er igjen til og med 7. mars. Bestillingene er bindende.»
- **Rabattkoden, ingen ennå:** «Lag en kode for å bli kvitt det som er igjen. Den virker fra 1. mars til droppet lukker for pakking. Du kan ha én kode om gangen.» Feltene «Kode» (forslag laget av droppnavnet og prosenten, «4 til 20 bokstaver og tall, uten mellomrom. Kundene skal kunne skrive den.»), «Rabatt» i prosent («Fra 5 til 70 prosent av prisen på pluggene.»), og «Hvem gjelder den for?» med «Alle i sluttsalget» (alle som bestiller etter fristen, også nye kunder) eller «Bare dem som alt har bestilt» (bare når de legger til på en bestilling de la inn før koden ble laget, en takk til dem som bestilte tidlig).
- **Hva kunden ender på:** «Slik blir prisen per plugg» med prisen nå (75 kr), med koden (60 kr), med koden og hvert rabattrinn (57 kr fra 6, 54 kr fra 12, «28 % under prisen»), og «Mengderabatten kommer på toppen av koden. Koden gjelder enkeltpluggene som er med i mengderabatten. Ferdige pakker og frakt er ikke med. Andelen vår regnes av det kunden betaler etter rabatten.» Har sortene ulik pris, vises den billigste og den dyreste. Tallene regnes av backend med samme regel som Medusa (prosentene ganges), ikke i nettleseren. Knappen «Lag koden».
- **Koden finnes:** koden stort, statuslappen («Virker fra 1. mars», «Virker nå», «Stoppet 3. mars kl. 10.12»), «20 % på pluggene · Alle i sluttsalget · Brukt i 4 bestillinger», lenken og koden med «Kopier lenken» og «Kopier koden», og «Del koden eller lenken selv, for eksempel i en melding eller på Instagram. Med lenken er koden lagt på brettet når kunden kommer.» Under står «Send koden på e-post»: hvor mange kjøpere som sa ja til e-post om droppet, og hvor mange følgere med «Nye dropp» på, får den, og én knapp, «Send koden», som spør før den sender til begge gruppene. Hver kode sendes én gang ([epost.md](epost.md), «Bygget»).
- **Stopp:** «Stopp koden», med «En kode kan ikke endres. Stopp den og lag en ny.» ved siden av. Et trykk spør: «Stoppe SCOOP20?» og «Kunder som har koden på brettet, mister rabatten før de betaler. Bestillinger som er betalt, beholder den. Du kan ikke slå den på igjen, men du kan lage en ny kode.» med «Ja, stopp koden» og «Avbryt». Etterpå: «Kunder som hadde koden på brettet, får vite at den er stoppet før de betaler. Bestillinger som alt er betalt, beholder rabatten.» og «Lag ny kode».

Hvorfor en kode ikke kan endres: kunder har den på brettet med en pris de har sett. Å endre prosenten under dem gir «summen er endret» for alle. Stopp og ny kode er tydelig for begge.

### Bondens side: `/admin/utbetaling`

Nytt punkt «Utbetaling» i menyen, etter «Påmeldinger». Siden heter ikke «koble-til», for `/admin/koble-til` er alt innloggingen for KI.

- **Ingressen:** «Kundene betaler deg med kort gjennom Stripe. Du er selgeren, og pengene går til din konto hos Stripe. Vi holder utbetalingen til pakken er sendt.»
- **Ikke koblet til:** «Koble til Stripe», «Stripe er betalingsselskapet. Før du kan ta imot betaling, må de vite hvem du er og hvor pengene skal. Det krever loven.», «Dette trenger du»: organisasjonsnummeret, kontonummeret, BankID eller pass, omtrent ti minutter. Knappen «Koble til Stripe» og «Du sendes til Stripe og kommer tilbake hit.» Under: «Droppene dine kan ikke åpne for bestilling før du er koblet til.»
- **Stripe trenger mer:** lappen «Stripe trenger mer fra deg», listen over det som mangler (fra `requirements.currently_due`, oversatt til vanlige ord), det som er på plass med grønn prikk, «Fortsett hos Stripe», og «Det du har fylt ut, er lagret hos Stripe.»
- **Stripe sjekker:** «Stripe sjekker opplysningene» og «Det tar vanligvis noen minutter, av og til et par dager. Du får e-post når du kan ta imot betaling.»
- **Klar:** lappen «Klar til å ta betalt», «Utbetalingene går til kontoen som slutter på 1234. Du endrer den hos Stripe.» og «Åpne oversikten hos Stripe» (Express-oversikten).
- **Saldo,** tre tall: «Holdes til pakkene er sendt» (med hvor mange bestillinger i hvilke dropp), «På vei til banken» («Kommer vanligvis innen to virkedager»), «Utbetalt i år». Under: «Når du merker en bestilling som sendt, blir pengene for den frigitt, og vi betaler dem ut neste natt. Det som ikke er sendt etter 85 dager, betales ut likevel, fordi Stripe ikke kan holde pengene lenger enn 90 dager.»
- **Utbetalinger:** dato, hvor mange bestillinger i hvilket dropp, beløp, og lappen «På vei», «Utbetalt» eller «Feilet. Sjekk kontonummeret hos Stripe.»
- **Hva Stripe tar, og hva vi tar:** et regnestykke for én bestilling med bondens eget nivå: «Kunden betaler 1 091,50 kr», «Stripe tar 2,4 % og 2 kr for et norsk kort −28,20 kr», «Vi tar 4 % av pluggene etter rabatt (1 012,50 kr) −40,50 kr», «Du får 1 022,80 kr». Under: frakten er hennes, andelen per nivå (4, 3 og 2 %), kort utenfor EØS (3,25 % og 2 kr), refusjon (andelen tilbake, Stripes gebyr ikke), og at koblingen er gratis. Synlig også før hun kobler til.
- **Admin-forsiden og droppene:** er hun ikke klar, står en lapp på `/admin` og ved «Åpne for bestilling»: «Koble til Stripe før du åpner droppet.» med lenke hit.

### Tekstene

Klare til å legges i `apps/storefront/src/i18n/meldinger/nb/`. Sv, da og en oversettes som før ([ORDLISTE.md](../apps/storefront/src/i18n/ORDLISTE.md)). Nøkler som finnes, og som endres, er merket «endret».

`kasse.json`:

```json
{
  "ingressFrist": "Du bestiller fra <b>{merke}</b>. Alt på brettet sendes samlet: {sendes}. Du kan avbestille gratis fram til {frist}.",
  "sluttsalg": {
    "merke": "Sluttsalg",
    "tittel": "Dette er det som er igjen i {dropp}.",
    "tekst": "Fristen for å bestille var {frist}. Det du bestiller nå, er bindende og kan ikke avbestilles. Droppet lukker for pakking {stenger}."
  },
  "betaling": {
    "testTittel": "Testbetaling. Ingen penger trekkes.",
    "testTekst": "Bruk testkortet 4242 4242 4242 4242, en dato fram i tid og tre sifre.",
    "sikker": "Kortnummeret går rett til Stripe. Verken Blomsterkollektivet eller bonden ser det.",
    "hvem": "Du betaler <b>{merke}</b>, som er selgeren. Betalingen går gjennom Stripe, og beløpet står med bondens navn på kontoutskriften.",
    "naar": "Kortet trekkes nå. Pluggene sendes: {sendes}.",
    "knapp": "Bestill og betal {sum}",
    "betaler": "Betaler …",
    "venterBank": "Venter på banken …",
    "ikkeLukk": "Ikke lukk siden. Det tar noen sekunder.",
    "underFrist": "Avbestiller du innen {frist}, får du alle pengene tilbake.",
    "underSlutt": "Bestillingen er bindende og kan ikke avbestilles.",
    "stengtKnapp": "Droppet er stengt",
    "fullforer": "Vi gjør ferdig bestillingen …",
    "feil": {
      "lasting": "Kortfeltet kunne ikke lastes. Last siden på nytt.",
      "avvistTittel": "Kortet ble avvist, og ingenting er trukket.",
      "avvist": "Sjekk tallene, prøv et annet kort, eller spør banken din hvorfor.",
      "bankTittel": "Betalingen ble ikke godkjent hos banken, og ingenting er trukket.",
      "bank": "Lukket du vinduet fra banken, kan du trykke på knappen igjen.",
      "utsolgt": "Noen bestilte samtidig med deg. Bestillingen er ikke lagt inn, og ingenting er trukket fra kortet.",
      "reservert": "Du kan se et reservert beløp i nettbanken en kort stund. Det forsvinner av seg selv.",
      "stengtTittel": "Droppet stengte før bestillingen var ferdig.",
      "stengt": "Bestillingen er ikke lagt inn, og ingenting er trukket fra kortet.",
      "endretTittel": "Summen er endret til {sum}.",
      "kodeStoppetTittel": "Rabattkoden {kode} er stoppet av bonden, og summen er endret.",
      "endret": "Ingenting er trukket. Se over brettet, og trykk på knappen igjen hvis du vil bestille.",
      "ikkeKlarTittel": "{merke} kan ikke ta imot kortbetaling ennå.",
      "ikkeKlar": "Ingenting er trukket, og brettet ditt blir liggende. Prøv igjen senere.",
      "ukjentTittel": "Vi fikk ikke svar fra betalingen.",
      "ukjent": "Sjekk e-posten din før du prøver igjen. Har du fått kvittering, er bestillingen lagt inn."
    }
  },
  "vilkar": {
    "frist": "Du kan avbestille gratis fram til {frist}, og får da alle pengene tilbake. Etter fristen er bestillingen bindende. Det er ikke angrerett på levende planter.",
    "utenFrist": "Du kan avbestille gratis til bonden stenger droppet for bestilling. Det er ikke angrerett på levende planter.",
    "sluttsalg": "Dette er sluttsalget etter bestillingsfristen. Bestillingen er bindende og kan ikke avbestilles. Det er ikke angrerett på levende planter.",
    "lenker": "Les <vilkar>kjøpsvilkårene</vilkar> og <personvern>personvernerklæringen</personvern>."
  },
  "brett": {
    "mengderabatt": "Mengderabatt",
    "kode": "Rabattkode {kode}",
    "kodeUnder": "På pluggene, etter mengderabatten",
    "visBrett": "Vis brettet",
    "medKode": "med rabattkode"
  },
  "rabattkode": {
    "apne": "Har du en rabattkode?",
    "felt": "Rabattkode",
    "bruk": "Bruk",
    "lagt": "{prosent} % på pluggene",
    "fraLenke": "Lagt på fra lenken du åpnet.",
    "taBort": "Ta bort rabattkoden {kode}",
    "barePakker": "Koden gjelder enkeltplugger, ikke ferdige pakker. Legg til en sort for å få rabatten."
  },
  "selger": {
    "stripe": "Betalingen gikk gjennom Stripe, rett til {merke}."
  },
  "kvittering": {
    "mottattKort": "{merke} har fått bestillingen din, og kortet ditt er trukket. Kvitteringen er sendt til {epost}.",
    "mottattTest": "{merke} har fått bestillingen din. Kvitteringen er sendt til {epost}.",
    "betaltMedKort": "Betalt med <b>{kort} som slutter på {siste}</b>",
    "trukket": "Trukket fra {kort} som slutter på {siste}, {dato}.",
    "naTekst": "Pluggene er satt av til deg. Du har betalt {sum}.",
    "fristTittel": "Fram til {dato}",
    "fristTekst": "Du kan legge til flere plugger uten ny frakt. Vil du avbestille, skriv til {merke} og oppgi nummeret {nummer}. Da får du alle pengene tilbake på kortet.",
    "sluttTekst": "Du kan legge til flere plugger uten ny frakt. Bestillingen er bindende, fordi den er gjort i sluttsalget.",
    "sendesTekst": "Pluggene pakkes og sendes, alt i samme pakke. Du får e-post med sporingsnummeret når pakken er sendt.",
    "test": "Testbetaling. Ingen penger er trukket."
  }
}
```

Feilene for rabattkoden kommer fra backend, som kontrollerer koden (`rabattkodeFeil` i `apps/backend/src/lib/rabattkode.ts`). Tekstene til nøklene der, i `apps/backend/src/lib/tekster/nb.ts`:

```ts
"feil.rabattkode.ukjent": "Vi finner ingen kode som heter {kode} i dette droppet. Sjekk at den er skrevet riktig.",
"feil.rabattkode.stoppet": "Koden er stoppet av bonden og virker ikke lenger.",
"feil.rabattkode.forFristen": "Koden virker fra {dato}, når bestillingsfristen er ute.",
"feil.rabattkode.ingenSluttsalg": "Droppet har ikke noe sluttsalg etter fristen, så koden virker ikke.",
"feil.rabattkode.bareKjopere": "Koden gjelder bare for dem som alt har bestilt i {dropp}, når de legger til på bestillingen sin. Har du bestilt, bruk lenken «Legg til flere plugger» i kvitteringen.",
```

Endret: `betaling.knapp` er den samme, `betaling.knappTest` og `betaling.enGang` tas bort, `vilkar.lenker` mister setningen om avbestilling (den står nå i `vilkar.frist` eller `vilkar.sluttsalg`), `kvittering.naTekst`, `kvittering.sendesTekst` og `kvittering.test` får ny tekst. `frakt.navn` og `frakt.under` brukes i frakt-linjen i trinn 1.

`dropp.json`, under `side`:

```json
{
  "sluttsalgTil": "<merke>Sluttsalg</merke> til",
  "bestillInnenMer": "{antall, plural, one {# dag} other {# dager}} igjen. Gratis avbestilling til da",
  "sluttsalgMer": "{antall, plural, one {# dag} other {# dager}} igjen. Det du bestiller nå, er bindende",
  "sluttTittel": "Fristen var {frist}. Nå selges det som er igjen.",
  "sluttTekst": "Du kan bestille fram til droppet lukker for pakking {stenger}. Bestillingen er bindende og kan ikke avbestilles.",
  "kodeLagt": "<b>Rabattkoden {kode} er lagt på brettet ditt.</b> Den gir {prosent} % på pluggene, i tillegg til mengderabatten.",
  "kodeLegges": "<b>Rabattkoden {kode} blir lagt på når du legger noe på brettet.</b> Den gir {prosent} % på pluggene, i tillegg til mengderabatten.",
  "kodeForTittel": "Koden {kode} virker fra {dato}.",
  "kodeForTekst": "Den gjelder sluttsalget, når bestillingsfristen er ute. Det du bestiller før det, kan avbestilles gratis fram til {frist}.",
  "igjenTittel": "Det som er igjen",
  "igjen": "{antall} igjen",
  "bareIgjen": "Bare {antall} igjen",
  "forKassenFrist": "Du ser frakten og hele summen før du betaler. Gratis avbestilling fram til {frist}.",
  "forKassenSlutt": "Du ser hele summen før du betaler. Bestillinger i sluttsalget er bindende."
}
```

`admin.json`:

```json
{
  "hode": { "utbetaling": "Utbetaling" },
  "dropp": {
    "endre": {
      "ingress": "Droppet er lagt ut. Du kan endre teksten, bildet og fristene, legge til sorter og endre antallet. Det kundene allerede har bestilt, står fast.",
      "statusApentSlutt": "Droppet er åpent for bestilling til og med {frist}. Så er det sluttsalg til og med {stenger}.",
      "statusSlutt": "Fristen er ute. Kundene kan kjøpe det som er igjen til og med {stenger}. Bestillingene er bindende.",
      "lappSlutt": "Sluttsalg"
    },
    "sluttsalg": {
      "tittel": "Sluttsalg og rabattkode",
      "tekst": "Etter bestillingsfristen kan du selge det som er igjen, fram til du lukker for pakking. Bestillinger i sluttsalget er bindende. En rabattkode virker bare i sluttsalget, så ingen kan avbestille og kjøpe det samme billigere.",
      "apent": "Åpent for bestilling",
      "apentTekst": "Til og med {frist}. Kundene kan avbestille gratis.",
      "slutt": "Sluttsalg",
      "sluttTekst": "{fra} til {stenger}. Det som er igjen. Bindende. Rabattkoden virker.",
      "lukket": "Lukket for pakking",
      "lukketTekst": "Fra {dato}. Du pakker og sender: {sendes}.",
      "frist": "Bestillingsfrist",
      "fristHjelp": "Fram til denne dagen kan kundene avbestille gratis. Fristen kan bare flyttes senere.",
      "stenger": "Lukker for pakking",
      "stengerHjelp": "Valgfritt. Siste dag for sluttsalget. Står den tom, stenger droppet på fristen. Kan ikke være før fristen.",
      "stengerForFrist": "Lukker for pakking kan ikke være før bestillingsfristen.",
      "lagre": "Lagre datoene"
    },
    "rabattkode": {
      "tittel": "Rabattkode",
      "ingen": "Lag en kode for å bli kvitt det som er igjen. Den virker fra {fra} til droppet lukker for pakking. Du kan ha én kode om gangen.",
      "kode": "Kode",
      "kodeHjelp": "4 til 20 bokstaver og tall, uten mellomrom. Kundene skal kunne skrive den.",
      "prosent": "Rabatt",
      "prosentHjelp": "Fra 5 til 70 prosent av prisen på pluggene.",
      "hvem": "Hvem gjelder den for?",
      "alle": "Alle i sluttsalget",
      "alleTekst": "Alle som bestiller etter fristen, også nye kunder.",
      "kjopere": "Bare dem som alt har bestilt",
      "kjopereTekst": "Bare når de legger til på en bestilling de la inn før koden ble laget. En takk til dem som bestilte tidlig.",
      "prisTittel": "Slik blir prisen per plugg",
      "prisNa": "Prisen nå",
      "medKode": "Med koden, {prosent} %",
      "medKodeOgTrinn": "Med koden og {prosent} % fra {fra} plugger",
      "under": "{pris}, {prosent} % under prisen",
      "prisTekst": "Mengderabatten kommer på toppen av koden. Koden gjelder enkeltpluggene som er med i mengderabatten. Ferdige pakker og frakt er ikke med. Andelen vår regnes av det kunden betaler etter rabatten.",
      "lag": "Lag koden",
      "virkerFra": "Virker fra {dato}",
      "virker": "Virker nå",
      "stoppetDa": "Stoppet {tid}",
      "om": "{prosent} % på pluggene · {hvem}",
      "brukt": "Brukt i {antall, plural, one {# bestilling} other {# bestillinger}}",
      "kopierLenken": "Kopier lenken",
      "kopierKoden": "Kopier koden",
      "kopiert": "Kopiert",
      "del": "Del koden eller lenken selv, for eksempel i en melding eller på Instagram. Med lenken er koden lagt på brettet når kunden kommer.",
      "stopp": "Stopp koden",
      "kanIkkeEndres": "En kode kan ikke endres. Stopp den og lag en ny.",
      "stoppSporsmal": "Stoppe {kode}?",
      "stoppTekst": "Kunder som har koden på brettet, mister rabatten før de betaler. Bestillinger som er betalt, beholder den. Du kan ikke slå den på igjen, men du kan lage en ny kode.",
      "stoppJa": "Ja, stopp koden",
      "avbryt": "Avbryt",
      "stoppet": "Kunder som hadde koden på brettet, får vite at den er stoppet før de betaler. Bestillinger som alt er betalt, beholder rabatten.",
      "ny": "Lag ny kode"
    }
  },
  "utbetaling": {
    "meta": "Utbetaling",
    "tittel": "Utbetaling",
    "ingress": "Kundene betaler deg med kort gjennom Stripe. Du er selgeren, og pengene går til din konto hos Stripe. Vi holder utbetalingen til pakken er sendt.",
    "test": "Testmodus. Ingen ekte penger.",
    "kobleTittel": "Koble til Stripe",
    "kobleTekst": "Stripe er betalingsselskapet. Før du kan ta imot betaling, må de vite hvem du er og hvor pengene skal. Det krever loven.",
    "trenger": "Dette trenger du",
    "trengerOrgnr": "Organisasjonsnummeret til foretaket ditt",
    "trengerKonto": "Kontonummeret pengene skal til",
    "trengerId": "BankID eller pass, for å vise hvem du er",
    "trengerTid": "Omtrent ti minutter",
    "koble": "Koble til Stripe",
    "kobleUnder": "Du sendes til Stripe og kommer tilbake hit.",
    "ikkeApne": "Droppene dine kan ikke åpne for bestilling før du er koblet til.",
    "kontoTittel": "Kontoen din hos Stripe",
    "mangler": "Stripe trenger mer fra deg",
    "fortsett": "Fortsett hos Stripe",
    "lagret": "Det du har fylt ut, er lagret hos Stripe. Droppene dine kan ikke åpne for bestilling før dette er på plass.",
    "sjekker": "Stripe sjekker opplysningene",
    "sjekkerTekst": "Det tar vanligvis noen minutter, av og til et par dager. Du får e-post når du kan ta imot betaling.",
    "klar": "Klar til å ta betalt",
    "kontoen": "Utbetalingene går til kontoen som slutter på {siste}. Du endrer den hos Stripe.",
    "oversikt": "Åpne oversikten hos Stripe",
    "saldo": "Saldo",
    "holdes": "Holdes til pakkene er sendt",
    "holdesUnder": "{antall, plural, one {# bestilling} other {# bestillinger}} i {dropp} som ikke er merket sendt",
    "paVei": "På vei til banken",
    "paVeiUnder": "Kommer vanligvis innen to virkedager",
    "utbetaltAr": "Utbetalt i år",
    "regel": "Når du merker en bestilling som sendt, blir pengene for den frigitt, og vi betaler dem ut neste natt. Det som ikke er sendt etter 85 dager, betales ut likevel, fordi Stripe ikke kan holde pengene lenger enn 90 dager.",
    "utbetalinger": "Utbetalinger",
    "utbetalingLinje": "{antall, plural, one {# bestilling} other {# bestillinger}} i {dropp}",
    "lappPaVei": "På vei",
    "lappUtbetalt": "Utbetalt",
    "lappFeilet": "Feilet. Sjekk kontonummeret hos Stripe.",
    "prisTittel": "Hva Stripe tar, og hva vi tar",
    "prisEksempel": "Et eksempel: en bestilling på {plugger} plugger med mengderabatt, og {frakt} i frakt, med nivået {niva}.",
    "kundenBetaler": "Kunden betaler",
    "stripeTar": "Stripe tar 2,4 % og 2 kr for et norsk kort",
    "viTar": "Vi tar {prosent} % av pluggene etter rabatt ({belop})",
    "duFar": "Du får",
    "frakten": "Frakten er din. Vi tar ingen andel av den.",
    "nivaer": "Andelen vår er 4 % med Gratis, 3 % med Pro og 2 % med Premium.",
    "utenforEos": "Kort fra land utenfor EØS koster mer hos Stripe, 3,25 % og 2 kr.",
    "refusjon": "Refunderer du en bestilling, får du andelen vår tilbake i samme forhold. Stripe gir ikke tilbake det de tok.",
    "gratis": "Det koster ingenting å koble til Stripe, og ingenting i måneden.",
    "kobleForst": "Koble til Stripe før du åpner droppet."
  }
}
```

## 4. Byggeliste

I den rekkefølgen jeg ville bygget. Alle stier er i `apps/`. Det som står under backend, er det butikken trenger å få fra Medusa for å kunne vise designet. Selve betalingen, fristene og koden bygges etter modellen.

**Først: kortbetalingen i kassen.**

1. **Kortfeltet og betalingstrinnet.** NY `storefront/src/lib/bk/betaling/stripe.ts` (`test` når nøkkelen begynner med `pk_test_`), `lib/bk/betaling/typer.ts` og `index.ts`. `modules/bk/kasse/betaling.tsx` og NY `modules/bk/kasse/kortfelt.tsx` (`<Elements>` uten betaling, Appearance, `stripeAccount`, feltene uten navn, e-post og land). `lib/bk/kasse.ts`: `bestill()` kaller `POST /store/brett/:id/betaling` (under arbeid i backend) først når kunden trykker, og får `client_secret`. NY `app/(butikk)/bonde/[handle]/dropp/[dropp]/kasse/betalt/route.ts` for retur etter 3D Secure. `i18n/meldinger/{nb,sv,da,en}/kasse.json`. Det butikken trenger fra backend for dette: bondens konto, den publiserbare nøkkelen og testflagget allerede i `GET /store/brett/:id/kasse`, så feltet kan vises før betalingen lages. At `POST …/betaling` tar imot summen kunden så, og nekter med `endret` og den nye summen når Medusas er en annen. Og at feilene har en kode (`avvist`, `utsolgt`, `stengt`, `endret`, `ikke_klar`) ved siden av meldingen.
2. **Tilstandene og meldingene,** i de samme filene, og `styles/kasse.css` (`.kasse-melding`, hjulet på knappen, feltene som står stille).
3. **Rett mobilen og knappen.** `styles/kasse.css`: `min-width: 0` på alt i kolonnen, `white-space: normal` på betalingsknappen. `modules/bk/kasse/kassebrett.tsx`: knappen som lukker og åpner brettet på mobil (en liten klientkomponent rundt innholdet).
4. **To trinn og fristen i kassen.** `app/(butikk)/bonde/[handle]/dropp/[dropp]/kasse/page.tsx`: frakten inn i trinn 1, ingressen med fristen, «Trykker du to ganger …» bort. `modules/bk/kasse/felles.tsx`: `Vilkar` med fristen eller sluttsalget, `Selger` med org.nr. i grupper på tre. `lib/bk/kasse-typer.ts`: `dropp.frist`, `dropp.stenger`, `dropp.fase`. Backend `lib/kassevisning.ts` gir dem.
5. **Testmerket.** `modules/bk/kasse/betaling.tsx`, `modules/bk/kasse/kvittering.tsx`. Backend `lib/kassevisning.ts`: `test` også når betalingen har `livemode: false`.
6. **Kvitteringen med kort.** `modules/bk/kasse/kvittering.tsx` (takken, «Betalt med», fire kort, rabattene hver for seg, «Trukket fra …»), `lib/bk/kasse-typer.ts` (`betaling: { kort, siste, trukket_at }`, `sum.rabatter`). Backend: kortmerket og de fire sifrene lagres på ordren når beløpet trekkes, og `lesBestilling` gir dem.
7. **Brett som ikke kommer til kassen.** `kasse/page.tsx` og `lib/bk/kasse.ts` `hentKasse`: når brettet finnes i kaken men ikke kan leses, vis en beskjed på droppsiden («Logg inn igjen for å fortsette med brettet ditt»), ikke en stille omdirigering. Årsaken må finnes først (se «Det som ikke virker»).
8. **`/admin/utbetaling`.** NY `app/(butikk)/(bonde)/admin/utbetaling/page.tsx`, NY `modules/bk/utbetaling/utbetaling.tsx`, NY `lib/bk/utbetaling.ts`, NY `styles/utbetaling.css` (alt under `.utbetaling-side`, se AGENTS.md 2026-12-22), `modules/bk/bonde/bondehode.tsx` (`LENKER`), `i18n/meldinger/*/admin.json`. Lappen «Koble til Stripe før du åpner droppet» i `modules/bk/bonde/oversikt/` og ved «Åpne for bestilling».

**Så: sluttsalget og rabattkoden.**

9. **Fristene for bonden.** `modules/bk/bonde/droppendring.tsx`: avsnittet «Sluttsalg og rabattkode» med tidslinjen og de to datoene, «Bestillingsfrist» flyttes hit, statusen under «Bestilling». `admin.json`.
10. **Rabattkoden for bonden.** NY `modules/bk/bonde/rabattkode.tsx` (lag, kopier, stopp med spørsmålet), handlingene i `lib/bk/bonde.ts`. Prisene i «Slik blir prisen per plugg» fra backend.
11. **Droppsiden i sluttsalget.** `modules/bk/dropp/droppside.tsx` (faktaraden, båndet, «Det som er igjen», «12 igjen», utsolgte sorter), `modules/bk/dropp/brettskuff.tsx` (rabattkoden under summen, rabattene hver for seg, teksten under knappen), `app/(butikk)/bonde/[handle]/dropp/[dropp]/page.tsx` (`?kode=`: legg på, ta bort fra adressen, husk til første plugg), `lib/bk/` (handlingen som legger på og tar bort koden), `i18n/meldinger/*/dropp.json`, `styles/` for droppsiden.
12. **Kassen i sluttsalget.** `kasse/page.tsx` (feltet øverst), `modules/bk/kasse/kassebrett.tsx` (rabattkoden og rabattene), `modules/bk/kasse/felles.tsx` (punktet om sluttsalget), `lib/bk/kasse-typer.ts` (`rabattkode`, `sum.rabatter`).
13. **Kjøpsvilkårene.** `i18n/meldinger/*/juss.json`: kort med Stripe, trekk ved bestilling, sluttsalget og at det er bindende. `VILKARSVERSJON` i `backend/src/lib/kasse.ts` byttes med datoen, fordi punktene i kassen endres ([vilkar.md](vilkar.md)).

**Senere, retning:** plasskassen for kurs og selvplukk ([`kasse-kurs.html`](../design/blaatrykk/kasse-kurs.html)), henting som leveringsvalg for buketter, og «Betal til bonden». Se avsnitt 2.

## 5. Ikke avgjort, og det jeg ikke har sjekket

- **Rekkefølgen på de to rabattlinjene.** Summen er den samme uansett, og backend har sett koden regnet etter mengderabatten. Kommer de i motsatt rekkefølge en gang, deler linjene beløpet annerledes. Vis dem i den rekkefølgen Medusa har regnet.
- **Stripes norske tekster** i kortfeltet («Kortnummer», «Utløpsdato», «Sikkerhetskode», «Kortet ble avvist.») er skrevet slik jeg tror de er. De er Stripes, og vi endrer dem ikke.
- **Hvor lenge et reservert beløp synes i nettbanken** etter at betalingen er kansellert, varierer med banken. Derfor «en kort stund».
- **Angreretten for selvplukk med bestilt tid** (§ 22 m eller ikke) må vurderes før plasskassen bygges.
- **Merverdiavgift på kurs** er ikke sjekket. Kursskissen viser ingen «herav merverdiavgift».
- **E-postene** (kvittering med kort, testmerket, sluttsalget) tegnes i e-postdesignet, ikke her.

## Prøvd

2026-12-23, Chromium (omp sin egen, ikke brukerens), 1440 × 900 og 390 × 844.

- **Dagens kasse** på `localhost:8100`: brett med 12 plugger i «Kassetest vinter», adressen lagt inn (en gjestekurv), betalingstrinnet. Ingen ordre. Målt bredden på 390 px (se avsnitt 1). Bondens `/admin/dropp` og `/admin/dropp/kassetest-vinter` sett som Testgården.
- **Skissene:** alle seks åpnet uten feil i konsollen og uten bilder som mangler, på 1440 og 390, i disse tilstandene: kassen klar, betaler, avvist, 3D Secure, utsolgt, laster, bonden ikke klar, sluttsalg med kode, sluttsalg med feil kode (ukjent og bare kjøpere), mobilbrettet lukket og åpent, kvitteringen med testbetaling og i sluttsalget, droppsiden før fristen og i sluttsalget med kode, bondens kort uten kode, med kode og med spørsmålet om å stoppe, utbetalingen klar og ikke koblet til, og kurskassen. `scrollWidth` er 390 på alle på 390 px.
- **Rettet etter skjermbildene:** klassene `.hoder` og `.faa` fra `blaatrykk.css` traff skissen (mobilbrettet ble stort, «Bare 3 igjen» havnet øverst på siden), «Brettet ditt» brøt over to linjer på mobil, lappen i båndet ble strukket på mobil, tidslinjen viste ikke hvor droppet er i sluttsalget, og kvitteringen var for smal til fire kort.
- Skjermbilder: `/tmp/kd-*.png`.
