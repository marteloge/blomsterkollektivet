# Norden

Marte 2026-12-20: det kule er å kunne gå ut i flere land. I Sverige er det allerede mye mer blomsteraktivitet. Der kjører de dropp, men via nettsider som ikke passer like godt. Så vi kan tenke nordisk ganske fort.

Dette notatet er ikke en plan for å lansere i Sverige. Det sier hva vi bør gjøre nå, mens vi bygger, så det blir lett senere.

## Hva som finnes i Sverige

Funnet i et søk 2026-12-20. Ikke undersøkt grundig.

- **[Snittblomsfolk](https://snittblomsfolk.com/)** selger frø, pluggplanter og utstyr. De har en «Blomsterkarta» over svenskdyrkede snittblomster nær deg, med blomsterboder og selvplukk. De har også «Januarilådan», der frø bestilt gjennom høsten sendes samlet. Det ligner på et dropp. Butikken ser ut til å være Shopify.
- **[Fearless Flower Farmers](https://www.fearlessflowerfarmers.com/)** har kurs, pluggplanter, frø og utstyr for snittblomstdyrkere. Siden ser ut til å være Wix.
- **[Den goda floran](https://dengodafloran.se/)** selger knoller og pluggplanter. Siden ser ut til å være WordPress.

Det bekrefter det Marte sier: aktiviteten er der, men på generelle nettbutikker. Ingen av dem samler mange dyrkere i én butikk med felles kasse, følgere og plantebibliotek. Snittblomsfolk sitt kart er nærmest. De kan være både konkurrenter og samarbeidspartnere.

## Det som avgjør nå

**1. Betalingen må dekke Norden.** Vipps direkte finnes bare i Norge. I Sverige betaler folk med Swish, og i Danmark og Finland med MobilePay.
- **Stripe** har Vipps (forhåndsversjon), Swish og MobilePay ([Stripe: Swish](https://docs.stripe.com/payments/swish), [Stripe: Vipps](https://docs.stripe.com/payments/vipps)). Om Swish virker med Connect, er ikke sjekket.
- **Dintero** har Vipps, Swish og MobilePay, og er norsk og svensk.
- **Vipps direkte** er ikke lenger et godt valg som hovedløsning. Se [betaling.md](betaling.md).

**2. Ingen dropp på tvers av grensen.** Planter fra Sverige til Norge krever plantesunnhetssertifikat, og den som importerer, må være registrert hos Mattilsynet ([Tolletaten](https://www.toll.no/no/varer/planter-og-fro/import), [Mattilsynet](https://www.mattilsynet.no/import/import-og-innforsel-av-planter-med-mer/veileder-for-nye-importorer-av-planter-med-mer)). En svensk bonde selger derfor til kunder i Sverige, og en norsk til kunder i Norge. Plattformen, plantebiblioteket og admin er felles. Butikken og droppene er per land.

**3. Navnet og ordene:**
- **Navnet reiser.** «Blomsterkollektivet» er et ord på svensk og dansk også. Det er ikke sjekket med noen som har svensk som morsmål.
- **«Dropp» gjør det kanskje ikke.** På svensk betyr «dropp» så vidt jeg vet intravenøs væske på sykehus. Spør svenske dyrkere hva de kaller det, før ordet står i en svensk butikk.
- **Domenene:** Marte har kjøpt `blomsterkollektivet.se` og `blomsterkollektivet.dk` (2026-12-20), registrert på seg selv med fødselsnummer. Det er lov: .se krever ikke svensk statsborgerskap, bare et ID-nummer fra et offentlig register ([vilkår for .se](https://media.internetstiftelsen.se/uploads/2025/12/se-terms-and-conditions-2026-01-15-eng-clean.pdf), punkt 3.1.1 og 4.1.1). Gjenstår:
  - Flytt domenene til selskapet («Endre eier» hos registraren) før det ligger verdier på dem.
  - Slå på automatisk fornyelse. Et .se-domene som ikke fornyes, slettes etter 60 dager.

## Det vi bør bygge inn fra starten

Det koster lite nå, og mye å rette etterpå.

| Hva | Nå | Senere |
|---|---|---|
| Land på bonde, dropp, abonnement og forespørsel | Et felt `land`, alltid `NO` | Butikken viser bare dropp fra kundens land |
| Pengene | Medusa har regioner med valuta og mva. Bruk en region per land, og aldri «kr» skrevet rett i koden | SEK og DKK, og priser på abonnementet per land |
| Tekst i butikken, admin og e-postene | Nye sider henter tekst fra en tekstliste, ikke rett i koden (for eksempel `next-intl`) | Svensk tekst i en ny liste |
| Plantebiblioteket | Navn per språk: `norsk_navn` er nå `navn`, merket `.translatable()` sammen med omtalene (gjort 2026-12-21) | Svenske navn. Latinske navn og bilder er felles |
| Adressene | `/bonde/<bonde>` og `/dropp/...` uten språk | Et domene per land (`.se`), eller `/se/` foran |
| Frakt | Bring | PostNord i Sverige og Danmark |
| Vilkår og personvern | Norske | Svenske. Regelverket om omtaler og forbruk er EUs, og nesten likt |

Gjort 2026-12-21: butikken henter teksten fra tekstlister (`next-intl`, `apps/storefront/src/i18n`) på norsk, svensk, dansk og engelsk, og backend har sine e-poster og feilmeldinger i `apps/backend/src/lib/tekster`. Språket kommer fra informasjonskapselen `sprak`, ellers fra domenet, ikke fra adressen. Bonden og forespørselen har `land` og `sprak`. Droppet og abonnementet har ikke `land` ennå. Svensk, dansk og engelsk er oversatt av agenten og må leses av noen med språket som morsmål. Se [teknisk-plan.md](teknisk-plan.md), fase 1b.

## Spørsmål

- **Selskapet:** kan et norsk AS drive markedsplassen i Sverige, og hvordan fungerer mva på abonnementet og andelen til svenske bønder? Spørsmål til regnskapsfører.
- **Skal vi snakke med Snittblomsfolk?** De har allerede et kart over svenske dyrkere og samler leveranser.
- **Hvem kjenner svenske dyrkere** som kan prøve admin tidlig?
