# Blomsterbønder

Status: retning fra Marte 2026-12-11. Ikke tegnet, ikke bygget. Fjola har ikke sett den. Juss og avtaler er ikke avklart.

## Det Marte har sagt

- «Blomsterbønder» bør være et konsept. Marte og Fjola har hver sin bruker.
- Bare bønder Marte godkjenner kommer inn. For hver bonde settes det opp hva hun kan selge.
- **Plugger:** en bonde kan søke om å ha et slipp. Den som har slippet pakker og står ansvarlig.
- **Stilker:** en godkjent gruppe bønder kan annonsere stilker. Blomsterbutikker sender en forespørsel, bonden godkjenner, og da er den bindende. Bonden står ansvarlig og fakturerer butikken selv etterpå.
- **Plattformen tar betalt** for et slipp, enten et fast beløp per slipp eller en prosent av salget. Marte nevnte 500 kr eller 5 % og ba om en anbefaling.
- **Handlekurven** må være utradisjonell: frakt kommer per slipp, og vises per slipp når man legger noe i kurven.
- Betaling: kan en bonde koble sin egen bedrift på Vipps til brukeren sin, så pengene for hennes slipp går til henne?

## Modellen

Det er verken et rent kollektiv eller en åpen markedsplass, men en kuratert plattform der den ansvarlige bonden er selger.

| | Slik blir det |
|---|---|
| Hvem kan selge | Bønder Marte har godkjent, med rettigheter per bonde |
| Kunden handler av | Bonden som har slippet, eller bonden som annonserer stilkene |
| Hvem pakker og sender | Den som har slippet |
| Reklamasjon og angrerett | Den som har slippet |
| Pengene | Går rett til bonden. Plattformen holder ikke penger |
| Blomsterkollektivet er | Butikken, sidene og verktøyene. Ikke selger |

Første utkast av dette notatet anbefalte at kollektivet var selger og gjorde opp med bøndene etterpå. Martes modell er ryddigere på betaling, se Vipps under.

### Rettigheter

| Rettighet | Hva bonden kan |
|---|---|
| Slipp av plugger | Søke om et slipp. Når det er godkjent: legge inn sorter og batcher, pakke og sende |
| Stilker til butikk | Annonsere stilker som godkjente butikker kan bestille |
| Frø | Ikke bestemt, se åpne spørsmål |

Marte godkjenner bonden én gang, og hvert slipp for seg.

### Et slipp har én ansvarlig

Regelen fra første utkast står: **et slipp er én sending fra ett sted.** Nå også: **og fra én selger.**

- Kunden har ett brett per slipp. Brettet betales til den som har slippet.
- Bestiller kunden fra to slipp, er det to brett, to betalinger og to sendinger. Slik virker det allerede i mockupen.
- Et slipp to bønder lager sammen har likevel én ansvarlig. Den andre leverer brett til henne. Fordelingen mellom dem regnes ut som før, se [batch-og-fordeling.md](batch-og-fordeling.md), og gjøres opp mellom de to.

### Kunden må se hvem hun handler av

Krav 8 i [konsept.md](konsept.md) sa at produsenten skulle være skjult. Det gjelder ikke lenger på slippet. Når bonden er selger, må navnet stå på slippet, i kassen og på kvitteringen.

Hvem som har dyrket den enkelte pluggen i et felles slipp kan fortsatt ikke vises, fordi fordelingen er pro rata.

## Vipps per bonde

Ja, det går. Vipps kaller det modellen med flere brukersteder: hver selger er egen Vipps-kunde, og hver betaling går direkte til henne ([kilde](https://developer.vippsmobilepay.com/docs/knowledge-base/sales-units)).

Slik virker det for Kari:

1. Kari har et foretak med organisasjonsnummer og en avtale med Vipps om betaling på nett. Hun får et salgssted med eget nummer (MSN).
2. Salgsstedet kobles til brukeren hennes hos oss.
3. Når en kunde betaler et brett i Karis slipp, starter butikken betalingen på Karis salgssted. Pengene går til Karis konto.
4. Refusjon kan bare gjøres fra den som fikk betalingen, altså Kari.

Det Vipps sier som styrer oss:

| Regel hos Vipps | Følge for oss |
|---|---|
| Én betaling går til én selger. En felles handlekurv på tvers av selgere kan ikke betales i én operasjon | Passer: ett brett hører til ett slipp, og et slipp har én ansvarlig |
| Vipps deler ikke en betaling og trekker ikke provisjon for plattformen | Vil plattformen ha betalt, må den fakturere bonden etterpå |
| Tar en tjeneste imot penger fra kjøper og betaler selger, trengs godkjenning fra myndighetene | Derfor skal pengene ikke innom plattformen |
| Alle som mottar betaling må selv være kunde hos Vipps | Bonden må ha eget foretak og egen Vipps-avtale før hun kan ha slipp |
| Kontoen må tilhøre samme organisasjonsnummer som avtalen | Et felles slipp må betales til ett av foretakene |

To måter å koble til salgsstedet ([kilde](https://developer.vippsmobilepay.com/docs/partner/partner-keys)):

| Måte | Hvordan | Passer når |
|---|---|---|
| Bondens egne nøkler | Bonden henter API-nøkler for salgsstedet i Vipps-portalen og gir dem til oss. Vi lagrer dem kryptert og viser dem aldri | Få bønder. Ingen avtale mellom plattformen og Vipps |
| Partnernøkler | Plattformen blir Vipps-partner og bruker ett sett nøkler for alle, med bondens samtykke | Mange bønder. Krever partneravtale |

Begynn med bondens egne nøkler. Da har vi andres betalingsnøkler i systemet vårt, og det er et sikkerhetsansvar.

Kort uten Vipps er ikke undersøkt. Stripe har en løsning for plattformer med flere selgere og kan være et alternativ.

Om beløpet kan trekkes ved bestilling eller først ved sending er fortsatt åpent, se [betaling.md](betaling.md). Nå gjelder det hver bondes egen Vipps-avtale.

## Hva plattformen tar betalt

Vipps deler ikke betalinger, så plattformen må fakturere bonden uansett modell.

Hva de to forslagene betyr for tre størrelser på slipp, regnet med 49 kr per plugg:

| Slipp | Salg | 5 % | 500 kr fast, som andel av salget |
|---|---|---|---|
| 100 plugger | 4 900 kr | 245 kr | 10,2 % |
| 400 plugger | 19 600 kr | 980 kr | 2,6 % |
| 1 000 plugger | 49 000 kr | 2 450 kr | 1,0 % |

De to er like ved 10 000 kr i salg.

| | Prosent av salget | Fast beløp per slipp |
|---|---|---|
| Lite slipp eller første forsøk | Billig å prøve | Dyrt, 10 % ved 100 plugger |
| Stort slipp | Plattformen tjener når bonden tjener | Plattformen får like lite uansett |
| Når det betales | Etter at slippet er sendt | Kan kreves før slippet åpner |
| Arbeid | Krever salgstall per slipp. Dem har vi allerede | Ingen utregning |
| Risiko | Bonden betaler ikke fakturaen | Ingen, hvis det betales på forskudd |

Første anbefaling var 5 % uten fast avgift. Marte 2026-12-11: **en liten avgift og en prosent av salget.**

Forslag til nivå: **200 kr når slippet godkjennes, og 4 % av plantesalget når det er sendt.**

| Slipp | Salg | 200 kr + 4 % | Andel av salget |
|---|---|---|---|
| 100 plugger | 4 900 kr | 396 kr | 8,1 % |
| 400 plugger | 19 600 kr | 984 kr | 5,0 % |
| 1 000 plugger | 49 000 kr | 2 160 kr | 4,4 % |

- Avgiften betales før slippet åpner. Den dekker arbeidet med å godkjenne og sette opp, og den holder useriøse søknader unna.
- Prosenten regnes av betalte planter, uten frakt og etter refusjoner. Her kan ingen gå utenom, fordi betalingen startes i butikken.
- Neste slipp godkjennes ikke før forrige faktura er betalt.
- Dere to betaler det samme for egne slipp. Da dekker avgiften felleskostnadene etter omsetning, og spørsmålet om fordeling av felleskostnader i [batch-og-fordeling.md](batch-og-fordeling.md) er løst.
- De minste slippene betaler mest i andel. Vil dere ha inn små forsøk, kan avgiften droppes for bondens første slipp.

Stilker prises annerledes, med fast månedspris. Se [stilker.md](stilker.md).

Ikke avklart: hvem som eier plattformen og sender fakturaen, og mva på avgiften.

## Kurven

Skisset i mockupen: [`../design/plukket/kurv.html`](../design/plukket/kurv.html).

- Én kurv, delt i en gruppe per slipp. Hver gruppe viser hvem slippet er fra, når det sendes, innholdet, frakten og en egen betalingsknapp.
- Frakten står på slippet fra første vare. Når den er betalt, står det «betalt», og nye varer i samme slipp koster ingen ny frakt.
- Det som allerede er betalt, blir stående i kurven til slippet er sendt. Kurven viser altså både det kunden har kjøpt og det hun ikke har betalt ennå.
- Hver gruppe betales for seg, fordi pengene går rett til bonden som har slippet. Tre slipp er tre betalinger.
- Nederst står summen og antall betalinger. Det som bare er planlagt, står utenfor kurven.

Eksempeldataene i skissen er funnet på: hvem som har Aprilslippet, slippet fra Kari, frøkurven og fraktprisene.

Ikke bestemt:

- Menyen sier «Brettet mitt» og går til ett brett. Med flere slipp bør den kanskje gå til kurven.
- To slipp fra samme bonde kunne vært én betaling med to frakter. Skissen holder det til én betaling per slipp.

## Stilker til blomsterbutikker

Hele opplegget for stilker står i [stilker.md](stilker.md): mine blomster, årshjul, ukeliste, forespørsel som dialog, hvem som ser priser, og hva plattformen tar betalt.

Kort:

- Bonden har et åpent årshjul og en ukeliste. Kjøperen kan være butikk eller privatperson.
- En forespørsel er en dialog der begge kan endre. Bonden godkjenner, og da er den bindende.
- Ingen betaling og ingen levering i plattformen. Bonden fakturerer og leverer selv.
- En forespørsel går til én bonde.

Forskjellen fra plugger:

| | Plugger | Stilker |
|---|---|---|
| Kunde | Privatperson | Butikk eller privatperson, med bruker |
| Vare | Levende plante, tåler noen dager i posten | Ferskvare, timer og dager |
| Horisont | Bestilles uker og måneder før | Bestilles samme uke |
| Levering | Post, av den som har slippet | Bonden ordner det selv |
| Pris | Med mva, per plugg | Per stilk og per bunt, etter sortering |
| Betaling | Vipps til bonden ved bestilling | Faktura fra bonden |
| Plattformen tar | 200 kr og 4 % per slipp | Fast månedspris |

[Rooted Farmers](https://rootedfarmers.com/for-wholesale) i USA lar gårder og kollektiver selge til blomsterbutikker. Verdt å se på.

## Hva som endres i modellen

| Før | Nå |
|---|---|
| Partner, skjult for kunden | Bonde, med profil, innlogging, rettigheter og eget Vipps-salgssted |
| Slipp tilhører butikken | Slipp har én ansvarlig bonde, og kan ha medbønder |
| Én selger for alt | Selger per slipp |
| Batch med fordelingsnøkkel | Uendret. Brukes til oppgjør mellom bønder i et felles slipp |
| Plugg, frø, plante, barrot | Pluss formen stilk, solgt i bunter |
| Kunde | Privatperson eller butikk. Butikker slippes inn av den enkelte bonden |

## Rekkefølge

1. **Nå, i designet:** bonden synlig i butikken, med Marte og Fjola. Profilside, «slippet er fra» på slippet, selger i kassen.
2. **Første bygging:** slipp med én ansvarlig og Vipps per bonde, for Marte og Fjola.
3. **Etter det:** søknad og godkjenning, så en tredje bonde kan ha slipp.
4. **Egen satsing:** stilker, se [stilker.md](stilker.md).

## Medusa

- Betalingen må velge Vipps-salgssted ut fra hvem som har slippet. Det krever en egen Vipps-kobling. Jeg har ikke funnet en ferdig Vipps-modul for Medusa 2. *Verifiser* at en betalingsmodul kan bytte nøkler per handlekurv.
- Bonde blir en egen modell med innlogging som bare ser egne slipp, batcher og ordre. Medusas oppskrift for markedsplass viser hvordan selgere og egne brukertyper settes opp ([dokumentasjon](https://docs.medusajs.com/resources/recipes/marketplace)).
- Ordresplitt per selger trengs ikke. Brettet per slipp er delingen.
- Utbetaling trengs ikke. Pengene går rett til bonden.
- For stilker, se [stilker.md](stilker.md).

## Åpne spørsmål

Til Marte og Fjola:

- Et slipp dere to lager sammen: hvem av dere er ansvarlig og tar imot betalingen? Eller skal det være et felles foretak?
- Frø går i vanlig handlekurv. Hvem er selger der? En kurv kan bare betales til én bonde.
- Er 200 kr og 4 % riktig nivå, og skal dere to betale det samme for egne slipp?
- Hva skjer når en bonde ikke leverer det hun har solgt? Kunden har handlet i butikken deres.
- Hva skal en fast månedspris for stilker være, og når begynner dere å ta betalt?

Til regnskapsfører, Vipps og eventuelt jurist:

- Når bonden er selger og Blomsterkollektivet bare er butikken: hva må stå til kunden, og hvilket ansvar sitter igjen hos plattformen?
- Oppgjør mellom to bønder i et felles slipp: kan den ene fakturere den andre for leverte plugger, og hva betyr det for mva?
- Stilker: holder det at butikken sender en forespørsel og bonden godkjenner for at avtalen er bindende, og hva må vilkårene si?
- Avgiften til plattformen: hvem sender fakturaen, og skal den ha mva?
- Godtar Vipps oppsettet med flere selgere i samme butikk? Dokumentasjonen sier at det kan være tillatt i noen tilfeller.
- Hvilke krav stiller Mattilsynet til den enkelte bonden for salg av planter til planting, og gjelder de samme for snittblomster?
