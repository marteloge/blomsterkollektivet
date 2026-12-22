# Første dropp: betaling, tillegg uten frakt og deling mellom Fjola og Marte

Status 2026-12-22: plan, ikke bygget. Koden for kassen ligger i dropp-arbeidet og er ikke committet der ennå. Marte får den committet, og byggingen her begynner etter det.

Henger sammen med [stripe-connect.md](stripe-connect.md) (hva Stripe kan), [betalingslosning.md](betalingslosning.md) (oppsettet), [batch-og-fordeling.md](batch-og-fordeling.md) (fordelingsnøkkelen) og [slipp.md](slipp.md) («Fyll på»).

## Det Marte har sagt

2026-12-22:

- Det første droppet er hennes og Fjolas, og de selger plugger sammen. **Fjola er hovedbonde. Marte er medbonde.**
- Med medbonde skal en sort kunne ha en **fordelingsnøkkel.** Har Fjola 70 plugger av en sort og Marte 30, får Fjola 70 % av salget av den og Marte 30 %.
- Kunden skal kunne **legge til flere plugger underveis, helt til pluggene sendes, uten å betale mer frakt.**
- **I et dropp har en kunde én ordre til én adresse.** Hun legger bare til på den ordren hun har. Hun kan ikke legge til noe til en annen adresse.
- De som har kjøpt, skal få **beskjed når mer legges til** i droppet.
- Alle som har kjøpt, skal få et **varsel tre dager før det stenger:** husk å legge til før det sendes, uten ekstra frakt.
- Hun er klar over at hvert tillegg er en egen betaling.
- Spørsmål: hva skjer hvis en kunde kjøper i dag, prisen endres i morgen, og hun legger til mer?

## Slik er det i dag

Lest i koden i dropp-arbeidet 2026-12-22, slik den lå der uten å være committet.

| Det Marte vil ha | I dag |
|---|---|
| Legge til uten ny frakt | **Ikke bygget.** Kassen krever droppets frakt, nøyaktig én gang, på hvert brett (`kontrollerFrakt` i `apps/backend/src/lib/kasse.ts`). Et nytt kjøp i samme dropp betaler frakt igjen |
| Én ordre per kunde per dropp | **Ikke en regel.** En kunde kan fullføre flere brett i samme dropp, med hver sin adresse |
| Bonden legger til sorter eller øker antall i et åpent dropp | **Bygget** (`workflows/dropp/endre-dropp.ts`) |
| Beskjed til kjøpere når mer legges til | **Ikke bygget.** Det finnes ingen slik e-post |
| Varsel tre dager før det stenger | **Finnes, men til andre.** `frist_snart` går til dem som følger bonden, og hopper med vilje over dem som har betalt |
| Prisendring i åpent dropp | **Sperret.** Prisen kan bare endres før droppet åpner, og bare for en sort ingen har på brettet eller har bestilt |
| En bestilling beholder prisen sin | **Ja, alltid** |
| Medbonde og fordelingsnøkkel | **Ikke bygget.** Et dropp hører til én bonde (`links/bonde-dropp.ts`) |
| Ekte betaling | **Ikke bygget.** Bare Medusas testbetaling |

## Prisen endres mellom første kjøp og tillegget

Med sperren som står i dag, kan det ikke skje: prisen på en sort ligger fast så lenge droppet er åpent. Nye sorter kan legges til med sin egen pris.

Åpnes det for prisendring senere, er det ikke et problem for betalingen:

- Det første kjøpet står til prisen hun betalte. Tillegget betales til den nye prisen.
- Refusjon gjøres per linje, til prisen den linjen ble betalt med.
- Fordelingen mellom bøndene regnes av det som faktisk ble betalt, så blandede priser går av seg selv.

Det som må løses da:

- Et brett som ikke er betalt, får den nye prisen. Kunden må se at prisen er endret før hun betaler.
- Senkes prisen, vil de som kjøpte dyrere, spørre om mellomlegget.
- Kalles den nye prisen et tilbud, gjelder reglene for førpris.

Forslag: behold sperren for det første droppet.

## Plan

**Mål:** kunden betaler Fjola gjennom Stripe, kan legge til plugger på ordren sin uten ny frakt til droppet stenger, og rapporten deler salget per sort mellom Fjola og Marte.

**Ikke nå:**

- Martes del utbetalt rett fra Stripe. Fjola får pengene og gjør opp med Marte etter rapporten.
- Vipps, til Stripe har svart om forskudd.
- Prisendring i åpent dropp.
- Faktura, e-faktura og Norden.
- Lagret kort, så tillegget betales med ett trykk.

**Deler, i rekkefølgen de kan bygges.** Del 1 til 4 trenger ikke Stripe, og kan bygges og prøves med testbetalingen.

| Del | Hva | Størrelse |
|---|---|---|
| 1 | **Én ordre per kunde per dropp.** Har hun en betalt ordre i droppet som ikke er sendt eller refundert, er alt hun gjør videre, et tillegg til den | M |
| 2 | **Tillegg uten frakt.** Samme adresse som ordren, og ingen adresse å fylle ut. Frakten er 0 kr, og kassen godtar det bare når ordren finnes. Stenger når droppet går til «pakkes» | M |
| 3 | **Pakkelisten og bestillingene** viser én pakke per kunde, med alt hun har kjøpt. «Pakket» og «sendt» gjelder hele pakken. Kunden ser én bestilling | M |
| 4 | **To e-poster til dem som har kjøpt:** «mer er lagt til», og «tre dager igjen, legg til uten ekstra frakt». Begge med lenke rett til ordren | M |
| 5 | **Medbonde på droppet,** og antall per bonde på hver sort | M |
| 6 | **Rapport per dropp:** salg per sort, delt etter nøkkelen, med refusjoner trukket fra | S |
| 7 | **Stripe-betaling i kassen,** til Fjolas konto, med andelen trukket. Tillegget er en egen betaling til samme konto | L |

**Hvordan tillegget lages:** Medusa har ordreendring innebygd, der nye varer legges på ordren og mellomlegget betales på samme ordre. Det gir én ordre på ekte, og er det som passer regelen best. Den er laget for at butikken endrer ordren, ikke kunden. Jeg prøver den først. Blir det for mye egen kode rundt betalingen, lages tillegget som en egen bestilling som er lenket til den første og vises som samme ordre (`medusa.md`, «Legg til i bestillingen», måte A).

**Fordelingsnøkkelen:** hver sort i droppet får antall per bonde, for eksempel Fjola 70 og Marte 30. Lageret er summen. Salget av sorten deles i det forholdet, uansett hvilke plugger som faktisk ble pakket. Det er regel A i [batch-og-fordeling.md](batch-og-fordeling.md). Økes antallet senere, sier bonden hvem de nye pluggene er fra.

**Bevis:** lokalt, med Stripes testmodus. Kjøp tre plugger med frakt. Legg til tre uten frakt. Se én pakke i pakkelisten, én bestilling hos kunden, to betalinger til Fjolas testkonto med andelen trukket, de to e-postene i loggen, og 70 og 30 i rapporten. Prøv også: tillegg etter at droppet er gått til «pakkes» (skal nektes), tillegg uten betalt ordre (skal ha frakt), og refusjon av hele ordren med tillegg.

**Risiko:**

- **Frakten:** når første kjøp refunderes helt og tillegget står igjen, er frakten borte. Regel: frakten refunderes bare når hele ordren refunderes.
- **Hvert tillegg er en egen betaling,** med 2 kr i fast gebyr med kort. Marte er klar over det.
- **90 dager:** Stripe krever utbetaling innen 90 dager fra hver betaling. Det første kjøpet er det eldste, og styrer.
- **Mva:** hele salget teller som Fjolas. Spørsmål 9 til regnskapsfører i [betalingslosning.md](betalingslosning.md).
- **E-postene** er markedsføring. Se valg 2 under.

## Valg jeg tar hvis Marte ikke sier noe annet

1. **Rabattrinn ved tillegg:** pluggene hun alt har kjøpt, teller med når trinnet regnes ut. Rabatten gis bare på det nye. Det hun alt har betalt, endres ikke.
2. **E-postene til kjøpere:** kassen får en linje om at hun får beskjed når det kommer mer i droppet og før det stenger, med en avkryssing for å si nei. Hver e-post har avmelding. Det er unntaket for eksisterende kunder i markedsføringsloven § 15: samme selger, samme slags varer, og kunden fikk si nei da adressen ble gitt. `folg-og-varsler.md` sier at vi ikke bruker det unntaket, så dette er et avvik fra regelen der, og Marte bør si ja til det.
3. **Hva som deles:** plantesalget. Betalingsgebyret og andelen til plattformen deles i samme forhold. Frakten holdes utenfor, og følger den som sender.
4. **«Mer er lagt til»** sendes både når en ny sort kommer, og når en utsolgt sort fylles på. Høyst én e-post per dag per dropp.
5. **Minste tillegg** er én enhet, altså tre plugger for Scoop.

## Det som må til før bygging

1. Dropp-arbeidet committes, så kassen kan hentes inn i denne grenen.
2. En Stripe-testnøkkel i nøkkelringen, for del 7: `security add-generic-password -a "$USER" -s stripe-test-secret-key -w 'NØKKELEN' -U`
