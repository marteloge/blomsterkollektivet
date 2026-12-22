# Betalingsalternativer til Stripe Connect for Blomsterkollektivet

Research utført 2026-12-21. Kun offentlige kilder. Ingen leverandører er kontaktet.

**Merking:**
- **[L]** = lest i kilden (siden er åpnet og lest).
- **[S]** = fra søk, ikke kontrollert (kun søketreff/sammendrag, eller siden kunne ikke leses).
- **[INF]** = min slutning ut fra kildene. Ikke en påstand fra leverandøren.
- Priser er i oppgitt valuta. Ingen av prissidene sier om pris er med eller uten mva, med mindre det står i teksten. Betalingstjenester er normalt mva-unntatt [INF].

**Krav fra Blomsterkollektivet som brukes som målestokk:**
1. Bonden skal være juridisk selger («merchant of record»).
2. Pengene skal ikke ligge hos plattformen uten at en lisensiert aktør holder dem.
3. Plattformen tar 2–4 % + 200 kr per dropp + årsabonnement.
4. Små bønder: ENK uten mva, små AS. Noen kan være privatpersoner.
5. Forhåndssalg uker/måneder før sending.
6. Norge først, så SE, DK, FI. Bonde og kunde i samme land.

---

## 1. Sammenligningstabell

Kort forklaring av kolonner: «Split» = finnes et produkt som deler én betaling mellom selger og plattform. «Holder pengene» = hvem som har midlene mellom betaling og utbetaling.

| Leverandør | Split/markedsplass | Hvem holder pengene / er MoR | Selgerland | Vipps / MobilePay / Swish | Kort / BankAxept / Klarna / faktura | Selger-KYC (ENK? privat?) | Pris | Utbetaling til selger | API/egnet for 1 utvikler |
|---|---|---|---|---|---|---|---|---|---|
| **Dintero Split Payout** | Ja. `splits` per ordrelinje, også ved capture/refund [L](https://docs.dintero.com/docs/checkout/split-payment/creating-split-session) | Dintero (lisens fra Finanstilsynet, lenket fra [L](https://www.dintero.com/pricing)). «Platform»-modell: bonden er MoR via `merchant.payout_destination_id` [L](https://docs.dintero.com/docs/checkout/use-cases/platform-split-payments) | Merchants i NO, SE, DK [L](https://dintero.com/faq). FI ikke nevnt | Vipps, MobilePay, Swish i Checkout [L](https://dintero.com/). Om alle virker med split: ikke oppgitt | Visa/MC, Klarna, Walley, Billie, Apple/Google Pay [L](https://www.dintero.com/payment-methods). Faktura via Kravia (NO/SE/FI) [L](https://docs.dintero.com/docs/checkout/kravia/overview). BankAxept: kun nevnt for terminal-butikker [L](https://docs.dintero.com/llms.txt) | `type: company` eller `individual` [L](https://docs.dintero.com/docs/checkout/split-payment/add-payout-destinations). KYC-skjema + e-signering, Dintero godkjenner | «Contact sales» [L](https://dintero.com/pricing-split-payout). Eldre publisert pris (speil): 1 kr + ~1,75 % + 5 kr/utbetaling + fra 195 kr/mnd + 29 kr/selger/mnd [L](https://dintero.webflow.io/no/priser-split-payment) | Ukentlig (tirsdag) gratis, månedlig gratis, daglig 395 kr/mnd; min. 2 virkedager etter at midler mottas [L](https://docs.dintero.com/docs/integrations/support/when-to-expect-payouts) | God. REST, webhooks, sandbox med auto-godkjenning [L](https://docs.dintero.com/docs/checkout/split-payment/add-payout-destinations). Norsk support |
| **Vipps MobilePay direkte** | Nei. «does not support splitting payments to charge a fee» [L](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units) | Vipps MobilePay → bondens konto direkte, hvis hver bonde er egen merchant [L](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units) | NO, DK, FI [L](https://developer.vippsmobilepay.com/docs/knowledge-base/applying-for-services). Ikke SE for merchants | Vipps (NO), MobilePay (DK/FI; heter Vipps fra 12.01.2027) [L](https://developer.vippsmobilepay.com/docs/knowledge-base/brand-change) | ePayment API støtter «Vipps, MobilePay, and cards» [L](https://developer.vippsmobilepay.com/docs/APIs/epayment-api/README). BankAxept nevnt som reservasjonsmetode [L](https://developer.vippsmobilepay.com/docs/knowledge-base/reserve-and-capture). Ikke Klarna | Krever org.nr. i Brønnøysund + norsk bankkonto på org.nr. [L](https://help.vippsmobilepay.com/nb-NO/articles/what-do-i-need-before-applying). ENK: ja (har org.nr.) [INF]. Privatperson: nei [INF] | NO nett: 2,99 % + 1 kr (<10 MNOK), 1,99 % + 1 kr (>10 MNOK) [L](https://vippsmobilepay.com/nb-NO/priser-betaling-pa-nett). DK: 0,59 % + 1 DKK, 0,89 % + 1 DKK fra 01.01.2027 [L](https://vippsmobilepay.com/da-DK/pricing). FI: 2,49 % + 0,20 € [L](https://vippsmobilepay.com/fi-FI/pricing) | NO: daglig/ukentlig/månedlig; daglig = capture dag 1 → utbetalt dag 3. DK/FI: daglig, dag 2 [L](https://developer.vippsmobilepay.com/docs/knowledge-base/settlements) | Svært god dokumentasjon. Partnernøkler for mange bønder [L](https://developer.vippsmobilepay.com/docs/partner/partner-keys) |
| **Swish direkte** | Nei. Hver mottaker må ha egen bankavtale [S](https://www.swish.nu/faq/company?category=connect&lang=sv) | Bondens svenske bank. Penger rett inn på bondens konto [L](https://seb.se/foretag/digitala-tjanster/swish-foretag/swish-handel) | Kun Sverige, SEK [L](https://seb.se/foretag/digitala-tjanster/swish-foretag/swish-handel) | Swish | Nei | Kunde i svensk bank med företagskonto [L](https://seb.se/foretag/digitala-tjanster/swish-foretag/swish-handel) | Swedbank: 3 kr/betaling, 50 kr/mnd, 1 000 kr oppsett [L](https://www.swedbank.se/foretag/betala-och-ta-betalt/swish/swish-handel.html). SEB: 2,50 kr/betaling, 60 kr/mnd [L](https://seb.se/foretag/digitala-tjanster/swish-foretag/swish-handel) (SEK) | Sanntid [L](https://www.swedbank.se/foretag/betala-och-ta-betalt/swish/swish-handel.html) | Krever sertifikater. Plattform kan bli «teknisk leverandør» med ett sertifikat for alle [L](https://platform-docs.dev.gingerpayments.com/processing/swish) |
| **Adyen for Platforms** | Ja, split + holde midler + payouts [L](https://docs.adyen.com/platforms) | Adyen. To modeller: «platform» (brukerne selger) og «marketplace» (din merkevare) [L](https://docs.adyen.com/marketplaces) | NO, SE, DK, FI m.fl. [L](https://docs.adyen.com/platforms) | Vipps (NO/NOK), MobilePay (DK, FI), Swish (SE) [L](https://docs.adyen.com/payment-methods/vipps) [L](https://docs.adyen.com/payment-methods/mobilepay) [L](https://docs.adyen.com/payment-methods/swish) | Kort, Klarna m.m. [L](https://www.adyen.com/pricing) | Individual, Organization og Sole Proprietorship støttet i NO/SE/DK/FI [L](https://docs.adyen.com/platforms/verification-requirements) | Fast prosesseringsgebyr + metodegebyr. Ingen mnd.-avgift, men «minimum invoice depending on industry or business model» [L](https://www.adyen.com/pricing). Plattformpris: må spørres | Managed eller custom payouts [L](https://docs.adyen.com/platforms) | Kraftig, men stort. Salgsdrevet onboarding [INF] |
| **Mollie Connect** | Ja, «Connect for Marketplaces»: routing (forsinket opptil 90 dager) [L](https://docs.mollie.com/docs/delayed-routing). Må aktiveres på forespørsel [L](https://docs.mollie.com/docs/connect-route-and-split-payments) | Mollie. I split-modellen er **markedsplassen payment owner** og har chargeback-ansvar [L](https://docs.mollie.com/docs/connect-route-and-split-payments) | EØS + UK + CH [L](https://docs.mollie.com/docs/swish) | Vipps: beta, krever norsk virksomhet og egen Vipps-avtale [L](https://docs.mollie.com/docs/vipps). MobilePay: beta, DK/FI [L](https://docs.mollie.com/docs/mobilepay). Swish: SE [L](https://docs.mollie.com/docs/swish) | Kort, Klarna, PayPal m.m. [L](https://www.mollie.com/pricing) | Markedsplass: kun juridiske enheter, ikke privatpersoner [L](https://docs.mollie.com/docs/connect-onboard-merchants) | Publisert: EØS-kort 1,80 % + 0,25 €, Vipps 1,80 % + 0,25 €, MobilePay 1,80 % + 0,25 €, Swish 1,25 % + 0,25 € [L](https://www.mollie.com/pricing) | Delayed routing krever brutto-oppgjør og månedlig faktura for gebyrer [L](https://docs.mollie.com/docs/connect-route-and-split-payments) | God, selvbetjent [INF]. NOK/SEK/DKK kun i delayed routing [L](https://docs.mollie.com/docs/connect-route-and-split-payments) |
| **Nexi Checkout (Easy)** | Ikke funnet. «Payouts» gjelder egen utbetaling [L](https://developer.nexigroup.com/nexi-checkout/en-EU/docs/payouts/) | Nexi → én merchant | Ikke kontrollert | Swish (SE), MobilePay (DK/FI) [L](https://developer.nexigroup.com/nexi-checkout/en-EU/docs/payment-methods/). Vipps krever tilleggsavtale [L](https://developer.nexigroup.com/nexi-checkout/en-EU/docs/vipps/) | Kort, Dankort, Trustly (bl.a. NO, SE, DK, FI) [L](https://developer.nexigroup.com/nexi-checkout/en-EU/docs/payment-methods/) | – | Ikke funnet | Ikke funnet | Ikke egnet for split |
| **Klarna** | Ikke funnet som split-produkt i Klarnas dokumentasjonsindeks [L](https://docs.klarna.com/llms.txt). Markedsplass-data (EMD) sendes via PSP [L](https://docs.dintero.com/docs/checkout/klarna-emd) | – | – | – | Klarna som metode via Dintero/Adyen/Mollie | – | – | – | Bruk via PSP |
| **Svea** | Ikke funnet [S] | – | – | Swish, Vipps, MobilePay nevnt [S] | Faktura, delbetaling, kort [S] | – | Ikke funnet | – | Ikke vurdert videre |
| **Walley** | Ikke funnet. Side for «Platforms & Partners» handler om netthandelsplattformer [L](https://www.walleypay.com/business/platforms-partners/) | – | – | Swish, Vipps, MobilePay i Walley Checkout [L](https://www.walleypay.com/business/payment-methods/swish-vipps-mobilepay/) | Faktura/delbetaling | – | Ikke funnet | – | Kan brukes som metode via Dintero [L](https://www.dintero.com/payment-methods) |
| **Qliro** | Ikke funnet. Har markedsplasser som kunder (Fyndiq, CDON) [L](https://qliro.com/for-merchants) | – | – | Swish, Vipps, MobilePay [S] | Faktura/delbetaling | – | Ikke funnet | – | Ikke vurdert videre |
| **PayPal (Complete Payments)** | Ja, multiparty for markedsplasser [L](https://developer.paypal.com/platforms/overview) | PayPal | Selgere i NO, SE, DK, FI kan onboardes [L](https://developer.paypal.com/platforms/seller-onboarding) | Ikke funnet | PayPal, kort, Pay Later [L](https://developer.paypal.com/platforms/overview) | «Casual sellers» (privat) og «business sellers» [L](https://developer.paypal.com/platforms/seller-onboarding) | Ikke kontrollert | Ikke kontrollert | Mangler Vipps → svak i Norge [INF] |
| **Mangopay** | Ja, e-penger-lommebøker [L](https://www.mangopay.com/pricing) | Mangopay (EMI) [L](https://www.mangopay.com/pricing) | Ikke kontrollert | Swish (SE) i metodeliste. Vipps/MobilePay ikke i listen [L](https://docs.mangopay.com/guides/payment-methods) | Kort, Klarna, PayPal m.m. [L](https://docs.mangopay.com/guides/payment-methods) | Natural User, Business, Soletrader m.m. [L](https://docs.mangopay.com/guides/users/types) | Kun tilbud, «no fixed public tiers» [L](https://www.mangopay.com/pricing) | Ikke kontrollert | Enterprise-fokus [L](https://www.mangopay.com/pricing) |
| **Lemonway** | Ja, markedsplass-wallets [S] | Lemonway (fransk lisens, EØS-passport) [S] | Ikke kontrollert | Ikke funnet | Kort m.m. | Ikke kontrollert | «Personalized pricing» [L](https://www.lemonway.com/en/pricing-marketplace) | Ikke kontrollert | Ikke vurdert videre |
| **Trustly / Brite / Zimpler** | Konto-til-konto innbetaling og payouts, ikke markedsplass-split [S] | – | Trustly i bl.a. NO/SE/DK/FI via Nexi [L](https://developer.nexigroup.com/nexi-checkout/en-EU/docs/payment-methods/) | – | Bankbetaling | – | Ikke funnet | – | Kun som betalingsmetode via PSP |
| **Shopify Payments** (sammenligning) | Nei, én butikk per konto [INF] | Shopify | NO, SE, DK, FI støttet [L](https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries) | MobilePay/Swish [S] | Kort | – | – | – | Ikke aktuelt (Medusa) |
| **Stripe Connect** (referanse) | Se egen rapport fra StripeConnectNorden | | | | | | | | |

---

## 2. Dintero i dybden

### 2.1 Hva Split Payout er
- Én Checkout-betaling deles mellom flere mottakere. Dintero betaler hver andel til mottakerens «payout destination» [L](https://docs.dintero.com/docs/checkout/split-payment/split-overview).
- Fire steg: aktiver Dintero Payout, opprett payout destinations, lag sesjoner med `splits`, avstem med rapporter [L](https://docs.dintero.com/docs/checkout/split-payment/split-overview).
- Dintero kaller seg «the only Norwegian acquirer» og direkte medlem av Visa og Mastercard [L](https://dintero.com/).
- Dintero har betalingslisens fra Finanstilsynet (lenke på prissiden) [L](https://www.dintero.com/pricing).

### 2.2 Markedsplass vs. plattform — viktig for oss
| | Marketplace | Platform |
|---|---|---|
| Kunden kjøper fra | Markedsplassens merkevare | Selgeren, i eget navn |
| Merchant of record | Markedsplassen | Hver selger |
| KYC | Lettere KYC av selger | Fullere KYC av selger |

Kilde: [L](https://docs.dintero.com/docs/checkout/use-cases/marketplaces-and-platforms).
- Man velger ikke selv. Dintero bestemmer modellen ved onboarding [L](https://docs.dintero.com/docs/checkout/use-cases/marketplaces-and-platforms).
- På plattform må hver sesjon ha `merchant.payout_destination_id`. Mangler den, eller er selgeren ikke godkjent (`ACTIVE`), avvises sesjonen med 400 [L](https://docs.dintero.com/docs/checkout/split-payment/creating-split-session).
- For Blomsterkollektivet (bonden er selger) passer **plattform-modellen** [INF]. Ulempen er fullere KYC per bonde.

### 2.3 Onboarding av bønder (payout_destination)
- `POST /v1/accounts/{account_id}/payout-destinations`. Påkrevd: `payout_destination_id`, `payout_reference`, `bank_accounts` [L](https://docs.dintero.com/docs/checkout/split-payment/add-payout-destinations).
- `type: company` krever org.nr. og land. `type: individual` krever navn, fødselsdato, land, statsborgerskap og fødselsnummer [L](https://docs.dintero.com/docs/checkout/split-payment/add-payout-destinations).
- Svaret gir en `contract_url`. Bonden fyller ut erklæring og signerer elektronisk. Dintero sender påminnelser etter 24 t, 2 d, 1 u, 2 u og 4 u [L](https://docs.dintero.com/docs/checkout/split-payment/add-payout-destinations).
- Status går fra `WAITING_FOR_DECLARATION` til `ACTIVE`. Webhook `approval_payout_destination_update` [L](https://docs.dintero.com/docs/checkout/split-payment/add-payout-destinations).
- Bankkonto: 1–2 kontoer, BBAN/IBAN. Støttede bankland inkluderer NO, SE, DK, FI, IS og resten av EØS, UK, US [L](https://docs.dintero.com/api-reference/payout-destinations/aid_mgmnt_payout_destinations_post).
- Utbetalingsintervall per selger: `day`, `week`, `month`, `manual` [L](https://docs.dintero.com/api-reference/payout-destinations/aid_mgmnt_payout_destinations_post).
- Sandbox: `AUTO_APPROVE` i beskrivelsen godkjenner selgeren automatisk [L](https://docs.dintero.com/docs/checkout/split-payment/add-payout-destinations).
- Dintero kan erstatte sine standardvilkår for selgere med egne avtaler (`custom_agreements`), men det krever Dintero-admin og gir manuell behandling [L](https://docs.dintero.com/api-reference/payout-destinations/aid_mgmnt_payout_destinations_post).
- Bondens KYC-skjema spør bl.a. om PEP og andre som kontrollerer selskapet [L](https://www.dintero.com/products/split-payout).

### 2.4 Splits, gebyr og refusjon
- `splits` per ordrelinje med `payout_destination_id` og `amount`. Eksempel med 70 kr provisjon + 399,90 kr til selger [L](https://docs.dintero.com/docs/checkout/split-payment/creating-split-session).
- Gebyrer deles proporsjonalt som standard. `fee_split` lar f.eks. plattformen bære alle gebyrer. `equal_fee_only` må aktiveres av Dintero [L](https://docs.dintero.com/docs/checkout/split-payment/creating-split-session).
- Delvis capture/refund kan ha andre splits enn sesjonen. `fee_split` må sendes på nytt ved delvis capture [L](https://docs.dintero.com/docs/checkout/split-payment/creating-split-session).
- Flytte penger mellom selgere: fund transfer-API med idempotens-ID [L](https://docs.dintero.com/docs/checkout/split-payment/fund-transfer). Kan brukes til å trekke plattformens faste dropp-avgift (200 kr) fra bondens saldo [INF].
- Ekstrautbetaling: «On-demand payout» flytter ventende midler til neste daglige kjøring [L](https://docs.dintero.com/api-reference/payout-destinations/oid_mgmnt_payout_destinations_payouts_post).
- Rapporter: én oppgjørsrapport per bankoverføring til selger (PDF/XML/CSV), webhook `settlement_add` [L](https://docs.dintero.com/docs/checkout/split-payment/split-reports).

### 2.5 Betalingsmåter og land
- Metoder: Visa, Mastercard, Vipps, Klarna, Apple Pay, Google Pay, Swish, MobilePay, Walley, Billie [L](https://www.dintero.com/payment-methods) og Click to Pay [L](https://dintero.com/faq).
- Merchants: «currently supports merchants based in Norway, Sweden, and Denmark» [L](https://dintero.com/faq). **Finland er ikke nevnt.**
- Valuta: NOK, SEK og DKK kan utbetales til norske, svenske og danske kontoer. EUR kun til EUR-konto i NO/SE/DK [L](https://dintero.com/faq).
- Vipps via Dintero går gjennom kortautorisasjon; Vipps sender et nettverkstoken til Dintero [L](https://docs.dintero.com/docs/checkout/vipps). Derfor kan Dintero holde og splitte Vipps-penger [INF].
- Faktura: Kravia for B2B, B2C og samlefaktura (B2B per periode) i NO, SE, FI [L](https://docs.dintero.com/docs/checkout/kravia/overview). Kan være aktuelt for stilker til blomsterbutikker [INF]. Faktura gir ingen garanti for innbetaling [L](https://docs.dintero.com/docs/checkout/kravia/overview).
- Abonnement: kort-tokenisering for gjentakende trekk, må aktiveres av Dintero [L](https://docs.dintero.com/docs/checkout/use-cases/subscriptions). Kan brukes til Pro/Premium-abonnement fra bønder [INF].
- «Dintero Billing» som eget produkt: **ikke funnet**. Det finnes et Billing API med `billing/subscriptions`-endepunkt, men formålet er ikke beskrevet [L](https://docs.dintero.com/billing-api.html). Må spørres.

### 2.6 Utbetalingstid
| Plan | Dag | Pris |
|---|---|---|
| Ukentlig (standard) | Hver tirsdag | Gratis |
| Månedlig | Første tirsdag | Gratis |
| Daglig | Hver virkedag | 395 kr/mnd |

Kilde: [L](https://docs.dintero.com/docs/integrations/support/when-to-expect-payouts). Minst 2 virkedager fra Dintero mottar pengene. Utbetaling regnes fra **capture**, ikke ordre [L](https://docs.dintero.com/docs/integrations/support/when-to-expect-payouts).

### 2.7 Forhåndssalg (reserve og capture)
- Kort: reservasjon ca. 7 dager, ofte mulig å capture i 30+ dager [L](https://www.dintero.com/knowledge-base/authorizations).
- Vipps: Visa 7 dager, Mastercard 30 dager. Etter det kan Vipps forsøke ny belastning, som kan feile [L](https://www.dintero.com/knowledge-base/authorizations).
- Klarna: 28 dager, automatisk forlenget opptil 6 måneder. Walley: 90 dager [L](https://www.dintero.com/knowledge-base/authorizations).
- Dintero viser til at man ikke skal capture før varen er levert, med henvisning til Forbrukertilsynet [L](https://docs.dintero.com/docs/checkout/transaction-management).
- Konsekvens: Et dropp med sending om 6 uker kan ikke trygt reservere kort/Vipps ved bestilling. Alternativer: (a) belaste ved bestilling som forskudd (juridisk vurdering, se ReglerSkattFaktura), (b) reservere og ta risiko ved capture, (c) sende betalingslenke rett før sending [INF].

### 2.8 Fysisk betaling på marked
- Terminal («Card (Present)») via samme API. Krever payout destination, butikk og terminal per selger [L](https://docs.dintero.com/docs/checkout/in-person/overview).
- Land: NO (NOK), DK (DKK), SE (SEK). Valuta må matche selgerens land [L](https://docs.dintero.com/docs/checkout/in-person/overview).
- Status: «early access», piloter, starter i NO og SE. Terminaler leies. Pris per tilbud [L](https://www.dintero.com/products/ipp).
- Vipps, MobilePay og Klarna på marked: via QR/SMS-lenke til Checkout på kundens telefon [L](https://www.dintero.com/products/ipp).
- Dintero leverer ikke kassasystem. Kassasystemkrav må dekkes av annen løsning [L](https://docs.dintero.com/docs/checkout/in-person/overview).

### 2.9 Pris
- I dag: kun tilbud, «Contact sales» [L](https://www.dintero.com/pricing) [L](https://dintero.com/pricing-split-payout).
- Eldre publiserte priser finnes på et webflow-speil. Uklart hvor gamle de er:
  - Split Payment: 1 kr + gj.snitt 1,75 % per transaksjon, 5 kr per utbetaling, fra 195 kr/mnd + 29 kr/mnd per selger [L](https://dintero.webflow.io/no/priser-split-payment).
  - Samme speil, annen side: Split 1 kr + 1,75 %, 5 kr/utbetaling, 995 kr/mnd [L](https://dintero.webflow.io/no/priser).
  - Sidene motsier hverandre. Bruk dem bare som anslag.
- Regneeksempel med de eldre tallene, ordre 600 kr: 1 kr + 10,50 kr = 11,50 kr (1,9 %) [INF]. Med 20 bønder: 580 kr/mnd i selgeravgift + grunnavgift [INF].

---

## 3. Vipps MobilePay direkte i dybden

### 3.1 Markedsplass og deling
- Vipps MobilePay **deler ikke betalinger** for å ta gebyr [L](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units).
- To lovlige veier for gebyr: (1) motta hele beløpet og betale videre — krever trolig e-pengelisens, eller (2) la selgeren motta alt og **fakturere selgeren for gebyret** [L](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units).
- To markedsplass-modeller [L](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units):
  - **Én merchant**: markedsplassen er eneste merchant. Da holder plattformen pengene → krever konsesjon.
  - **Flere merchants**: hver selger er egen Vipps-kunde. Betaling går rett til selgeren. En felles handlekurv for flere selgere kan ikke betales i én operasjon.
- For Blomsterkollektivet: én selger per dropp/brett. Derfor rammer ikke «felles handlekurv»-begrensningen [INF].
- Refusjon kan bare gjøres av merchanten som mottok betalingen [L](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units).
- «Vipps MobilePay cannot hold money for merchants» [L](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units).

### 3.2 Partner-/plattformmodellen
- Partnere integrerer på vegne av merchants. Søknad via «Become our partner» [L](https://vippsmobilepay.com/en-NO/business/partner).
- **Partnernøkler**: ett sett nøkler for alle merchants' salgssteder. Header `Merchant-Serial-Number` er påkrevd [L](https://developer.vippsmobilepay.com/docs/partner/partner-keys).
- Partnernøkler virker bare i produksjon. I test brukes salgssted-nøkler [L](https://developer.vippsmobilepay.com/docs/partner/partner-keys).
- Partnernøkler gir ikke Report API. Det krever egne regnskapsnøkler og samtykke fra merchant [L](https://developer.vippsmobilepay.com/docs/partner/partner-keys).
- **Management API**: forhåndsutfylt produktbestilling for nye merchants, status på bestillinger, partnerspesifikke prispakker [L](https://developer.vippsmobilepay.com/docs/APIs/management-api/README). Kun i produksjon.
- Onboarding: bonden må selv signere merchantavtale med eID og sende produktbestilling. Vipps gjør KYC/AML [L](https://developer.vippsmobilepay.com/docs/partner/merchant-signup).
- «It is not possible for users to pay the partner instead of the merchant» [L](https://developer.vippsmobilepay.com/docs/partner/merchant-signup).
- Krav til bonden: org.nr. i Brønnøysund og norsk bankkonto knyttet til org.nr. [L](https://help.vippsmobilepay.com/nb-NO/articles/what-do-i-need-before-applying). Bankkonto må tilhøre samme org.nr. [L](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units).
- Krav til partner: antall merchants, sertifisering e.l. står ikke offentlig. Integrasjonen må godkjennes per API via sjekkliste [L](https://developer.vippsmobilepay.com/docs/partner/partner-faq).

### 3.3 Priser 2026 (standardnivå)
| Marked | Nett (integrert) | Betalingslenke | Vippsnummer / mobil kasse (marked) |
|---|---|---|---|
| Norge | 2,99 % + 1 NOK (<10 MNOK), 1,99 % + 1 NOK (>10 MNOK) [L](https://vippsmobilepay.com/nb-NO/priser-betaling-pa-nett) | 2,49 % + 1 NOK [L](https://vippsmobilepay.com/nb-NO/pricing) | 1,75 % [L](https://vippsmobilepay.com/nb-NO/pricing) |
| Danmark | 0,59 % + 1 DKK, 0,89 % + 1 DKK fra 01.01.2027 [L](https://vippsmobilepay.com/da-DK/pricing) | 1,49 % + 1 DKK [L](https://vippsmobilepay.com/da-DK/pricing) | 0,99 % [L](https://vippsmobilepay.com/da-DK/pricing) |
| Finland | 2,49 % + 0,20 EUR [L](https://vippsmobilepay.com/fi-FI/pricing) | 2,39 % + 0,20 EUR [L](https://vippsmobilepay.com/fi-FI/pricing) | 1,75 % [L](https://vippsmobilepay.com/fi-FI/pricing) |

- Faste betalinger (Recurring) har samme pris som integrert betaling i NO [L](https://vippsmobilepay.com/nb-NO/priser-betaling-pa-nett) og DK [L](https://vippsmobilepay.com/da-DK/pricing), og samme som nett i FI [L](https://vippsmobilepay.com/fi-FI/pricing).
- Andre prisnivåer kan avtales direkte eller via partnere [L](https://vippsmobilepay.com/nb-NO/pricing).
- Mva: ikke oppgitt på prissidene.
- Regneeksempel NO, ordre 600 kr: 1 + 17,94 = 18,94 kr (3,2 %) [INF].

### 3.4 Sverige
- Merchants kan bare søke i DK, FI og NO [L](https://developer.vippsmobilepay.com/docs/knowledge-base/applying-for-services).
- Vipps finnes for svenske brukere siden høsten 2024, 170 000 svenske brukere, ny Sverigesjef fra 1.6.2026, distribusjonspartnerskap med Kustom [L](https://www.vipps.se/news/vipps-mobilepay-utnaemner-sverigechef).
- Svenske brukere kan betale til norske, danske og finske bedrifter [L](https://www.vipps.se/news/vipps-mobilepay-utnaemner-sverigechef).
- MobilePay heter Vipps i DK og FI fra 12.01.2027 [L](https://vipps.se/news/vipps-blir-vipps-i-hela-norden).
- Swish bekrefter samarbeid med Vipps er påbegynt, innhold ikke kjent (sekundærkilde) [L](https://metromode.se/ekonomi/swish-bekraftar-arbetet-med-vipps-har-borjat/).
- Konklusjon: Vipps er ikke et alternativ for svenske bønder i 2026 [INF].

### 3.5 Reserve/capture og forskudd
- Standard er reserve capture. Direct capture bare i eCom API og Recurring API, og bare via partner/KAM etter compliance-sjekk [L](https://developer.vippsmobilepay.com/docs/knowledge-base/reserve-and-capture).
- «By regulation, you must not capture a payment until the product or service is ready to be delivered» [L](https://developer.vippsmobilepay.com/docs/knowledge-base/reserve-and-capture).
- Frist for capture-forsøk: NO 180 dager, DK/FI 14 dager (late capture etter søknad) [L](https://developer.vippsmobilepay.com/docs/knowledge-base/reserve-and-capture).
- Men bankene slipper reservasjonen tidligere: Visa 5–7 dager, Mastercard 30 dager, BankAxept 7 dager hard grense [L](https://developer.vippsmobilepay.com/docs/knowledge-base/reserve-and-capture).
- `captureGuaranteedUntil` i ePayment viser hvor lenge capture er garantert [L](https://developer.vippsmobilepay.com/docs/knowledge-base/reserve-and-capture).
- Ubrukte reservasjoner skal kanselleres raskt [L](https://developer.vippsmobilepay.com/docs/knowledge-base/payment-rules).
- «Long-living payments» (`expiresAt` opptil 60 dager, betalingsforespørsel til kundens app): i Norge bare «in special circumstances», må godkjennes [L](https://developer.vippsmobilepay.com/docs/APIs/epayment-api/api-guide/features/long-living-payments).
- For dropp: send en betalingsforespørsel når droppet er klart, eller reserver ved bestilling og capture før sending med risiko for feil [INF].

### 3.6 Utbetaling
- NO: daglig, ukentlig (mandag) eller månedlig, kan endres i portalen. Daglig: capture mandag → utbetalt onsdag [L](https://developer.vippsmobilepay.com/docs/knowledge-base/settlements).
- DK/FI: daglig, capture mandag → utbetalt tirsdag [L](https://developer.vippsmobilepay.com/docs/knowledge-base/settlements).
- Én utbetaling per salgssted per periode [L](https://developer.vippsmobilepay.com/docs/knowledge-base/settlements).

### 3.7 Recurring API (abonnement fra bønder)
- Avtaler med fast, variabel eller fleksibel pris, initial charge, kampanjer [L](https://developer.vippsmobilepay.com/llms.txt) [L](https://developer.vippsmobilepay.com/docs/APIs/recurring-api/README).
- Recurring krever ekstra risikovurdering [L](https://developer.vippsmobilepay.com/docs/knowledge-base/applying-for-services).
- Plattformens årsabonnement til bønder kan tas med Recurring på plattformens egen Vipps-avtale [INF]. Bønder er bedriftskunder, så faktura kan være like enkelt [INF].

### 3.8 Fysisk betaling på marked
- ePayment støtter betaling ved fysisk tilstedeværelse og engangs-QR [L](https://developer.vippsmobilepay.com/docs/APIs/epayment-api/README).
- Separate salgssteder kan kreves for nett og fysisk salg (ulik MCC) [L](https://developer.vippsmobilepay.com/docs/knowledge-base/payment-rules).
- Vippsnummer/mobil kasse: 1,75 % i NO [L](https://vippsmobilepay.com/nb-NO/pricing).

---

## 4. Swish direkte

- Swish Handel krever kundeforhold og företagskonto i svensk bank, og Swish API [L](https://seb.se/foretag/digitala-tjanster/swish-foretag/swish-handel).
- Alle betalinger i SEK. Maks 150 000 kr per betaling hos SEB [L](https://seb.se/foretag/digitala-tjanster/swish-foretag/swish-handel).
- Avtale må alltid inngås direkte med bank; firmanavnet vises for kunden [S](https://www.swish.nu/faq/company?category=connect&lang=sv). (swish.nu krever JavaScript og kunne ikke leses.)
- Plattform kan bli «teknisk leverandør» med ett sertifikat for alle merchants. Hver merchant beholder egen avtale, pengene går rett til merchantens konto [L](https://platform-docs.dev.gingerpayments.com/processing/swish) (tredjepartsdokumentasjon).
- Swish er alltid et salg, uten forhåndsreservasjon. Forespørsel utløper etter 3 minutter [L](https://platform-docs.dev.gingerpayments.com/processing/swish). Altså forskudd ved forhåndssalg [INF].
- Pris settes av banken: Swedbank 3 kr/betaling + 50 kr/mnd + 1 000 kr oppsett [L](https://www.swedbank.se/foretag/betala-och-ta-betalt/swish/swish-handel.html). SEB 2,50 kr/betaling + 60 kr/mnd [L](https://seb.se/foretag/digitala-tjanster/swish-foretag/swish-handel).
- Modellen ligner Vipps' flermerchant-modell: hver svensk bonde trenger egen Swish-avtale, plattformen fakturerer gebyrer [INF].
- Alternativ: Swish via PSP med split (Adyen, Mollie). Da er det PSP-en som mottar [L](https://docs.adyen.com/payment-methods/swish) [L](https://docs.mollie.com/docs/swish).

---

## 5. Øvrige leverandører, kort

### Adyen for Platforms
- Onboarder, verifiserer, splitter, holder midler og betaler ut [L](https://docs.adyen.com/platforms).
- Marketplace-modellen: kun nettbetaling, kunden handler med din merkevare. Platform-modellen: også fysisk, din merkevare kan være usynlig [L](https://docs.adyen.com/marketplaces) [L](https://docs.adyen.com/platforms).
- NO/SE/DK/FI: Individual, Organization og Sole Proprietorship støttet [L](https://docs.adyen.com/platforms/verification-requirements).
- Vipps: NOK, separate og delvise captures støttet, ikke recurring [L](https://docs.adyen.com/payment-methods/vipps). MobilePay: DKK/EUR [L](https://docs.adyen.com/payment-methods/mobilepay). Swish: SEK, QR, ikke separat capture, også i butikk [L](https://docs.adyen.com/payment-methods/swish).
- Adyen business accounts gjelder ikke NO/SE/DK [L](https://docs.adyen.com/business-accounts).
- Pris: ingen oppstart/mnd-avgift, men minimumsfaktura [L](https://www.adyen.com/pricing). Metodegebyr for Vipps/MobilePay/Swish kunne ikke leses ut av siden.
- FINN Fiks ferdig bruker Adyen (se avsnitt 6).

### Mollie Connect
- Split bare i «Connect for Marketplaces», aktiveres på forespørsel [L](https://docs.mollie.com/docs/connect-route-and-split-payments).
- Markedsplassen er «payment owner» og bærer chargebacks [L](https://docs.mollie.com/docs/connect-route-and-split-payments). Det bryter med at bonden skal være selger [INF].
- Delayed routing: ruting opptil 90 dager etter betaling, ellers går midlene til markedsplassen. NOK, SEK, DKK støttet [L](https://docs.mollie.com/docs/delayed-routing).
- Selger må ha bestått KYB før ruting [L](https://docs.mollie.com/docs/delayed-routing). Bare juridiske enheter [L](https://docs.mollie.com/docs/connect-onboard-merchants).
- Plattform-modell (SaaS): «Application Fees» per betaling, selgeren betaler Mollie-gebyret [L](https://docs.mollie.com/docs/connect-monetize-payments). Det ligner Stripe «direct charges» og passer bedre med bonden som selger [INF].
- Vipps i Mollie: beta, krever norsk virksomhet og egen Vipps-avtale med MSN [L](https://docs.mollie.com/docs/vipps). Om dette virker for tilkoblede bønder: må spørres.
- Utbetaling: opptil 5 utbetalinger/mnd gratis, deretter 0,25 € (når volum < 500 000 €/år) [L](https://www.mollie.com/pricing).
- Fysisk: Tap-app og terminaler, 0 €/mnd og 1,20 % for innenlandske forbrukerkort [L](https://www.mollie.com/pricing).

### Nexi Checkout
- Ingen split/markedsplass funnet. Kortreservasjon Visa/MC garantert 7 dager, capture uten garanti 30 dager [L](https://developer.nexigroup.com/nexi-checkout/en-EU/docs/payment-methods/).

### Klarna, Svea, Walley, Qliro
- Ingen egne split-produkter funnet. Klarna, Walley og Billie kan brukes som metoder via Dintero [L](https://www.dintero.com/payment-methods).
- Svea har budt på Qliro (nov. 2026) [S].

### PayPal Complete Payments
- Multiparty for markedsplasser, med «casual» og «business» selgere [L](https://developer.paypal.com/platforms/seller-onboarding).
- NO, SE, DK, FI kan onboarde begge typer «before payment» [L](https://developer.paypal.com/platforms/seller-onboarding).
- Vipps/MobilePay/Swish ikke funnet. Derfor svak dekning av norske kundevaner [INF].

### Mangopay og Lemonway
- Begge er wallet-modeller med e-pengelisens, rettet mot større plattformer, prisene kun på tilbud [L](https://www.mangopay.com/pricing) [L](https://www.lemonway.com/en/pricing-marketplace).
- Mangopay: NOK, SEK, DKK i valutalisten [L](https://docs.mangopay.com/guides/currencies); Swish i metodelisten, ikke Vipps/MobilePay [L](https://docs.mangopay.com/guides/payment-methods). Avkrysningene per valuta ble ikke vist i dokumentet som ble lest.

### Trustly / Brite / Zimpler
- Konto-til-konto. Ingen markedsplass-split funnet [S]. Trustly finnes i NO/SE/DK/FI via Nexi [L](https://developer.nexigroup.com/nexi-checkout/en-EU/docs/payment-methods/).

---

## 6. Hva bruker sammenlignbare markedsplasser?

| Markedsplass | Løsning | Kilde |
|---|---|---|
| FINN Fiks ferdig (NO) | Adyen. Selger må bli registrert kunde hos Adyen. Pengene holdes til handelen er gjennomført | [L](https://hjelpesenter.finn.no/hc/no/articles/22619024392210-Vilk%C3%A5r-for-Fiks-ferdig) [L](https://hjelpesenter.finn.no/hc/no/articles/22646989180050-Samarbeidspartnere-for-betalingsl%C3%B8sninger) |
| Tradera (SE) | Tradera har egen betalingstjeneste-tillatelse (lag 2010:751) og klientmidlerkonto. Metoder: Swish, kort, Apple/Google Pay, Klarna, Trustly | [L](https://www.tradera.com/support/se/terms/terms-and-conditions-payments/betalningsvillkor-fran-2026-10-27/) |
| Tise (NO/SE) | Stripe holder og gjør opp pengene | [S] (Tise-sidene kunne ikke leses) |
| DBA (DK) | «Fiks færdig» holder betalingen; leverandør ikke bekreftet | [S] (siden var tom ved lesing) |
| Epla (NO) | PayPal, faktura eller privat oppgjør (Vipps/bank) | [S] (hjelpesiden er deaktivert) |
| Dagens (NO) | dagens.farm-lenken sender nå til Foovi (B2B-programvare med fakturering) | [L](https://dagens.farm/privacy-policy) |
| REKO-ringer (NO) | Betaling direkte til produsent, på forhånd eller ved utlevering | [L](https://www.smabrukarlaget.no/media/uurhrkcz/handbok-for-reko-ringen.pdf). Vipps som vanligste metode [S] |
| Bondens marked (NO) | Egen forhåndsbestilling på bestilling.bondensmarked.no; teknisk løsning ikke bekreftet | [S] (sertifikatfeil ved lesing) |
| Lokalmat | Ikke funnet | Søk ga ingen primærkilde |

Mønster: Store aktører bruker Adyen eller egen lisens. Små lokale ordninger betaler bonden direkte med Vipps [INF].

---

## 7. Vurdering av de mest realistiske for én utvikler

### A. Dintero Split Payout (plattform-modell)
- **For:** Norsk, lisensiert, Vipps + kort + Klarna + faktura i én Checkout. Bonden kan være MoR. Støtter ENK og privatpersoner. God API og sandbox. Dekker NO, SE, DK.
- **Mot:** Pris kun på tilbud. Finland ikke nevnt. Fysisk terminal i «early access». Fuller KYC i plattform-modellen.
- **Arbeid:** Én integrasjon for onboarding, sesjoner, capture og rapporter. Medusa-plugin må lages selv [INF].

### B. Vipps MobilePay direkte, flermerchant + partnernøkler
- **For:** Ingen penger innom plattformen. Bonden er naturlig selger. Billigst mulig for Vipps. Kjent for kunder og bønder. Samme løsning kan brukes på marked (Vippsnummer).
- **Mot:** Ingen split: plattformen må **fakturere** bøndene for 2–4 %, dropp-avgift og abonnement. Ingen Klarna. Ikke Sverige. Hver bonde må signere egen Vipps-avtale. Partnergodkjenning kreves.
- **Arbeid:** Lav teknisk terskel. Mer administrativt arbeid (fakturering, purring).

### C. Stripe Connect (se egen rapport)
- Referanse for selvbetjent Nordisk dekning. Sammenlign mot A og B når StripeConnectNorden er ferdig.

### D. Adyen for Platforms
- **For:** Beste dekning: alle fire land, Vipps, MobilePay, Swish, ENK og privatpersoner, terminaler. Brukes av FINN.
- **Mot:** Minimumsfaktura, salgsdrevet, stort API. Trolig for tidlig for 5 000–50 000 kr per dropp [INF].

### Mollie Connect
- Rimelig og offentlig prisliste. Men split-modellen gjør plattformen til payment owner, og Vipps er beta med krav om egen Vipps-avtale. Ikke anbefalt som førstevalg [INF].

### Beste for Norge alene
**Dintero Split Payout** hvis prisen er akseptabel. **Vipps direkte (flermerchant)** er et billig og lovlig alternativ hvis plattformen godtar å fakturere gebyrer.

### Beste for hele Norden
Ingen nordisk-eid løsning dekker alle fire land med split i dag:
- Dintero: NO, SE, DK — ikke FI (må spørres).
- Vipps: NO, DK, FI — ikke SE.
- Adyen: alle fire, men tung og med minimum.
- Stripe Connect: se egen rapport.

---

## Det viktigste
1. Vipps MobilePay splitter ikke betalinger. Plattformen må enten fakturere bonden for gebyr eller ha en lisensiert PSP i midten [L](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units).
2. Vipps tillater «flere merchants»-modellen: hver bonde egen Vipps-avtale, plattformen bruker partnernøkler. Én selger per dropp gjør modellen gjennomførbar [L](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units) [L](https://developer.vippsmobilepay.com/docs/partner/partner-keys).
3. Dintero Split Payout har en «platform»-modell der bonden er merchant of record, og støtter både bedrifter og privatpersoner som selgere [L](https://docs.dintero.com/docs/checkout/use-cases/marketplaces-and-platforms) [L](https://docs.dintero.com/docs/checkout/split-payment/add-payout-destinations).
4. Dintero støtter merchants i NO, SE og DK. Finland står ikke [L](https://dintero.com/faq). Prisen er bare på tilbud [L](https://dintero.com/pricing-split-payout).
5. Vipps-pris NO nett: 2,99 % + 1 kr under 10 MNOK [L](https://vippsmobilepay.com/nb-NO/priser-betaling-pa-nett). DK er langt billigere: 0,59 % + 1 DKK, 0,89 % fra 2027 [L](https://vippsmobilepay.com/da-DK/pricing).
6. Forhåndssalg er det største felles problemet. Kortreservasjoner holder ca. 7 dager (Visa, BankAxept), Mastercard 30 dager. Capture skal ikke skje før varen er klar [L](https://developer.vippsmobilepay.com/docs/knowledge-base/reserve-and-capture) [L](https://www.dintero.com/knowledge-base/authorizations).
7. Vipps tar ikke svenske merchants. Swish krever svensk bank per bonde, eller en PSP som Adyen/Mollie [L](https://developer.vippsmobilepay.com/docs/knowledge-base/applying-for-services) [L](https://seb.se/foretag/digitala-tjanster/swish-foretag/swish-handel).
8. Mollies split-modell gjør markedsplassen til payment owner med chargeback-ansvar. Det passer dårlig med bonden som selger [L](https://docs.mollie.com/docs/connect-route-and-split-payments).
9. Adyen dekker alt (fire land, Vipps/MobilePay/Swish, ENK/privat), men har minimumsfaktura [L](https://docs.adyen.com/platforms/verification-requirements) [L](https://www.adyen.com/pricing). FINN bruker Adyen [L](https://hjelpesenter.finn.no/hc/no/articles/22646989180050-Samarbeidspartnere-for-betalingsl%C3%B8sninger).
10. Nexi, Klarna, Svea, Walley og Qliro har ingen offentlig split-løsning for markedsplass funnet.

## Anbefaling for Blomsterkollektivet
**Rekkefølge:**
1. **Be Dintero om tilbud på Split Payout, plattform-modell.** Grunn: best match på krav 1, 2 og 4, norsk lisens, Vipps + kort + Klarna + faktura, NO/SE/DK. Still spørsmålene i neste avsnitt.
2. **Hent StripeConnectNordens resultat og sammenlign** total kostnad per ordre på 300–900 kr og om Vipps støttes der.
3. **Ha Vipps direkte (flermerchant + partner) som plan B for Norge.** Det krever ingen PSP-lisens og er billigst, men plattformen må fakturere bøndene. Det kan også være en enkel start før split er på plass.
4. **Utsett Adyen** til volumet rettferdiggjør minimumsfaktura, eller hvis Finland + Sverige med Swish blir viktig.
5. **Forhåndssalg:** Design betalingsflyten rundt «betal når droppet sendes» (betalingslenke/forespørsel) eller avklar forskudd juridisk. Ikke basér deg på å reservere kort i uker.
6. **Marked:** Bøndenes egne Vippsnummer (1,75 %) er enklest i Norge. Dintero-terminal er ikke klar for småskala ennå.

## Usikkert / må spørres leverandøren om
**Dintero**
- Pris for Split Payout for plattform med 20–200 små selgere: månedsavgift, avgift per selger, per utbetaling, prosent per metode.
- Blir vi «platform» eller «marketplace»? Hvilken KYC får en ENK uten mva og en privatperson?
- Fungerer Vipps, Swish, MobilePay og Klarna med Split Payout og `merchant.payout_destination_id`?
- Støtte for finske merchants/selgere? Når?
- Hva er «Dintero Billing»? Kan vi fakturere bønder for abonnement gjennom Dintero?
- Kan plattformens dropp-avgift trekkes med fund transfer fra selgers saldo?
- Kan vi beholde pengene lenger (f.eks. til levering), og hvordan håndteres forskudd?
- Pris og tilgjengelighet for in-person for små bønder.

**Vipps MobilePay**
- Krav for å bli partner, og om en liten markedsplass godtas.
- Partnerpris (prispakker via Management API) for små bønder.
- Kan Blomsterkollektivet sende betalingsforespørsel på bondens vegne ved droppstart (long-living payments)?
- Kan bonden ha ett salgssted både for nett og marked, eller kreves to?

**Andre**
- Mollie: virker Vipps for tilkoblede selgere i plattform-modellen (application fees)? Kan ENK onboardes?
- Adyen: størrelse på minimumsfaktura for en liten plattform.
- Swish: bekreft regler for teknisk leverandør direkte hos Swish (sidene krevde JavaScript).

## Kildeliste
**Dintero**
- https://docs.dintero.com/docs/checkout/split-payment/split-overview
- https://docs.dintero.com/docs/checkout/split-payment/add-payout-destinations
- https://docs.dintero.com/docs/checkout/split-payment/activate-payout
- https://docs.dintero.com/docs/checkout/split-payment/creating-split-session
- https://docs.dintero.com/docs/checkout/use-cases/marketplaces-and-platforms
- https://docs.dintero.com/docs/checkout/use-cases/platform-split-payments
- https://docs.dintero.com/docs/checkout/use-cases/marketplace-split-payments
- https://docs.dintero.com/docs/checkout/split-payment/split-reports
- https://docs.dintero.com/docs/checkout/split-payment/fund-transfer
- https://docs.dintero.com/api-reference/payout-destinations/aid_mgmnt_payout_destinations_post
- https://docs.dintero.com/api-reference/payout-destinations/oid_mgmnt_payout_destinations_payouts_post
- https://docs.dintero.com/docs/integrations/support/when-to-expect-payouts
- https://docs.dintero.com/docs/checkout/transaction-management
- https://docs.dintero.com/docs/checkout/vipps
- https://docs.dintero.com/docs/checkout/payment-hosted
- https://docs.dintero.com/docs/checkout/in-person/overview
- https://docs.dintero.com/docs/checkout/kravia/overview
- https://docs.dintero.com/docs/checkout/use-cases/subscriptions
- https://docs.dintero.com/docs/checkout/klarna-emd
- https://docs.dintero.com/billing-api.html
- https://docs.dintero.com/llms.txt
- https://dintero.com/ , https://dintero.com/faq , https://www.dintero.com/payment-methods
- https://www.dintero.com/pricing , https://dintero.com/pricing-split-payout
- https://dintero.webflow.io/no/priser-split-payment , https://dintero.webflow.io/no/priser (eldre speil)
- https://www.dintero.com/products/split-payout , https://www.dintero.com/products/ipp
- https://www.dintero.com/knowledge-base/authorizations

**Vipps MobilePay**
- https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units
- https://developer.vippsmobilepay.com/docs/knowledge-base/reserve-and-capture
- https://developer.vippsmobilepay.com/docs/knowledge-base/payment-rules
- https://developer.vippsmobilepay.com/docs/knowledge-base/applying-for-services
- https://developer.vippsmobilepay.com/docs/knowledge-base/settlements
- https://developer.vippsmobilepay.com/docs/knowledge-base/brand-change
- https://developer.vippsmobilepay.com/docs/partner/partner-keys
- https://developer.vippsmobilepay.com/docs/partner/merchant-signup
- https://developer.vippsmobilepay.com/docs/partner/partner-faq
- https://developer.vippsmobilepay.com/docs/APIs/management-api/README
- https://developer.vippsmobilepay.com/docs/APIs/epayment-api/README
- https://developer.vippsmobilepay.com/docs/APIs/epayment-api/api-guide/features/long-living-payments
- https://developer.vippsmobilepay.com/docs/APIs/recurring-api/README
- https://help.vippsmobilepay.com/nb-NO/articles/what-do-i-need-before-applying
- https://vippsmobilepay.com/nb-NO/pricing , https://vippsmobilepay.com/nb-NO/priser-betaling-pa-nett
- https://vippsmobilepay.com/da-DK/pricing , https://vippsmobilepay.com/fi-FI/pricing
- https://vippsmobilepay.com/en-NO/business/partner
- https://www.vipps.se/news/vipps-mobilepay-utnaemner-sverigechef , https://vipps.se/news/vipps-blir-vipps-i-hela-norden
- https://metromode.se/ekonomi/swish-bekraftar-arbetet-med-vipps-har-borjat/ (sekundær)

**Swish**
- https://www.swedbank.se/foretag/betala-och-ta-betalt/swish/swish-handel.html
- https://seb.se/foretag/digitala-tjanster/swish-foretag/swish-handel
- https://platform-docs.dev.gingerpayments.com/processing/swish (tredjepart)
- https://www.swish.nu/faq/company?category=connect&lang=sv (ikke lesbar, kun søk)

**Andre leverandører**
- Adyen: https://docs.adyen.com/platforms , https://docs.adyen.com/marketplaces , https://docs.adyen.com/platforms/verification-requirements , https://docs.adyen.com/payment-methods/vipps , https://docs.adyen.com/payment-methods/mobilepay , https://docs.adyen.com/payment-methods/swish , https://docs.adyen.com/business-accounts , https://www.adyen.com/pricing
- Mollie: https://docs.mollie.com/docs/connect-overview , https://docs.mollie.com/docs/connect-route-and-split-payments , https://docs.mollie.com/docs/delayed-routing , https://docs.mollie.com/docs/upfront-routing , https://docs.mollie.com/docs/connect-onboard-merchants , https://docs.mollie.com/docs/connect-monetize-payments , https://docs.mollie.com/docs/vipps , https://docs.mollie.com/docs/mobilepay , https://docs.mollie.com/docs/swish , https://www.mollie.com/pricing
- Nexi: https://developer.nexigroup.com/nexi-checkout/en-EU/docs/payment-methods/ , https://developer.nexigroup.com/nexi-checkout/en-EU/docs/vipps/ , https://developer.nexigroup.com/nexi-checkout/en-EU/docs/payouts/
- Klarna: https://docs.klarna.com/llms.txt
- Walley: https://www.walleypay.com/business/platforms-partners/ , https://www.walleypay.com/business/payment-methods/swish-vipps-mobilepay/
- Qliro: https://qliro.com/for-merchants
- PayPal: https://developer.paypal.com/platforms/overview , https://developer.paypal.com/platforms/seller-onboarding
- Mangopay: https://docs.mangopay.com/guides/payment-methods , https://docs.mangopay.com/guides/currencies , https://docs.mangopay.com/guides/users/types , https://www.mangopay.com/pricing
- Lemonway: https://www.lemonway.com/en/pricing-marketplace
- Shopify: https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries

**Markedsplasser og regler**
- https://hjelpesenter.finn.no/hc/no/articles/22646989180050-Samarbeidspartnere-for-betalingsl%C3%B8sninger
- https://hjelpesenter.finn.no/hc/no/articles/22619024392210-Vilk%C3%A5r-for-Fiks-ferdig
- https://www.tradera.com/support/se/terms/terms-and-conditions-payments/betalningsvillkor-fran-2026-10-27/
- https://www.smabrukarlaget.no/media/uurhrkcz/handbok-for-reko-ringen.pdf
- https://dagens.farm/privacy-policy (videresender til foovi.no)
- https://www.forbrukertilsynet.no/lov-og-rett/veiledninger-og-retningslinjer/standard-salgsbetingelser-for-forbrukerkjop-av-varer-over-internett (kort kan reserveres ved bestilling og belastes samme dag som varen sendes)
