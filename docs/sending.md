# Sending: flere dropp i samme pakke, og betaling til flere bønder

Skrevet 2026-12-28 etter spørsmål fra Marte. Stripe er lest på Stripes egne sider og prøvd i sandboxen samme dag. Ingenting er bygget. Det som gjelder merverdiavgift og hvem som er selger etter norsk lov, er min lesning og må til regnskapsfører.

Henger sammen med [betaling-i-kassen.md](betaling-i-kassen.md) (slik kassen er bygget), [betalingslosning.md](betalingslosning.md) (oppsettet i Stripe) og [forste-dropp-betaling.md](forste-dropp-betaling.md) (tillegg uten frakt, medbonde).

## Det Marte har sagt

- Hun og Fjola har Scoop-droppet sammen. De skal også selge egenproduserte planter hver for seg.
- Kunden skal kunne handle fra alle droppene, for de sendes samme dato. Kanskje flere dropp koblet til én sending.
- Alt pakkes på ett sted, hos Fjola.
- Kanskje hovedbonden på det felles droppet tar frakten på alt. Det avhenger av hva Stripe kan.
- Mengderabatten telles per dropp, ikke på tvers.
- Handlekurven viser handelen fra hvert dropp, med frakten nederst. Handler kunden i flere sendinger, står frakten som flere linjer («frakt til X», «frakt til Y»).

## Kort

- **Stripe kan dele én betaling på flere bønder.** Da er det vi som tar betalingen, og vi som står for gebyrer, refusjoner og tvister. Det bryter med det kassen er bygget på.
- **Det finnes en bedre vei: ett kort, ett trykk, én betaling per bonde.** Kunden skriver kortet én gang og godkjenner én gang. Hver bonde får sin egen betaling, som i dag. Prøvd i sandboxen, og det virker.
- **Forslag:** bygg sendingen og den felles kurven på den veien. Frakten hører til sendingen og går til den som pakker.
- **Én ting må Stripe svare på før vi bygger:** om det er greit å bruke lagret kort på denne måten mens kunden står i kassen.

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

## Frakten

Forslag: **frakten hører til sendingen, og går alltid til den som pakker.**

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
| 1 | Sendingen som modell. Dropp flyttes inn i hver sin sending. Ingenting endres for kunden |
| 2 | Frakt og tillegg følger sendingen. To dropp i samme sending gir én frakt, men fortsatt to turer gjennom kassen |
| 3 | Felles kurv og én tur gjennom kassen, med ett kort og én betaling per bonde |
| 4 | Felles pakkeliste, «Pakket» og «Sendt» for hele pakken |

Del 1 og 2 trenger ikke svaret fra Stripe. Del 3 gjør det.

Til den første sendingen i april finnes en vei uten bygging: egne sorter legges i Scoop-droppet, og medbonden står med alle pluggene av sine sorter. Da er Fjola selger av alt, og Marte og Fjola gjør opp etter rapporten.

## Spørsmål

**Til Stripe:**

1. Vi har en kurv med varer fra flere tilkoblede kontoer. Vi lagrer kortet på plattformen med en SetupIntent mens kunden står i kassen, kopierer det til hver konto, og lager én betaling per konto med `off_session: true` rett etterpå. Er det riktig bruk, og er det slik dere anbefaler å unngå én godkjenning per konto?
2. Kan Apple Pay og Google Pay lagres og kopieres på samme måte?

**Til regnskapsfører:**

1. Fjola selger frakten, også når plantene i pakken er Martes. Er det greit, og hva betyr det for merverdiavgiften?
2. Hvis vi en gang tar én betaling i vårt navn og deler den på bøndene: blir vi da selger av plantene?

**Til Marte:**

1. Skal vi gå for ett kort og én betaling per bonde?
2. Skal frakten alltid gå til den som pakker, også som egen betaling når kunden bare handler av en annen?
3. Skal jeg skrive spørsmålet til Stripe, så du kan sende det?
