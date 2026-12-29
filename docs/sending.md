# Sending: flere dropp i samme pakke, og betaling til flere bønder

**Valgt 2026-12-29:** til den første sendingen legges alt i ett dropp med flere bønder, der hver sort har én eier. Det er bygget, se [forste-dropp-betaling.md](forste-dropp-betaling.md), «Flere bønder i samme dropp». Sendingen under, med flere dropp i samme pakke og én betaling per bonde, er ikke bygget, og er veien når bønder skal selge hver for seg med pengene rett til hver.

Skrevet 2026-12-28 etter spørsmål fra Marte. Stripe er lest på Stripes egne sider og prøvd i sandboxen samme dag. Ingenting er bygget. Det som gjelder merverdiavgift og hvem som er selger etter norsk lov, er min lesning og må til regnskapsfører.

Henger sammen med [betaling-i-kassen.md](betaling-i-kassen.md) (slik kassen er bygget), [betalingslosning.md](betalingslosning.md) (oppsettet i Stripe) og [forste-dropp-betaling.md](forste-dropp-betaling.md) (tillegg uten frakt, medbonde).

## Det Marte har sagt

- Hun og Fjola har Scoop-droppet sammen. De skal også selge egenproduserte planter hver for seg.
- Kunden skal kunne handle fra alle droppene, for de sendes samme dato. Kanskje flere dropp koblet til én sending.
- Alt pakkes på ett sted, hos Fjola.
- Kanskje hovedbonden på det felles droppet tar frakten på alt. Det avhenger av hva Stripe kan.
- Mengderabatten telles per dropp, ikke på tvers.
- Handlekurven viser handelen fra hvert dropp, med frakten nederst. Handler kunden i flere sendinger, står frakten som flere linjer («frakt til X», «frakt til Y»).
- Samme dag, etter å ha lest dette: ja til ett kort og én betaling per bonde. Frakten går alltid til hovedbonden når flere er med, «hvis ikke blir det helt kaos». Er det vanskelig å få alt gjennom i én omgang, deles det opp i flere betalinger, og det er ikke noe problem.
- **Apple Pay og Google Pay må løses.** Det må vi ha når vi ikke har Vipps.
- **«Hent selv» må være et valg,** hvis det er mulig for droppet. Har begge bøndene henting, velger kunden hvilken adresse hun henter på.
- Spørsmål: må bonden selv bestemme betalingsmåtene, eller arver alle automatisk det Marte setter opp?
- Senere samme dag, om henting: kunden får varsel om at det må hentes mandag til fredag etter hentemeldingen. «Tar ikke risiko for de som velger å vente for lenge.» Det må inn i vilkårene, og vi tar ikke ansvar: det er vanskelig å vanne etter at pluggene er pakket. Alt pakkes sammen, og Marte tar med seg det som skal hentes hos henne.
- Ja til å bygge Apple Pay og Google Pay. Og: hvordan kan frakt og valg av leveringssted bygges inn gjennom Medusa?

## Kort

- **Stripe kan dele én betaling på flere bønder.** Da er det vi som tar betalingen, og vi som står for gebyrer, refusjoner og tvister. Det bryter med det kassen er bygget på.
- **Det finnes en bedre vei: ett kort, ett trykk, én betaling per bonde.** Kunden skriver kortet én gang og godkjenner én gang. Hver bonde får sin egen betaling, som i dag. Prøvd i sandboxen, og det virker.
- **Bestemt av Marte:** én betaling per bonde, og frakten går alltid til hovedbonden. Flere betalinger etter hverandre er greit.
- **Apple Pay og Google Pay er bygget inn i kassen 2026-12-28,** se [betaling-i-kassen.md](betaling-i-kassen.md). Prøvd lokalt mot Stripes sandbox med kort, og lagt ut 2026-12-29. Apple Pay vises på Martes iPhone, men ingen betaling med den er gjennomført ennå.
- **Med flere bønder i kurven betaler kunden én gang per bonde, etter hverandre.** Med Apple Pay er det ett dobbelttrykk per bonde. Det trenger ikke noe svar fra Stripe.
- **Ett trykk for alle bøndene** er en forbedring for senere. Den må Stripe svare på først.
- **Bøndene arver betalingsmåtene fra Marte.** Hun slår dem på ett sted hos Stripe, og bonden gjør ingenting.
- **«Hent selv» er bygget 2026-12-29** på droppet slik det er, uten sendingen. Slik det virker, står i [kasse.md](kasse.md), «Hent selv». Lagt ut samme dag.

## Modellen

I dag står alt på droppet: hvem som selger, når det sendes, og hva frakten koster (`apps/backend/src/modules/dropp/models/dropp.ts`). Forslaget deler det i to.

| | Dropp | Sending |
|---|---|---|
| Sier | Hvem som selger, og hva | Når det sendes, hvor det pakkes, og hva frakten koster |
| Eier | Hovedbonden | Den som pakker |
| Har | Sorter, priser, mengderabatt, frister, medbønder | Sendetid, fraktpris, pakkested |
| Betaling | Én per dropp, til hovedbonden | Frakten, til den som pakker |

- Et dropp hører til én sending. En sending kan ha flere dropp.
- Et dropp alene er en sending med ett dropp. Da er alt som i dag.
- Frakten betales én gang per adresse i sendingen. Det er regelen «tillegg» har i dag, løftet fra droppet til sendingen (`apps/backend/src/lib/tillegg.ts`).

## Det Stripe kan

Stripe har tre måter å ta en betaling på i en markedsplass ([charges](https://docs.stripe.com/connect/charges)).

| | Rett på bondens konto (i dag) | Hos oss, sendt videre til én bonde | Hos oss, delt på flere bønder |
|---|---|---|---|
| Stripe kaller det | Direct charges | Destination charges | Separate charges and transfers |
| Flere bønder i én betaling | Nei | Nei | **Ja** |
| Navn på kundens kontoutskrift | Bondens | Vårt, eller bondens med `on_behalf_of` | Vårt. `on_behalf_of` kan bare peke på én bonde |
| Stripes gebyr trekkes fra | Bonden | Oss | Oss |
| Refusjon og tvist trekkes fra | Bonden | Oss | Oss. Vi henter det tilbake fra bonden ved å reversere overføringen, og det feiler hvis hun ikke har saldo |
| Tapsansvar for bondens konto | Stripe | Stripe fraråder at det er Stripe | Stripe fraråder at det er Stripe |
| Koster oss | Ingenting | 15 kr per bonde per måned hun får utbetalt, 0,25 % og 5 kr per utbetaling | Det samme |

Kildene: [integration-recommendations](https://docs.stripe.com/connect/integration-recommendations), [separate charges and transfers](https://docs.stripe.com/connect/separate-charges-and-transfers), [disputes](https://docs.stripe.com/connect/disputes), [Connect pricing](https://stripe.com/en-no/connect/pricing).

### Én betaling delt på flere: hva det ville bety

- **Vi blir den kunden betaler til.** Stripe krever at den som står på kontoutskriften, er den samme som kunden tror hun handler av, i kassen, på kvitteringen og i vilkårene ([merchant of record](https://docs.stripe.com/connect/merchant-of-record)). Med én betaling til «Blomsterkollektivet» er det oss.
- **Vi legger ut.** Gebyret, refusjoner og tvister trekkes fra vår saldo først. Marte satte regelen 2026-12-22: vi legger aldri ut.
- **Kontoene må lages på nytt.** Bøndenes kontoer er laget med Stripe som tapsansvarlig, og det kan ikke endres på en konto etterpå ([connected-account-configuration](https://docs.stripe.com/connect/accounts-v2/connected-account-configuration)). De mangler også oppsettet for å motta overføringer. Prøvd: overføringen ble avvist.
- **Mva på Stripes gebyr faller på Løge Consulting,** som ikke er registrert og ikke får fradrag.
- **Merverdiavgift på plantesalget.** Tar vi betalingen i eget navn, kan vi bli regnet som selger, og da skylder vi 25 % av hele salget ([betalingslosning.md](betalingslosning.md), «Mva og hvem som er selger»). Det er min lesning. Spør regnskapsfører.

Det går an, men da er Blomsterkollektivet en butikk som selger andres planter, ikke en markedsplass der bonden selger. Det er et større valg enn en handlekurv.

### Ett kort, én betaling per bonde: veien jeg foreslår

Stripe har en egen oppskrift for dette ([share payment methods across multiple accounts](https://docs.stripe.com/connect/direct-charges-multiple-accounts)).

```mermaid
sequenceDiagram
  participant K as Kunden
  participant B as Butikken og backend
  participant P as Stripe (vår konto)
  participant F as Stripe (Fjolas konto)
  participant M as Stripe (Martes konto)
  K->>B: Trykker «Bestill og betal» én gang
  B->>P: Lagrer kortet for dette kjøpet
  K->>P: Godkjenner hos banken, én gang
  B->>F: Kopierer kortet og reserverer Fjolas del og frakten
  B->>M: Kopierer kortet og reserverer Martes del
  B->>B: Lager én ordre per dropp, under låsene
  B->>F: Trekker
  B->>M: Trekker
  B-->>K: Én kvittering, med hver selger for seg
```

- **Kunden skriver kortet én gang og godkjenner én gang.** På kontoutskriften får hun én linje per bonde. Det må stå i kassen før hun trykker.
- **Alt eller ingenting.** Kassen reserverer først hos alle, slik den gjør i dag (`capture_method: manual`). Feiler én reservasjon, kanselleres de andre, og ingenting er trukket.
- **Alt som er bygget, står.** Bonden er selger, Stripe tar gebyret fra henne, andelen vår følger betalingen, refusjon og tvist trekkes fra hennes saldo, og det koster oss ingenting.
- **Bare kort.** Kopieringen virker for kort, ikke for Vipps eller Klarna. Apple Pay og Google Pay er ikke undersøkt.

## Prøvd i sandboxen

2026-12-28, med testnøkkelen og to testbønder som er satt opp som i kassen (Stripe tar gebyret og har tapsansvaret). Alt er refundert, kansellert og slettet etterpå.

| Prøve | Resultat |
|---|---|
| Kortet lagres hos oss, kopieres til to bønder, og reserveres hos begge (379 kr og 225 kr, med andel til oss) | Begge reservert, og begge trukket etterpå |
| Hva som står på kontoutskriften | Teksten fra hver bondes egen konto: «BLOM I VASE» på den ene. Den andre testkontoen har «BLOMSTERKOLLEKTIVET.NO» som sin tekst |
| Gebyr og andel | Stripe trakk gebyret sitt fra hver bonde. Andelen vår sto som egen post på hver betaling, 12 kr og 9 kr |
| Testkort som krever godkjenning hos banken når det lagres. Godkjent én gang | Begge bøndene fikk reservert uten ny godkjenning |
| Det samme kortet, uten å si at kortet er lagret for dette | Banken ber om godkjenning på nytt, for hver bonde |
| Testkort som alltid krever godkjenning | Reservasjonen avvist med `authentication_required`. Kunden må da godkjenne den betalingen selv |
| Én betaling hos oss, overført til de to bøndene | Betalingen gikk. Begge overføringene ble avvist, fordi kontoene ikke er satt opp for å motta overføringer |

Det sandboxen ikke viser: hva norske banker gjør med ekte kort.

## Det som er usikkert

1. **Godkjenning hos banken.** Én godkjenning holder fordi betalingene merkes som trukket fra lagret kort (`off_session`). Stripe skriver at unntaket ikke er garantert, og at banken kan kreve godkjenning likevel ([strong customer authentication](https://docs.stripe.com/strong-customer-authentication)). Kassen må derfor kunne be om én godkjenning til, for den bonden det gjelder. I verste fall godkjenner kunden én gang per bonde.
2. **Er merkingen riktig brukt?** Den er laget for trekk når kunden ikke er til stede. Her står hun i kassen. Stripes oppskrift viser akkurat denne merkingen, men sier ikke noe om kunden. Det må Stripe svare på.
3. **Kunden må si ja til at kortet lagres og trekkes for hver bonde.** Stripe kaller det en avtale med kunden. Teksten må stå ved betalingsknappen.
4. **Svindel.** En betaling som ikke er godkjent hos banken, har ikke bankens ansvar ved svindel. En slik tvist faller på bonden.
5. **Vi lagrer en kunde og et kort hos Stripe på vår konto.** Det må stå i personvernteksten. Forslag: slett det når kjøpet er ferdig, hvis kunden ikke har konto.

## Apple Pay og Google Pay

Marte 2026-12-28: dette må løses, for vi har ikke Vipps.

**Slik det er i dag:** kassen bruker Stripes Payment Element, som har Apple Pay og Google Pay innebygd. De er slått av med vilje (`wallets` i `apps/storefront/src/modules/bk/kasse/kortbetaling.tsx`). Begge er kort hos Stripe, så reservasjon, trekk, andel, refusjon og utbetaling er som for et kort som tastes inn ([Apple Pay](https://docs.stripe.com/apple-pay), [Google Pay](https://docs.stripe.com/google-pay): begge støtter Connect og reservasjon).

**Det som må til:**

| | Hva | Sett 2026-12-28 |
|---|---|---|
| Domenet | `blomsterkollektivet.no` må registreres på **hver bondes konto** hos Stripe, fordi betalingen lages der ([register domains](https://docs.stripe.com/payments/payment-methods/pmd-registration)). Stripe ordner godkjenningen hos Apple | Ingen domener er registrert, verken hos oss eller hos testbøndene. Registrert på én testbonde i sandboxen: Apple Pay og Google Pay ble «active» med en gang |
| Google Pay | Er slått av i Martes oppsett for bøndenes kontoer, og kontoene arver det. Apple Pay er på. Slås på ett sted i Stripes kontrollpanel, se «Hvem setter opp hva» | Slått på for én testbonde i sandboxen, og ble tilgjengelig |
| Kassen | Sperren tas bort, så knappene vises når telefonen og nettleseren har dem | Gjort 2026-12-28 |
| Kvitteringen | Sa «Visa som slutter på 0007». Stripe oppgir både kortets og telefonens fire sifre, og jeg har ikke sett hvilke som kommer med Apple Pay. Den sier derfor bare «Apple Pay» | Gjort 2026-12-28 |
| `www` | Sender videre til `blomsterkollektivet.no`, så bare det ene domenet trenger registrering | Sett i svaret fra tjeneren |

**Det jeg ikke kan prøve selv:**

- **Apple Pay vises bare i Safari på en Apple-enhet med et ekte kort i Wallet,** på et registrert domene med https. Google Pay trenger en Google-konto med et ekte kort. I testmodus trekkes ikke kortet.
- **Butikken på nett har ingen bonde og ingen dropp ennå** (talt 2026-12-28: 0 bønder, 0 dropp, 0 ordre). Marte må prøve på sin egen telefon, og da må det finnes et testdropp hun kan nå over https.
- **Registreringen er bare prøvd i sandboxen.** Om Apple krever noe mer med ekte nøkler, vet jeg ikke før de er på plass.

**Flere bønder i kurven:** Apple krever ett trykk fra kunden hver gang betalingsarket åpnes. Da blir det én betaling per bonde, etter hverandre: «Betal 379 kr til Fjolas gård», så «Betal 225 kr til Blomster i Byen». Det er det Marte sa er greit. Om en betaling med Apple Pay kan lagres og kopieres til flere bønder, er ikke prøvd, og står som spørsmål til Stripe.

### Hvem setter opp hva

Marte spurte 2026-12-28 om bonden må bestemme selv. Svaret er nei: alle arver.

| | Hvem | Hvor ofte |
|---|---|---|
| Hvilke betalingsmåter bøndene tar imot (kort, Apple Pay, Google Pay) | Marte, i Stripes kontrollpanel: Settings, Connect, Payment methods, Connected accounts | Én gang i sandboxen, og én gang med ekte nøkler |
| Domenet på bondens konto | Koden vår, når kontoen lages | Av seg selv, for hver bonde |
| Foretak, kontonummer og legitimasjon | Bonden, i Stripes skjema | Én gang, når hun kobler til |

- **Bonden kan ikke endre betalingsmåtene.** Det kan bare kontoer med Stripes fulle kontrollpanel, og bøndene våre har det enkle («Express», satt i `apps/backend/src/workflows/betaling/konto.ts`). Stripe skriver at kontoene arver oppsettet fra plattformen ([manage payment methods](https://docs.stripe.com/connect/manage-payment-methods)).
- **Oppsettet for bøndenes kontoer kan bare endres i kontrollpanelet,** ikke fra koden. Fra koden kan vi bare overstyre for én bonde om gangen, og det var det jeg gjorde for testbonden.
- **Sett i sandboxen:** testbonden har et oppsett som peker på Martes, med Apple Pay på og Google Pay av.
- **Gjort i sandboxen 2026-12-28:** Google Pay er satt til «On by default» i kontrollpanelet, i Martes innloggede økt. En testbonde jeg ikke hadde rørt, fikk Google Pay tilgjengelig etterpå. Det viser at kontoene arver.

## Hent selv

Marte 2026-12-28: kunden skal kunne velge «hent selv» hvis droppet har det. Har begge bøndene henting, velger hun adressen.

**Slik det er i dag:** et dropp har bare sending, med én fraktpris. Kassen krever adresse, og en kunde har én bestilling til én adresse per dropp. Bonden har en adresse på profilen, og et kryss for henting som bare gjelder oppdrag (`henting` i `apps/backend/src/modules/bonde/models/bonde.ts`).

**Forslag:**

- **Et dropp kan ha hentesteder.** Hovedbonden og hver medbonde kan slå på henting for droppet, med adresse og når det kan hentes. Adressen er bondens egen hvis hun ikke skriver en annen.
- **Kunden velger i kassen:** «Få det sendt, 79 kr» eller «Hent selv, 0 kr», og da hvilket sted. Uten hentesteder vises ikke valget.
- **Ett valg per bestilling.** Alt kunden har bestilt i sendingen, havner på samme sted. Et tillegg følger valget hun alt har gjort.
- **Ingen frakt, og ingen fraktbetaling.** Kassen trenger navn, e-post og telefon, ikke adresse.
- **«Klar til henting» i stedet for «Sendt».** Kunden får e-post med stedet, tiden og bestillingsnummeret. Bonden på stedet merker «Hentet».
- **Listen per hentested.** Hun som har hentestedet, ser alle bestillingene som skal hentes hos henne, også dem som er kjøpt av en annen bonde.

**Bestemt av Marte 2026-12-28:**

- **Hentes så fort som mulig, og senest fem dager etter hentemeldingen.** Hver dag pluggene står pakket, er en risiko. Henter kunden senere, er det på egen risiko. Kunden får varsel om det. Det er ikke faste klokkeslett per sted.
- **Den som venter for lenge, bærer risikoen selv.** Vi og bonden tar ikke ansvar for planter som ikke hentes i tide, for de kan ikke vannes etter at de er pakket. Det må stå i kjøpsvilkårene og i kassen før valget tas i bruk. En jurist bør lese den setningen, for forbrukerkjøpsloven setter grenser for hva som kan avtales bort.
- **Alt pakkes sammen hos Fjola,** og Marte tar med seg det som skal hentes hos henne.

**Det som følger med:**

- **Systemet viser hva som skal til hvert hentested,** så Marte vet hva hun skal ha med seg.
- **Bonden på hentestedet ser navn og telefon på kunder som har handlet av en annen.** Det må stå i personvernteksten.
- **Utbetalingen** følger i dag «Sendt». For henting må den følge «Klar til henting» eller «Hentet».
- **Bytte mellom sending og henting etter bestilling** betyr refusjon eller ny betaling av frakt. Forslag: ikke i første versjon.

Medusa har henting som egen type levering, knyttet til et lagersted (sett i koden til Medusas admin, ikke prøvd). Hver bonde har alt et lagersted hos oss. Om det passer når varene ligger på hovedbondens lager og hentes hos en annen, er ikke undersøkt.

## Frakten

Bestemt av Marte 2026-12-28: **frakten hører til sendingen, og går alltid til hovedbonden,** hun som pakker.

- Handler kunden av Fjola, legges frakten på Fjolas betaling.
- Handler kunden bare av Marte, blir frakten en egen liten betaling til Fjola. Kunden ser «Frakt: 79 kr, til Fjola» nederst i kurven, som Marte beskrev.
- Fjola betaler fraktselskapet og har pengene til det. Ingen gjør opp frakt seg imellom.
- Avbestilling: frakten betales tilbake når den siste bestillingen i sendingen er avbestilt. Det er Fjolas betaling, uansett hvem kunden handlet av.
- Andelen vår regnes ikke av frakt, som i dag.

Det koster: Stripe tar 2,4 % og 2 kr per betaling. En egen fraktbetaling på 79 kr koster Fjola rundt 3,90 kr før mva. Hver ekstra bonde i kurven er 2 kr til i fast gebyr, betalt av den bonden.

Etter norsk rett selger da Fjola frakten til kunden, også når plantene er Martes. Kvitteringen må vise det. Om det er greit for merverdiavgiften, er et spørsmål til regnskapsfører.

## Handlekurven

Slik Marte beskrev den:

- Én del per dropp, med bondens navn som selger, sortene og mengderabatten for det droppet.
- Nederst én fraktlinje per sending. To sendinger gir to linjer.
- Summen, og under den hva som trekkes til hvem: «Du får to trekk: 379 kr til Fjolas gård og 225 kr til Blomster i Byen.»
- Én knapp.

Det som følger med, og må tegnes før det bygges:

- **Kvitteringen.** Én e-post med hver selger for seg, eller én per selger. Loven krever at selgeren står med foretak og organisasjonsnummer.
- **Pakkelisten.** Den som pakker, ser bestillingene i alle droppene i sendingen, samlet per adresse. Det er kundeopplysninger på tvers av selgere, og må stå i personvernteksten.
- **«Pakket» og «Sendt».** De gjelder hele pakken. Kunden får én e-post med sporingsnummeret.
- **Fristene.** Droppene i en sending må stenge før pakkingen starter.
- **Tillegg.** Kunden kan legge til fra hvilket som helst dropp i sendingen uten ny frakt.

## Størrelsen

Dette er en stor endring. Den rører modellen, kurven, kassen, kvitteringen, bondens bestillinger og refusjon.

| Del | Hva |
|---|---|
| 0 | Apple Pay og Google Pay i kassen vi har, for ett dropp. **Bygget 2026-12-28.** Må ses på en telefon |
| H | «Hent selv» på droppet vi har, med hentesteder hos hovedbonden og medbøndene. Henger heller ikke sammen med sendingen. **Bygget og lagt ut 2026-12-29** |
| 1 | Sendingen som modell. Dropp flyttes inn i hver sin sending. Ingenting endres for kunden |
| 2 | Frakt og tillegg følger sendingen. To dropp i samme sending gir én frakt, men fortsatt to turer gjennom kassen |
| 3 | Felles kurv og én tur gjennom kassen, med én betaling per bonde etter hverandre. Kort, Apple Pay og Google Pay |
| 4 | Felles pakkeliste, «Pakket» og «Sendt» for hele pakken |

Ingen av delene trenger svaret fra Stripe. Det trengs bare for å gjøre alle betalingene med ett trykk.

Til den første sendingen i april finnes en vei uten bygging: egne sorter legges i Scoop-droppet, og medbonden står med alle pluggene av sine sorter. Da er Fjola selger av alt, og Marte og Fjola gjør opp etter rapporten.

## Spørsmål

**Til Stripe:**

1. Vi har en kurv med varer fra flere tilkoblede kontoer. Vi lagrer kortet på plattformen med en SetupIntent mens kunden står i kassen, kopierer det til hver konto, og lager én betaling per konto med `off_session: true` rett etterpå. Er det riktig bruk, og er det slik dere anbefaler å unngå én godkjenning per konto?
2. Kan Apple Pay og Google Pay lagres og kopieres på samme måte?

**Til regnskapsfører:**

1. Fjola selger frakten, også når plantene i pakken er Martes. Er det greit, og hva betyr det for merverdiavgiften?
2. Hvis vi en gang tar én betaling i vårt navn og deler den på bøndene: blir vi da selger av plantene?

**Til Marte:**

1. Besvart 2026-12-28: ja til én betaling per bonde.
2. Besvart 2026-12-28: frakten går alltid til hovedbonden.
3. Besvart 2026-12-28: ja, Apple Pay og Google Pay er bygget.
4. Hvordan vil du prøve Apple Pay på telefonen: et testdropp på blomsterkollektivet.no, eller venter vi til Fjolas dropp er satt opp der?
5. Besvart 2026-12-28: henting mandag til fredag etter hentemeldingen. Endret av Marte: så fort som mulig, og senest fem dager etter hentemeldingen.
6. Besvart 2026-12-28: Marte tar med seg det som skal hentes hos henne.
7. Besvart 2026-12-28: kundens risiko, og det må stå i vilkårene.
8. Besvart 2026-12-28: ja, «Hent selv» er bygget etter alternativ B i [frakt-i-medusa.md](frakt-i-medusa.md).
