# Stripe Connect for Blomsterkollektivet – research

Dato: 2026-12-21. Alle sider er lest denne datoen. Ingen av Stripes prissider oppgir en gyldighetsdato.

**Merking:**
- **[L]** = lest i kilden (siden er åpnet og lest).
- **[S]** = fra søk, ikke kontrollert i primærkilden.
- **[T]** = min tolkning eller utregning ut fra kildene. Ikke en påstand fra Stripe.

**Priser:** Stripe-priser i Norge gjelder **uten mva**. For norske kontohavere legger Stripe på mva bare for forbrukere og ideelle organisasjoner som ikke har oppgitt norsk org.nr. [L] https://support.stripe.com/questions/taxes-on-stripe-fees-for-norway-based-businesses. Terminal-maskinvare er oppgitt «Excl. VAT» [L] https://stripe.com/en-no/terminal.

---

## 1. Charge-typer og hvem som er selger

### 1.1 De tre typene

| | Direct charges | Destination charges | Separate charges and transfers (SCT) |
|---|---|---|---|
| Hvor betalingen opprettes | På bondens (den tilkoblede kontoens) konto | På plattformen. Beløpet overføres straks til bonden | På plattformen. Plattformen overfører senere, til én eller flere kontoer |
| Hvem refusjon trekkes fra | Bondens saldo | Plattformens saldo. Plattformen kan reversere overføringen | Plattformens saldo. Plattformen kan reversere overføringen |
| Hvem chargeback trekkes fra | Bondens saldo | Plattformens saldo (med eller uten `on_behalf_of`) | Plattformens saldo |
| Hvem Stripe tar gebyret fra | Plattformen eller bonden, etter valg | Plattformen | Plattformen |
| Flere selgere i én betaling | Nei | Nei | Ja |

Kilde for hele tabellen: [L] https://docs.stripe.com/connect/charges

Flere detaljer [L] https://docs.stripe.com/connect/charges:
- Direct charges: «Funds always settle in the country of the connected account». Plattformen tjener på `application_fee_amount`.
- Direct charges anbefales ikke for gamle v1 Express- og Custom-kontoer. Stripe sier man skal bruke v2-kontoer, eller destination charges.
- Refusjon når saldoen ikke dekker beløpet: kortrefusjoner blir `pending`. Refusjoner med andre betalingsmåter feiler. Etter 45 dager uten dekning feiler refusjonen. Dette gjelder både bondens saldo (direct) og plattformens saldo (destination/SCT).
- Negativ saldo på en tilkoblet konto trekkes fra bondens bankkonto bare hvis `debit_negative_balances` er `true`.

### 1.2 Hvem er selger (merchant of record, MoR)?

Stripe sier at MoR avgjøres av hvem kunden tror de kjøper fra. Det avgjøres ikke av charge-typen. Dette er tillatte kombinasjoner [L] https://docs.stripe.com/connect/merchant-of-record:

| MoR | Tillatte charge-typer |
|---|---|
| Plattformen | Destination **uten** `on_behalf_of`. SCT **uten** `on_behalf_of` |
| Tilkoblet konto (bonden) | Direct charges. Destination **med** `on_behalf_of`. SCT **med** `on_behalf_of` |

- Kassen, vilkår, kvittering, faktura, beskrivelse på kontoutskriften og Connect-oppsettet skal alle vise samme MoR. Ellers risikerer man reaksjoner fra kortnettverkene, også bøter [L] https://docs.stripe.com/connect/merchant-of-record.
- Med Accounts v2 må en tilkoblet konto som er MoR ha `merchant`-konfigurasjonen. Ellers kan betalinger feile [L] samme kilde.
- `on_behalf_of` gjør at betalingen gjøres opp i bondens land. Da gjelder gebyrene for bondens land, og bondens beskrivelse vises på kontoutskriften [L] https://docs.stripe.com/connect/charges.

### 1.3 Hva står på kundens kontoutskrift?

- **Plattformens** navn: destination charges og SCT **uten** `on_behalf_of` [L] https://docs.stripe.com/connect/statement-descriptors?accounts-namespace=v2
- **Bondens** navn: direct charges, og destination charges/SCT **med** `on_behalf_of` [L] samme kilde.
- På kort sendes bare de første 22 tegnene. En dynamisk tekst per betaling kan legges etter bondens prefiks med «* ». Eksempel [T]: «LIAGARD* BLOMSTERKOLL» [L] https://docs.stripe.com/connect/merchant-of-record

### 1.4 Hva passer «bonden er selger, plattformen tar andel»?

- Det passer med **direct charges** eller **destination charges med `on_behalf_of`**. Begge gjør bonden til MoR og kan trekke en `application_fee_amount` per betaling [L] https://docs.stripe.com/connect/merchant-of-record, https://docs.stripe.com/connect/charges
- Med destination charges anbefaler Stripe at plattformen har ansvaret for negativ saldo og betaler gebyrene. Dashboard skal da være Express eller innebygd (embedded) [L] https://docs.stripe.com/connect/integration-recommendations

### 1.5 Én kurv med varer fra flere bønder

- SCT er laget for «a single shopping cart for goods sold by multiple businesses» [L] https://docs.stripe.com/connect/charges
- **Men:** SCT uten `on_behalf_of` gjør **plattformen** til MoR [L] https://docs.stripe.com/connect/merchant-of-record. `on_behalf_of` peker bare på én konto per betaling [L] https://docs.stripe.com/connect/charges.
- [T] En kurv med flere bønder og der bonden er MoR går derfor ikke med én betaling. Alternativene er:
  - én betaling per bonde, eller
  - at plattformen blir MoR (dette er Mercurs modell, se punkt 9).
- I dag har Blomsterkollektivet én selger per dropp. Behovet finnes altså ikke ennå.
- Ved refusjon av en SCT-betaling påvirkes ikke overføringene automatisk. Plattformen må reversere dem selv [L] https://docs.stripe.com/connect/separate-charges-and-transfers?platform=web&integration=checkout&ui=stripe-hosted
- Bruk `source_transaction`. Da venter overføringen til pengene fra betalingen er tilgjengelige [L] samme kilde.

---

## 2. Betalingsmåter med Connect per land

### 2.1 Oversikt (kunde og bonde i samme land)

| Metode | Status hos Stripe | Kunder i | Connect | Viktige begrensninger | Kilde |
|---|---|---|---|---|---|
| Kort (Visa/MC) | GA | Alle | Ja | BankAxept støttes ikke. Et BankAxept-kort behandles som Visa/MC | [L] https://docs.stripe.com/payments/vipps |
| Apple Pay / Google Pay | GA | Alle | Ja | Domenet må registreres på den kontoen som gjør betalingen. Ved direct charges er det bondens konto (`Stripe-Account`-header) | [L] https://docs.stripe.com/apple-pay?platform=web, https://docs.stripe.com/payments/payment-methods/pmd-registration?dashboard-or-api=api |
| **Vipps** | **Public preview** («customer-authorized, one-time payments») | NO | Ja: direct, destination og SCT | Ikke B2B. Ikke gjentakende betaling, ikke lagring (`setup_future_usage`). Ikke Radar, ikke Terminal, ikke Express Checkout Element. Manuell capture innen **7 dager**. Multicapture er i privat preview | [L] https://docs.stripe.com/payments/vipps, https://docs.stripe.com/payments/vipps/accept-a-payment?payment-ui=direct-api |
| MobilePay | GA | DK, FI (og Grønland i DKK) | Ja (`mobilepay_payments`) | Ikke gjentakende betaling. Kunden har 10 minutter på å godkjenne. Stripe skriver at MobilePay heter «Vipps» fra 12. januar 2027 | [L] https://docs.stripe.com/payments/mobilepay |
| Swish | GA | SE (bare SEK) | Ja: direct, destination og SCT | Ikke B2B. **Ikke manuell capture.** Ingen tvister (disputes). Minst 3 SEK, maks 150 000 SEK | [L] https://docs.stripe.com/payments/swish |
| Klarna | GA | Blant annet NO, SE, DK, FI | Ja, alle charge-typer | Ikke B2B. Kunden ser den tilkoblede kontoens navn | [L] https://docs.stripe.com/payments/klarna |
| Pay by Bank | GA i FI (EUR). Ikke NO/SE/DK | FI, IE, GB | Ja | Bare EUR og GBP | [L] https://docs.stripe.com/payments/pay-by-bank |

### 2.2 Krav til den tilkoblede kontoen

- Bondens konto er knyttet til ett land. Landet kan ikke endres senere [L] https://docs.stripe.com/connect/accounts
- En norsk plattform kan opprette tilkoblede kontoer i NO, SE, DK og FI. Alle fire tilbyr dashboard `full`, `express` og `none` og tjenesteavtalen `full`. Vipps, Swish, MobilePay og Klarna finnes som v2-capabilities for alle fire. Dette er hentet fra Stripes eget API for kravoppslag [L] https://docs.stripe.com/_endpoint/get-requirement-selections-for-platform-country?platformCountry=NO
- Stripe støtter cross-border payouts mellom EØS-land, Sveits, Storbritannia, USA og flere. NO, SE, DK og FI er med [L] https://docs.stripe.com/connect/connect-cross-border-payouts
- Bankkonto: IBAN i NO, SE, DK og FI. En SEK-konto må ligge i Sverige [L] https://docs.stripe.com/payouts

### 2.3 Application fee på tvers av valuta

| Charge-type | Valutaen plattformen får avgiften i | Kilde |
|---|---|---|
| Direct charges | Plattformens standardvaluta. Avgiften veksles fra bondens valuta. Har plattformen bankkonto i oppgjørsvalutaen, veksles den ikke | [L] https://docs.stripe.com/connect/currencies/fx-quotes-api |
| Destination med `on_behalf_of` | Bondens oppgjørsvaluta | [L] samme kilde |
| SCT | Valuta veksles til plattformens valuta ved betalingen. `application_fee_amount` brukes ikke | [L] samme kilde |

- [T] Altså kan en norsk plattform ta avgift fra svenske, danske og finske bønder.
- Ikke funnet: om Stripe tar vekslingsgebyr på selve application fee-vekslingen. Se «Usikkert».

---

## 3. Priser

### 3.1 Betaling per land

Hentet fra landsidene (`stripe.com/en-xx/pricing/local-payment-methods`) og `/payments/pricing`. Alle tall er [L].

| | Norge (NOK) | Sverige (SEK) | Danmark (DKK) | Finland (EUR) |
|---|---|---|---|---|
| Innenlandsk / EØS-kort | 2,4 % + 2,00 | 1,5 % + 1,80 (standard EØS-kort). 2,8 % + 1,80 (premium EØS-kort) | 1,5 % + 1,80 / 2,8 % + 1,80 | 1,5 % + 0,25 / 2,8 % + 0,25 |
| Britiske kort | 3,25 % + 2,00 (samme sats som internasjonale) | 2,5 % + 1,80 | 2,5 % + 1,80 | 2,5 % + 0,25 |
| Internasjonale kort | 3,25 % + 2,00 | 3,15 % + 1,80 | 3,15 % + 1,80 | 3,15 % + 0,25 |
| Valutaveksling | + 2 % | + 2 % | + 2 % | + 2 % |
| Vipps | 2,7 % + 3,00 | 2 % + 2,80 | 2 % + 2,80 | 2 % + 0,35 |
| MobilePay | 2,4 % + 2,50 | 1,5 % + 2,80 | 1,5 % + 2,80 **+ 35 DKK/mnd** (krav fra MobilePay for danske bedrifter) | 1,5 % + 0,36 |
| Swish | 1 % + 3,50 (maks 8) | 1 % + 3,00 (maks 7) | 1 % + 2,50 (maks 6) | 1 % + 0,30 (maks 0,70) |
| Klarna (kunder i Norden) | 2,99 % + 4,00 | 2,99 % + 4,00 | 2,99 % + 3,50 | 2,99 % + 0,40 |
| Tvist (dispute) | 200 ved mottak + 200 hvis du svarer manuelt (refunderes hvis du vinner) | 200 + 200 | 200 + 200 | 20 + 20 |
| Klarna, tapt tvist | 200 | – | – | – |
| Refusjon (kort) | Ingen avgift. Opprinnelig gebyr refunderes ikke | | | |

Kilder:
- NO: https://stripe.com/en-no/pricing/local-payment-methods, https://stripe.com/en-no/payments/pricing, https://stripe.com/en-no/pricing
- SE: https://stripe.com/en-se/pricing/local-payment-methods, https://stripe.com/en-se/payments/pricing
- DK: https://stripe.com/en-dk/pricing/local-payment-methods, https://stripe.com/en-dk/payments/pricing
- FI: https://stripe.com/en-fi/pricing/local-payment-methods, https://stripe.com/en-fi/payments/pricing

Merknader:
- Klarna: noen bedrifter kan få 2,4 % + 2 kr i minst 2 måneder når Stripe slår på Klarna for dem [L] https://stripe.com/en-no/pricing/local-payment-methods
- **Vipps-pris er uklar.** Prissiden viser 2,7 % + 3,00 NOK. Dokumentasjonen sier at man betaler vanlig kortgebyr, og at et Vipps-tillegg trekkes daglig fra saldoen [L] https://docs.stripe.com/payments/vipps.
  - [T] Kildekoden til prissiden har en intern etikett «0.3% + NOK1» for Vipps. Kort (2,4 % + 2) pluss 0,3 % + 1 gir nøyaktig 2,7 % + 3. Det tyder på at 2,7 % + 3 er **totalen**.
  - Etikettene er ikke helt pålitelige. For MobilePay står det «1.5% + NOK2.5», mens siden viser 2,4 % + 2,50.
  - Bekreft med Stripe.

### 3.2 Connect

| Modell | NO | SE | DK | FI | Kilde |
|---|---|---|---|---|---|
| «Stripe handles pricing» (Stripe tar gebyret fra bonden) | Ingen Connect-avgift | Ingen | Ingen | Ingen | [L] https://stripe.com/en-no/connect/pricing |
| «You handle pricing» (plattformen betaler Stripe) | 15 kr per aktive konto per måned + 0,25 % + 5 kr per utbetaling | 15 kr + 0,25 % + 5 kr | 15 kr + 0,25 % + 5 kr | 2 € + 0,25 % + 0,10 € | [L] https://stripe.com/en-se/connect/pricing, https://stripe.com/en-dk/connect/pricing, https://stripe.com/en-fi/connect/pricing |
| Instant Payouts | 1 % av beløpet (begge modeller) | | | | [L] samme |
| Cross-border payouts | Fra 0,25 % | | | | [L] samme |
| Account debits (trekk fra bondens saldo) | Ikke tilgjengelig med «Stripe handles» / **1,4 %** med «You handle» | | | | [L] samme |
| «Pay with Stripe balance» (preview) | 1 % (begge modeller) | | | | [L] samme |

- En konto er «aktiv» i en måned der den får en utbetaling til bank [L] https://stripe.com/en-no/connect/pricing
- Med «Stripe handles pricing» dekker Stripe tap på direct charges («Account losses covered by Stripe») [L] samme kilde.

### 3.3 Andre produkter (Norge)

| Produkt | Pris | Kilde |
|---|---|---|
| Billing (abonnement) | 0,7 % av abonnementsvolum. Fast plan fra 6 800 NOK/mnd | [L] https://stripe.com/en-no/billing/subscriptions/pricing |
| Invoicing | Starter 0,4 % per betalt faktura. Plus 0,5 % | [L] https://stripe.com/en-no/invoicing/pricing |
| Tax | Basic 0,5 % per transaksjon der du er registrert. Complete fra 960 NOK/mnd | [L] https://stripe.com/en-no/pricing, https://stripe.com/en-no/tax/pricing |
| Radar | Grunnleggende AI-svindelvern og svindelvarsler er inkludert ved standardpris. Radar-planer fra 100 NOK/mnd, eller fra 0,50 NOK per screenet transaksjon | [L] https://stripe.com/en-no/radar/pricing, https://stripe.com/en-no/pricing |
| Smart Disputes | 30 % av beløpet, bare hvis du vinner | [L] https://stripe.com/en-no/payments/pricing |

### 3.4 Regneeksempel: ordre på 500 og 900 kr, plattformandel 4 %

[T] Utregning med NO-satsene over. Andelen er regnet av hele ordrebeløpet. Stripe-gebyret er uten mva, og en bonde med org.nr får ikke mva fra Stripe.

- **Modell A:** direct charges, «Stripe handles pricing». Bonden betaler Stripe-gebyret. Plattformen får 4 % som application fee.
- **Modell B:** destination charges med `on_behalf_of`, «you handle pricing». Plattformen betaler Stripe-gebyret.
  - **B1:** application fee = 4 %.
  - **B2:** application fee = 4 % + Stripe-gebyret, slik at gebyret sendes videre til bonden.

| Ordre | Metode | Stripe-gebyr | 4 % | A: bonden får | A: plattformen får | B1: bonden får | B1: plattformen netto | B2: bonden får | B2: plattformen netto |
|---|---|---|---|---|---|---|---|---|---|
| 500 | Kort | 14,00 | 20,00 | 466,00 | 20,00 | 480,00 | 6,00 | 466,00 | 20,00 |
| 500 | Vipps* | 16,50 | 20,00 | 463,50 | 20,00 | 480,00 | 3,50 | 463,50 | 20,00 |
| 900 | Kort | 23,60 | 36,00 | 840,40 | 36,00 | 864,00 | 12,40 | 840,40 | 36,00 |
| 900 | Vipps* | 27,30 | 36,00 | 836,70 | 36,00 | 864,00 | 8,70 | 836,70 | 36,00 |

\* Forutsetter at 2,7 % + 3 NOK er hele Vipps-prisen (se 3.1).

**Per dropp i modell B** [T]: 30 ordre à 500 kr med kort, til sammen 15 000 kr, og én utbetaling til bonden.
- Connect-avgift: 15 kr (aktiv konto) + 0,25 % × 13 980 + 5 kr ≈ **55 kr per dropp**. Det er ca. 0,37 % av omsetningen.
- I B2 sitter plattformen igjen med 600 − 55 = **545 kr** + droppavgiften.
- I A sitter plattformen igjen med **600 kr** + droppavgiften.

Fra NO-prislistene:
- Tvist koster 200 kr, pluss 200 kr til hvis man svarer manuelt [L] https://stripe.com/en-no/payments/pricing
- Kort fra land utenfor EØS koster 3,25 % + 2 [L] https://stripe.com/en-no/pricing

---

## 4. Onboarding av bonden

### 4.1 Kontotyper

- **Standard, Express og Custom er nå «legacy».** Nye plattformer skal bruke **Accounts v2**, eller v1 med «controller properties» [L] https://docs.stripe.com/connect/accounts
- Man kan ikke endre typen på en konto etter at den er opprettet [L] samme kilde.
- Accounts v2 bruker konfigurasjoner [L] https://docs.stripe.com/connect/accounts-v2:
  - `merchant` gir `card_payments` og utbetalinger.
  - `recipient` gir `stripe_transfers`. Den trengs for destination charges og SCT.
  - `customer` lar plattformen fakturere kontoen, for eksempel for abonnement.
- Disse egenskapene må settes når `merchant` legges til. De kan ikke endres senere [L] https://docs.stripe.com/connect/accounts-v2/connected-account-configuration:
  - `fees_collector`: `stripe` eller `application`.
  - `losses_collector`: `stripe` eller `application`. Setter man `application`, må `fees_collector` også være `application`.
- `dashboard` kan være `full`, `express` eller `none`. Stripe samler inn KYC unntatt når `losses_collector=application` **og** `dashboard=none` [L] samme kilde.
- Disse må bruke Accounts v1 [L] https://docs.stripe.com/connect/accounts-v2: OAuth, recipient-avtalen og «certain payment methods in public or private preview».
  - [T] Stripes kravoppslag viser likevel `vipps_payments` som v2-capability for NO [L] https://docs.stripe.com/_endpoint/get-requirement-selections-for-platform-country?platformCountry=NO.

### 4.2 Hva bonden må levere

Hentet fra Stripes kravoppslag med plattform i NO, Accounts v2, `dashboard=express`, `card_payments` og `transfers`, og EU-programmet «eu-2025» [L] https://docs.stripe.com/connect/required-verification-information (API: `/_endpoint/get-requirements-for-setups`).

| Bonde | Krav |
|---|---|
| Norsk «individual» | Navn, adresse, fødselsdato, telefon, e-post, MCC (bransjekode), nettadresse (URL), godkjente vilkår (IP og dato), bankkonto |
| Svensk «individual» | Som over + **nasjonalitet** |
| Norsk/svensk AS/AB («company», private_corporation) | Firmanavn, adresse, **company.tax_id** (org.nr), telefon. Representant: navn, adresse, fødselsdato, telefon, e-post, stillingstittel (SE: også nasjonalitet). Eiere og styremedlemmer: navn, adresse, e-post, fødselsdato. MCC, URL, vilkår, bankkonto |

- **Enkeltpersonforetak / enskild firma** [T]: For NO og SE gir oppslaget bare disse virksomhetstypene:
  - `individual` (uten undertyper),
  - `company` med `incorporated_partnership`, `unincorporated_partnership`, `public_corporation` og `private_corporation`,
  - `non_profit`.
  
  Det finnes ingen egen `sole_proprietorship` for NO eller SE. Et ENK registreres altså trolig som `individual` [L] https://docs.stripe.com/_endpoint/get-requirement-selections-for-platform-country?platformCountry=NO
- **Privatperson uten org.nr**: `individual` krever ikke org.nr i listen over.
  - Stripe skriver at man kan selge uten et eget selskap, som «sole proprietorship» [L] https://support.stripe.com/questions/selling-on-stripe-without-a-separate-business-entity.
  - Om det er lov etter skatte- og avgiftsregler er et eget spørsmål (Regler-notatet).
- Oppslaget har kravtaggene `eu_orr_identity_verification_rep` og `supports_stripe_identity`. [T] Det tyder på at Stripe kan be om ID-dokument eller selfie-verifisering.
- Stripe kan be om mer informasjon når tid eller volum når visse terskler. Da kan betaling eller utbetaling stoppe til informasjonen er levert [L] https://docs.stripe.com/connect/identity-verification
- URL-kravet: plattformen kan fylle ut `defaults.profile.business_url` på forhånd [L] https://docs.stripe.com/connect/accounts-v2/saas-platform-payments-billing. [T] Den kan peke på bondens side på blomsterkollektivet.no.
- **Tid:** Ikke funnet noe tall for hvor lang tid onboarding tar.
  - Funnet: første utbetaling kommer vanligvis **7–14 dager** etter første betaling [L] https://docs.stripe.com/payouts.
  - Søkt i dokumentasjonen for hosted onboarding, identitetsverifisering og Express.
- Skatterapportering (DAC7-lignende): Stripes verktøy er i privat preview. Tabellen har SE, DK og FI, men **ikke Norge** [L] https://docs.stripe.com/connect/platform-tax-reporting/collection

---

## 5. Forhåndsbestilling (dropp)

### 5.1 Stripes regler og risiko

- Prohibited/restricted-listen: søkt etter «pre-order», «advance», «plant», «seed», «agricultur» og «deliver». Bare «Prescription delivery services» og «Crowdfunding» ga treff. **Ikke funnet** noe forbud mot forhåndssalg eller planter [L] https://stripe.com/en-no/legal/restricted-businesses
- Stripe ser lang tid mellom betaling og levering som økt kredittrisiko [L] https://support.stripe.com/questions/credit-account-review-process-frequently-asked-questions, https://support.stripe.com/questions/stripe-credit-underwriting-process:
  - Det kan gi gjennomgang, krav om økonomisk dokumentasjon og **reserve** (pengene holdes tilbake).
  - Tvistrate over 0,75 % regnes som høy risiko.
- En reserve er en midlertidig tilbakeholdelse av en del av saldoen. Årsaker kan være «longer-than-average delivery windows» [L] https://support.stripe.com/questions/reserves-frequently-asked-questions
- Stripe gir to oppskrifter for forhåndsbestilling [L] https://support.stripe.com/questions/accepting-payments-for-pre-orders (sist endret 2026-12-09):
  1. Lagre betalingsmåten nå og belast ved sending (SetupIntent). Passer når ventetiden er lengre enn autorisasjonsvinduet.
  2. Autoriser nå og capture innen vinduet. Siden anbefaler også delbetaling (depositum), tak på antall bestillinger og «adequate cash on hand» for refusjoner.

### 5.2 Hvor lenge kan en autorisasjon holdes?

| Metode | Vindu | Kilde |
|---|---|---|
| Kort, nett, kunden starter betalingen | 7 dager (Visa i praksis 4 dager og 18 timer for MIT) | [L] https://docs.stripe.com/payments/place-a-hold-on-a-payment-method |
| Kort, utvidet autorisasjon | Opptil 30 dager. Gjelder **bare IC+-prising**, ellers må man kontakte Stripe. Visa tar 0,08 % ekstra for andre bransjer | [L] https://docs.stripe.com/payments/extended-authorization?platform=web&ui=elements |
| Vipps | 7 dager, ingen utvidelse | [L] https://docs.stripe.com/payments/vipps/accept-a-payment?payment-ui=direct-api |
| MobilePay | Manuell capture er mulig, ingen utvidelse | [L] https://docs.stripe.com/payments/mobilepay |
| Swish | Ingen manuell capture | [L] https://docs.stripe.com/payments/swish |
| Terminal | Vanligvis 2 dager | [L] https://docs.stripe.com/payments/place-a-hold-on-a-payment-method |

- [T] Dropp sendes uker eller måneder senere. Autorisasjon nå og capture ved sending virker derfor ikke.
- Å lagre kortet og belaste senere virker bare for kort. Vipps støtter ikke `setup_future_usage` eller SetupIntents [L] https://docs.stripe.com/payments/vipps
- Realistisk: belaste ved bestilling og holde igjen utbetalingen.

### 5.3 Holde igjen utbetaling til varen er sendt

- **Manuelle utbetalinger:** pengene blir stående i bondens saldo til plattformen sender dem. De **må** betales ut innen **90 dager** i alle land utenom USA og Thailand [L] https://docs.stripe.com/connect/manual-payouts
- **`delay_days`:** kan settes opp til **31**. I NO og EU regnes det i kalenderdager [L] https://docs.stripe.com/connect/manage-payout-schedule, https://docs.stripe.com/payouts
- **Viktig:** `delay_days` kan bare endres der plattformen eier svindel- og tvistansvaret. Intervallet kan bare endres av plattformer med det ansvaret, eller med «platform controls» [L] https://docs.stripe.com/connect/manage-payout-schedule
  - [T] Med `losses_collector=stripe` (modell A) kan plattformen trolig **ikke** holde igjen utbetalingen. Bekreft med Stripe.
- Bønder med full Dashboard kan fortsatt be om manuelle utbetalinger selv. Full kontroll krever kontakt med Stripe [L] https://docs.stripe.com/connect/platform-controls-for-stripe-dashboard-accounts
- Ved destination charges og SCT kan plattformen også holde pengene i sin egen saldo til den overfører [L] https://docs.stripe.com/connect/payouts-connected-accounts

### 5.4 Refusjon hvis bonden ikke leverer

- **Direct charges:** refusjonen trekkes fra bondens saldo. Har bonden allerede fått pengene utbetalt, blir saldoen negativ. Kortrefusjonen står da som `pending` i opptil 45 dager før den feiler [L] https://docs.stripe.com/connect/charges
  - Med `losses_collector=stripe` er Stripe ansvarlig for negativ saldo [L] https://docs.stripe.com/connect/accounts-v2/connected-account-configuration.
  - Med `losses_collector=application` er plattformen ansvarlig, og Stripe holder en reserve i plattformens saldo [L] https://docs.stripe.com/connect/account-balances.
- **Destination/SCT:** refusjonen trekkes fra plattformens saldo. Plattformen henter pengene tilbake ved å reversere overføringen. Det går bare hvis bonden fortsatt har saldo [L] https://docs.stripe.com/connect/charges, https://docs.stripe.com/connect/destination-charges?platform=web&ui=stripe-hosted
  - Hvis reverseringen ikke kan dekkes, gir refusjonen en feil i stedet for `pending` [L] https://docs.stripe.com/connect/charges.
- [T] Hvis plattformen holder igjen utbetalingen til sending (manuelle utbetalinger), ligger pengene fortsatt hos bonden i Stripe når en refusjon trengs. Det beskytter kunden.
- [T] Bare for dropp som sendes innen 90 dager etter betaling.

---

## 6. Utbetaling

| Tema | NO | SE | DK | FI | Kilde |
|---|---|---|---|---|---|
| Plan | Daglig, ukentlig, månedlig eller manuell | likt | likt | likt | [L] https://docs.stripe.com/payouts |
| Oppgjørstid (første / standard) | 7 kalenderdager / 3 virkedager | likt | likt | likt | [L] samme |
| Første utbetaling | 7–14 dager etter første betaling | likt | likt | likt | [L] samme |
| Minstebeløp | 20 NOK | 20 SEK | 20 DKK | 1 EUR | [L] samme |
| Tid til bank, manuell utbetaling | Vanligvis 1–4 virkedager. Utbetalinger i EUR fra NO/EU startet før kl. 16 (København) kan komme samme dag | likt | likt | Samme dag mulig i EUR | [L] samme |
| Kostnad, «Stripe handles» | 0 | 0 | 0 | 0 | [L] https://stripe.com/en-no/connect/pricing |
| Kostnad, «You handle» | 0,25 % + 5 NOK + 15 NOK per aktive konto/mnd | 0,25 % + 5 SEK + 15 SEK | 0,25 % + 5 DKK + 15 DKK | 0,25 % + 0,10 € + 2 € | [L] connect/pricing per land |
| Instant Payout | 1 %. Minst 5 NOK, maks 9 999 NOK | 5–9 999 SEK | 5–9 999 DKK | 0,40–9 999 EUR | [L] https://docs.stripe.com/connect/instant-payouts |

---

## 7. Plattformens egne inntekter

### 7.1 Andel per betaling

- Sett `application_fee_amount` på PaymentIntent eller Checkout [L] https://docs.stripe.com/connect/direct-charges?platform=web&ui=stripe-hosted
- Med `fees_collector=stripe` skal application fee bare være plattformens andel. Med `application` må den dekke både andelen og Stripe-gebyret [L] https://docs.stripe.com/connect/direct-charges-fee-payer-behavior
- Hver avgift gir et `ApplicationFee`-objekt og vises under «Collected fees» i Dashboard [L] https://docs.stripe.com/connect/saas/tasks/app-fees
- Platform Pricing Tool (regler uten kode) finnes bare når plattformen betaler Stripe-gebyrene [L] samme kilde.

### 7.2 Fast avgift per dropp (200 kr)

[T] Tre mulige veier:
- **a)** Legg 200 kr oppå application fee på første betaling(er) i droppet. Det koster ikke noe ekstra.
- **b)** Account debit når droppet lukkes. Koster 1,4 % = 2,80 kr. Finnes bare der plattformen har tapsansvaret og bonden er i samme region (SEPA inkludert Norge). Bonden må ha gitt bindende samtykke [L] https://docs.stripe.com/connect/account-debits
- **c)** Faktura via Stripe Invoicing (0,4 %) [L] https://stripe.com/en-no/invoicing/pricing

### 7.3 Årsabonnement (Gratis / Pro 1 490 kr / Premium 3 490 kr)

| Måte | Forutsetning | Kost på Pro 1 490 [T] | Kost på Premium 3 490 [T] | Kilde |
|---|---|---|---|---|
| Billing + kort | Alltid mulig | 0,7 % + kort (2,4 % + 2) = 48,19 | 110,19 | [L] https://docs.stripe.com/connect/subscriptions, prisside |
| Billing + «Pay with Stripe balance» | **Preview**. Accounts v2. Avtale `full`. Bare abonnement for plattformtjenester. Bare penger fra betalinger. Bonden må samtykke. Støttet i NO, SE, DK og FI | 0,7 % + 1 % = 25,33 | 59,33 | [L] https://docs.stripe.com/payments/pay-with-balance |
| Account debit (uten Billing) | Plattformen har tapsansvaret | 1,4 % = 20,86 | 48,86 | [L] https://docs.stripe.com/connect/account-debits |

- Er Stripe ansvarlig for negativ saldo, skal plattformen bruke Billing-abonnement i stedet for account debit [L] https://docs.stripe.com/connect/account-debits
- Med v2 kan én konto være både `merchant` og `customer`. Da trengs ikke et eget Customer-objekt [L] https://docs.stripe.com/connect/accounts-v2/saas-platform-payments-billing

### 7.4 Faktura og bilag med mva for plattformens gebyrer

- **Ikke funnet:** at Stripe automatisk lager en mva-faktura fra plattformen til bonden for application fees.
  - Søkt i dokumentasjonen om application fees, Invoicing for Connect og skatt på Stripe-gebyrer.
  - Stripes «gross settlement» sender faktura til den tilkoblede kontoen, men gjelder bare **USA og Canada** og er i privat preview [L] https://docs.stripe.com/connect/saas/tasks/app-fees
- Stripe Tax kan beregne norsk mva når virksomheten er i Norge [L] https://docs.stripe.com/tax/supported-countries/europe/norway
- Invoicing støtter Connect, og fakturaer kan merkes «paid_out_of_band» (betalt utenfor Stripe) [L] https://docs.stripe.com/invoicing/connect?accounts-namespace=v2, https://docs.stripe.com/api/invoices/pay
  - [T] Plattformen kan altså lage en månedlig faktura til bonden (`customer`-konfigurasjonen) for avgifter som allerede er trukket, med 25 % mva, og merke den betalt.
  - Ikke funnet: om 0,4 % også gjelder slike fakturaer.
- Stripe lager ikke gyldig salgsdokumentasjon. Salget må dokumenteres med hele beløpet kunden betalte [L] https://hjelp.fiken.no/stripe
  - [T] Plattformen bør lage kvittering eller salgsbilag i bondens navn.
- Stripes egne gebyrer: Stripe lager en månedlig skattefaktura når mva er lagt på [L] https://support.stripe.com/questions/taxes-on-stripe-fees-for-norway-based-businesses

### 7.5 Eksport til regnskap

| System | Hva som finnes | Merking |
|---|---|---|
| Fiken | Automatisk henting av Stripe-oppgjør, eller opplasting av CSV («Payout Reconciliation»). **Støtter ikke automatisk import fra Stripe Express**. Da må det føres manuelt | [L] https://hjelp.fiken.no/stripe |
| PowerOffice Go | Integrasjoner fra tredjepart (SNN, Emonkey, ECIT Vevr) som bokfører oppgjørsfiler | [S] https://www.poweroffice.no/utvidelser/stripe_snn, https://www.poweroffice.no/utvidelser/stripe_eMonkey, https://www.poweroffice.no/utvidelser/stripe-via-vevr |
| Tripletex | Integrasjoner fra tredjepart (blant annet Integrera, fra 395 kr/mnd, Make) | [S] https://integrera.no/en/existingIntegrations/Tripletex |

---

## 8. Fysisk salg: Terminal og Tap to Pay

| | NO | SE | DK | FI | Kilde |
|---|---|---|---|---|---|
| EØS-kort | 1,4 % + 1,00 NOK | 1,4 % + 1,00 SEK | 1,4 % + 0,75 DKK | 1,4 % + 0,10 € | [L] https://stripe.com/en-no/terminal, https://stripe.com/en-se/terminal, https://stripe.com/en-dk/terminal, https://stripe.com/en-fi/terminal |
| Kort utenfor EØS | 2,9 % + 1,00 | 2,9 % + 1,00 | 2,9 % + 0,75 | 2,9 % + 0,10 € | samme |
| Tap to Pay, tillegg per autorisasjon | +1,05 NOK | +1,05 SEK | +0,70 DKK | +0,10 € | samme |
| P2PE (valgfritt) | +0,50 NOK | +0,50 SEK | +0,30 DKK | +0,05 € | samme |
| Kortleser WisePad 3 / WisePOS E / S700 (uten mva) | 590 / 1 990 / 2 990 NOK | 645 / 2 195 / 2 739 SEK | 449 / 1 499 / 1 899 DKK | 59 / 199 / 259 € | samme |
| Tap to Pay på iPhone | **Public preview** | GA | GA | GA | [L] https://docs.stripe.com/terminal/payments/setup-reader/tap-to-pay?platform=ios |
| Tap to Pay på Android | GA | GA | GA | GA | [L] https://docs.stripe.com/terminal/payments/setup-reader/tap-to-pay?platform=android |

- Terminal virker med alle tre charge-typene. Bonden må ha `card_payments` [L] https://docs.stripe.com/terminal/features/connect
- Med destination charges eier plattformen PaymentIntents og «Locations». Én Location per bonde [L] https://docs.stripe.com/terminal/features/connect?connect-charge-type=destination
- Uten egen app: appen «Stripe Terminal» (iPhone/Android med Tap to Pay), eller «standalone mode» på S700/S710. Begge krever nett og virker ikke offline [L] https://docs.stripe.com/terminal/payments/ready-made-apps
  - Ikke funnet: om tilkoblede Express-kontoer kan logge inn i appen.
- Mange finske kort krever PIN med kontakt (offline PIN). Tap to Pay støtter ikke det [L] https://docs.stripe.com/terminal/payments/setup-reader/tap-to-pay?platform=ios
- Vipps virker ikke i Terminal [L] https://docs.stripe.com/payments/vipps

---

## 9. Medusa 2

### 9.1 Den offisielle Stripe-leverandøren

`@medusajs/payment-stripe` versjon 2.25.0 på `develop`. Siste commit i `stripe-base.ts` er `6ee15bf` (2026-12-15) [L] https://github.com/medusajs/medusa/tree/develop/packages/modules/providers/payment-stripe

- Innstillinger: `apiKey`, `webhookSecret`, `apiVersion`, `capture`, `automaticPaymentMethods`, `paymentMethodConfiguration`, `paymentDescription`, `oxxoExpiresDays`, `asyncPaymentMethodTypes` [L] https://github.com/medusajs/medusa/blob/develop/packages/modules/providers/payment-stripe/src/types/index.ts
- Egne leverandører for Bancontact, BLIK, Giropay, iDEAL, OXXO, PromptPay og P24 [L] https://github.com/medusajs/medusa/blob/develop/packages/modules/providers/payment-stripe/src/services/index.ts
  - Ingen egen for Vipps. [T] Vipps kan trolig komme med via `automaticPaymentMethods` eller `paymentMethodConfiguration` i den vanlige leverandøren.
- **Ingen Connect-støtte.** `stripe-base.ts` inneholder ikke `application_fee`, `transfer_data`, `on_behalf_of` eller `stripeAccount`/`Stripe-Account`. `initiatePayment` tar bare med kjente felter [L] https://github.com/medusajs/medusa/blob/develop/packages/modules/providers/payment-stripe/src/core/stripe-base.ts
- Refusjon sender verken `reverse_transfer` eller `refund_application_fee` [L] samme fil.
- `StripeBase` eksporteres ikke fra pakken, bare tjenestene [L] https://github.com/medusajs/medusa/blob/develop/packages/modules/providers/payment-stripe/src/index.ts
  - [T] Connect krever en egen leverandør, kopiert fra Stripe-leverandøren. Veiledning: https://docs.medusajs.com/resources/references/payment/provider
- Leverandørens dokumentasjon nevner ikke Connect [L] https://docs.medusajs.com/resources/commerce-modules/payment/payment-provider/stripe
- Repoet bruker `@medusajs/medusa` 2.25.0. Stripe er ikke satt opp i `apps/backend/package.json` [L] lokal fil `apps/backend/package.json`.

### 9.2 Markedsplassløsninger

- **Medusa Marketplace Recipe** beskriver leverandørmodul, API-ruter og oppdeling av ordre per leverandør. Den sier **ingenting om betaling eller Connect** [L] https://docs.medusajs.com/resources/recipes/marketplace
- **Mercur (Rigby)**: MIT-lisens, sist oppdatert 2026-12-18 [L] https://github.com/mercurjs/mercur. Har `@mercurjs/stripe-connector-plugin`:
  - **Plattformen er MoR.** Én betaling på plattformen med manuell capture, og **SCT** til hver selger. Bare **Express**-kontoer. Direct og destination charges støttes ikke. Nattlige oppgjør og «adjustments» for abonnement og gebyrer [L] https://github.com/mercurjs/mercur/blob/main/apps/docs/resources/integrations/stripe-connect/overview.mdx
  - Autorisasjonen regnes som utløpt etter 7 dager som standard. Det kan økes ved utvidet autorisasjon [L] https://github.com/mercurjs/mercur/blob/main/apps/docs/resources/integrations/stripe-connect/payments-and-capture.mdx
  - [T] Mercurs modell gjør plattformen til selger. Det strider mot «bonden er selger» og passer dårlig med forhåndssalg ut over 7 dager. Koden kan brukes som mal for oppgjør og jobber, men ikke for charge-modellen.

### 9.3 Regulatorisk ramme

- Stripe skriver at plattformen med Connect ikke kontrollerer pengene. Pengene står på en «Stripe-titled safeguarded bank account». Stripe Technology Europe er e-pengeforetak under Central Bank of Ireland og passporteres i EØS [L] https://stripe.com/guides/frequently-asked-questions-about-stripe-connect-and-psd2 (sist oppdatert 2024-01-18)
- [T] Om dette holder etter norsk regelverk bør Regler-notatet vurdere.

---

## Det viktigste

1. Bonden blir juridisk selger (MoR) med **direct charges** eller **destination charges med `on_behalf_of`**. Uten `on_behalf_of` er plattformen selger. Det gjelder også Mercurs SCT-modell (https://docs.stripe.com/connect/merchant-of-record).
2. Nye plattformer skal bruke **Accounts v2**. Standard, Express og Custom er legacy. Tap- og gebyransvar (`losses_collector`, `fees_collector`) kan ikke endres etter at kontoen er opprettet (https://docs.stripe.com/connect/accounts-v2/connected-account-configuration).
3. Kort i Norge koster **2,4 % + 2 NOK**. Det er høyere enn i SE, DK og FI (1,5 % + fast beløp for vanlige EØS-kort). **Vipps er i public preview**, ikke B2B, og koster etter prissiden 2,7 % + 3 NOK (https://stripe.com/en-no/pricing/local-payment-methods).
4. «Stripe handles pricing» har **ingen Connect-avgifter**, og Stripe tar tapet ved direct charges. «You handle pricing» koster 15 kr per aktive konto per måned + 0,25 % + 5 kr per utbetaling (https://stripe.com/en-no/connect/pricing).
5. Autorisasjoner varer **7 dager**, også for Vipps. Uker og måneder med forhåndssalg krever belastning ved bestilling.
6. Utbetaling kan holdes igjen manuelt i **opptil 90 dager**, eller forsinkes med `delay_days` opptil 31 dager. **Bare der plattformen eier tapsansvaret** (https://docs.stripe.com/connect/manual-payouts, https://docs.stripe.com/connect/manage-payout-schedule).
7. Lang tid mellom betaling og levering er en kjent kredittrisiko hos Stripe. Det kan gi reserver (https://support.stripe.com/questions/reserves-frequently-asked-questions).
8. Account debits (1,4 %) og «Pay with Stripe balance» (1 %, preview) kan trekke abonnement fra bondens saldo. Stripe lager **ikke** mva-faktura for plattformens gebyrer i Norge.
9. Medusas Stripe-leverandør har **ingen Connect-støtte**. Det trengs en egen leverandør. Mercur har Connect, men med plattformen som selger.
10. Fiken støtter ikke automatisk import fra Stripe **Express** (https://hjelp.fiken.no/stripe).

## Anbefaling for Blomsterkollektivet

**Charge-type: destination charges med `on_behalf_of`. Konto: Accounts v2 med `dashboard: express` og konfigurasjonene `merchant`, `recipient` og `customer`. Sett `losses_collector` og `fees_collector` til `application`.** [T]

Begrunnelse:
- **Bonden er selger.** Bondens navn står på kundens kontoutskrift, og Klarna og Vipps viser bondens navn (punkt 1.2–1.3).
- **Beskytter forhåndsbestillinger.** Plattformen eier tapsansvaret og kan derfor bruke manuelle utbetalinger. Pengene står i bondens Stripe-saldo, holdt av Stripe og ikke av plattformen, til droppet er sendt. Hvis bonden ikke leverer, refunderer plattformen og reverserer overføringen (punkt 5.3–5.4). Dette er den viktigste forskjellen fra direct charges der Stripe tar tapet.
- **Plattformen styrer kunderefusjon og tvister.** Det passer en markedsplass med felles kundeservice.
- **Kostnaden er lav.** Connect-avgiften er ca. 55 kr på et dropp på 15 000 kr (0,37 %). Stripe-gebyret sendes videre i application fee (modell B2 i 3.4).
- **Gir enkle veier for egne inntekter.** Droppavgiften kan legges i application fee eller trekkes som account debit. Abonnement kan trekkes som account debit eller «Pay with Stripe balance».
- **Virker i hele Norden.** Plattform i NO med kontoer i SE, DK og FI støttes. Swish, MobilePay og Klarna virker med destination charges.

Rekkefølge:
1. Spør Stripe om punktene under «Usikkert», særlig Vipps-prisen, Vipps i preview med v2, og reserver ved forhåndssalg.
2. Bygg en egen Medusa-leverandør med utgangspunkt i `@medusajs/payment-stripe`:
   - `transfer_data.destination`, `on_behalf_of` og `application_fee_amount`,
   - refusjon med `reverse_transfer`,
   - Connect-webhooks.
   
   Bruk hosted eller embedded onboarding.
3. Start med kort, Apple Pay, Google Pay og Vipps i Norge. Bruk manuelle utbetalinger som frigis når bonden markerer droppet som sendt. Dropp som sendes senere enn ca. 80 dager etter betaling må enten deles opp (depositum, så resten ved sending med lagret kort) eller utbetales før sending.
4. Lag månedlige bilag og fakturaer fra plattformen med mva, og eksport per dropp til bondens regnskap (Fiken støtter ikke Express automatisk).
5. Senere: Terminal eller Tap to Pay (Android GA i NO, iPhone i preview). Deretter SE, DK og FI.

**Alternativ hvis plattformen ikke vil bære tapsansvar:** direct charges med `losses_collector=stripe` og `fees_collector=stripe`. Det gir ingen Connect-avgifter, og Stripe tar tapet. Men plattformen kan trolig ikke holde igjen utbetalinger, og Stripe kan legge reserver direkte på hver bonde. Passer om man godtar at bonden får pengene etter cirka 3–7 dager, selv om sending er måneder unna.

## Usikkert / må spørres leverandøren om

1. Er 2,7 % + 3 NOK hele Vipps-prisen, eller kommer det et tillegg i tillegg til kortgebyret? Når blir Vipps GA? Kan Vipps-capabilityen brukes med Accounts v2 i produksjon?
2. Vil Stripe sette reserver eller kreve dokumentasjon fra plattformen eller bøndene for forhåndssalg med 1–6 måneders leveringstid? Hvor stor reserve, typisk?
3. Kan plattformen sette `interval=manual` eller `delay_days` på v2-kontoer med `dashboard: express` og `losses_collector=stripe`?
4. Hvilket lands Connect-avgifter gjelder for kontoer i SE, DK og FI når plattformen er norsk: plattformens eller kontoens? Hva koster valutaveksling av application fee?
5. Hvor lang tid tar onboarding og verifisering for et norsk ENK eller en privatperson? Kreves ID-dokument fra start?
6. Kan «Pay with Stripe balance» brukes til en engangsavgift per dropp, eller bare abonnement? Når blir det GA i NO?
7. Tar Invoicing 0,4 % for fakturaer merket «paid_out_of_band»?
8. Kan bønder med Express-konto logge inn i appen «Stripe Terminal»? Når blir Tap to Pay på iPhone GA i Norge?
9. Kan en plattform i NO få utvidet autorisasjon (30 dager) uten IC+?
10. Holder Stripes PSD2-oppsett (plattformen kontrollerer ikke pengene) også ved manuelle utbetalinger styrt av plattformen? Til Regler-notatet.

## Kildeliste

**Stripe dokumentasjon**
- https://docs.stripe.com/connect/charges
- https://docs.stripe.com/connect/merchant-of-record
- https://docs.stripe.com/connect/statement-descriptors?accounts-namespace=v2
- https://docs.stripe.com/connect/direct-charges?platform=web&ui=stripe-hosted
- https://docs.stripe.com/connect/destination-charges?platform=web&ui=stripe-hosted
- https://docs.stripe.com/connect/separate-charges-and-transfers?platform=web&integration=checkout&ui=stripe-hosted
- https://docs.stripe.com/connect/integration-recommendations
- https://docs.stripe.com/connect/accounts
- https://docs.stripe.com/connect/accounts-v2
- https://docs.stripe.com/connect/accounts-v2/connected-account-configuration
- https://docs.stripe.com/connect/accounts-v2/saas-platform-payments-billing
- https://docs.stripe.com/connect/direct-charges-fee-payer-behavior
- https://docs.stripe.com/connect/connect-cross-border-payouts
- https://docs.stripe.com/connect/currencies/fx-quotes-api
- https://docs.stripe.com/connect/required-verification-information (+ API `/_endpoint/get-requirement-selections-for-platform-country?platformCountry=NO` og `/_endpoint/get-requirements-for-setups`)
- https://docs.stripe.com/connect/identity-verification
- https://docs.stripe.com/connect/platform-tax-reporting/collection
- https://docs.stripe.com/connect/manual-payouts
- https://docs.stripe.com/connect/manage-payout-schedule
- https://docs.stripe.com/connect/payouts-connected-accounts
- https://docs.stripe.com/connect/account-balances
- https://docs.stripe.com/connect/instant-payouts
- https://docs.stripe.com/connect/platform-controls-for-stripe-dashboard-accounts
- https://docs.stripe.com/connect/account-debits
- https://docs.stripe.com/connect/subscriptions
- https://docs.stripe.com/connect/saas/tasks/app-fees
- https://docs.stripe.com/payments/pay-with-balance
- https://docs.stripe.com/invoicing/connect?accounts-namespace=v2
- https://docs.stripe.com/api/invoices/pay
- https://docs.stripe.com/tax/supported-countries/europe/norway
- https://docs.stripe.com/payouts
- https://docs.stripe.com/payments/place-a-hold-on-a-payment-method
- https://docs.stripe.com/payments/extended-authorization?platform=web&ui=elements
- https://docs.stripe.com/payments/vipps
- https://docs.stripe.com/payments/vipps/accept-a-payment?payment-ui=direct-api
- https://docs.stripe.com/payments/mobilepay
- https://docs.stripe.com/payments/swish
- https://docs.stripe.com/payments/klarna
- https://docs.stripe.com/payments/pay-by-bank
- https://docs.stripe.com/apple-pay?platform=web
- https://docs.stripe.com/payments/payment-methods/pmd-registration?dashboard-or-api=api
- https://docs.stripe.com/terminal/features/connect
- https://docs.stripe.com/terminal/features/connect?connect-charge-type=destination
- https://docs.stripe.com/terminal/payments/setup-reader/tap-to-pay?platform=ios
- https://docs.stripe.com/terminal/payments/setup-reader/tap-to-pay?platform=android
- https://docs.stripe.com/terminal/payments/ready-made-apps

**Stripe prissider og juridisk**
- https://stripe.com/en-no/pricing
- https://stripe.com/en-no/pricing/local-payment-methods
- https://stripe.com/en-se/pricing/local-payment-methods
- https://stripe.com/en-dk/pricing/local-payment-methods
- https://stripe.com/en-fi/pricing/local-payment-methods
- https://stripe.com/en-no/payments/pricing (+ en-se, en-dk, en-fi)
- https://stripe.com/en-no/connect/pricing (+ en-se, en-dk, en-fi)
- https://stripe.com/en-no/terminal (+ en-se, en-dk, en-fi)
- https://stripe.com/en-no/radar/pricing
- https://stripe.com/en-no/tax/pricing
- https://stripe.com/en-no/invoicing/pricing
- https://stripe.com/en-no/billing/subscriptions/pricing
- https://stripe.com/en-no/legal/restricted-businesses
- https://stripe.com/guides/frequently-asked-questions-about-stripe-connect-and-psd2

**Stripe support**
- https://support.stripe.com/questions/taxes-on-stripe-fees-for-norway-based-businesses
- https://support.stripe.com/questions/accepting-payments-for-pre-orders
- https://support.stripe.com/questions/stripe-credit-underwriting-process
- https://support.stripe.com/questions/credit-account-review-process-frequently-asked-questions
- https://support.stripe.com/questions/reserves-frequently-asked-questions
- https://support.stripe.com/questions/selling-on-stripe-without-a-separate-business-entity

**Medusa / Mercur**
- https://github.com/medusajs/medusa/tree/develop/packages/modules/providers/payment-stripe
- https://github.com/medusajs/medusa/blob/develop/packages/modules/providers/payment-stripe/src/core/stripe-base.ts
- https://github.com/medusajs/medusa/blob/develop/packages/modules/providers/payment-stripe/src/types/index.ts
- https://docs.medusajs.com/resources/commerce-modules/payment/payment-provider/stripe
- https://docs.medusajs.com/resources/references/payment/provider
- https://docs.medusajs.com/resources/recipes/marketplace
- https://github.com/mercurjs/mercur
- https://github.com/mercurjs/mercur/blob/main/apps/docs/resources/integrations/stripe-connect/overview.mdx
- https://github.com/mercurjs/mercur/blob/main/apps/docs/resources/integrations/stripe-connect/payments-and-capture.mdx

**Regnskap**
- https://hjelp.fiken.no/stripe [L]
- https://www.poweroffice.no/utvidelser/stripe_snn [S]
- https://www.poweroffice.no/utvidelser/stripe_eMonkey [S]
- https://www.poweroffice.no/utvidelser/stripe-via-vevr [S]
- https://integrera.no/en/existingIntegrations/Tripletex [S]
