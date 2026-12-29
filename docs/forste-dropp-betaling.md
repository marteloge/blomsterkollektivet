# Første dropp: betaling, tillegg uten frakt og deling mellom Fjola og Marte

Status 2026-12-23: del 1 til 7 er bygget. Del 1 til 6 ble prøvd lokalt med testbetalingen 2026-12-22. Del 7, kortbetalingen med Stripe Connect, ble bygget 2026-12-23 og virker i Stripes testmodus, se [betaling-i-kassen.md](betaling-i-kassen.md). Det som gjenstår før ekte penger, er ekte nøkler og at foretaket bekreftes hos Stripe. Se «Bygget» nederst. Planen under står som den ble skrevet.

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
| Ekte betaling | **Ikke bygget** da dette ble skrevet. Bygget 2026-12-23, se [betaling-i-kassen.md](betaling-i-kassen.md) |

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
2. **E-postene til kjøpere:** kassen spør om hun vil ha e-post når det kommer mer i droppet og før det stenger. Ruten står tom, og bare den som krysser av for ja, får e-postene. Hver e-post har avmelding. Det er samtykke på forhånd, som `folg-og-varsler.md` krever. Marte bestemte det 2026-12-23. Den første utgaven brukte unntaket for eksisterende kunder, med en avkryssing for å si nei.
3. **Hva som deles:** plantesalget. Betalingsgebyret og andelen til plattformen deles i samme forhold. Frakten holdes utenfor, og følger den som sender.
4. **«Mer er lagt til»** sendes både når en ny sort kommer, og når en utsolgt sort fylles på. Høyst én e-post per dag per dropp.
5. **Minste tillegg** er én enhet, altså tre plugger for Scoop.

## Det som må til før bygging

1. Dropp-arbeidet committes, så kassen kan hentes inn i denne grenen. Gjort.
2. En Stripe-testnøkkel i nøkkelringen, for del 7: `security add-generic-password -a "$USER" -s stripe-test-secret-key -w 'NØKKELEN' -U`. Gjort: testnøklene ligger i nøkkelringen (`stripe-test-secret-key`, `stripe-test-publishable-key`).

## Bygget

Marte sa 2026-12-22, før hun la seg: bygg det du klarer, og ta valgene selv. Del 1 til 6 er bygget. Kassen, tillegget og e-postene er beskrevet i [kasse.md](kasse.md), «Legg til på bestillingen». Fordelingen står under.

| Del | Status | Hvor |
|---|---|---|
| 1 Én ordre per kunde per dropp | Bygget | `apps/backend/src/lib/tillegg.ts`, `workflows/kasse/forbered-kasse.ts` |
| 2 Tillegg uten frakt | Bygget | `workflows/kasse/tillegg.ts`, `lib/kasse.ts`, `workflows/kasse/fullfor-brett.ts` |
| 3 Én pakke per kunde | Bygget | `lib/ordre.ts` (`foldTillegg`), `lib/kassevisning.ts` (`lesBestilling`), `workflows/ordre/ordre.ts` |
| 4 E-post til dem som har kjøpt | Bygget | `workflows/ordre/kjopervarsel.ts`, `lib/epost/ordre.ts` |
| 5 Medbonde og antall per sort | Bygget | `modules/dropp/models/medbonde.ts` og `droppandel.ts`, `workflows/dropp/fordeling.ts` |
| 6 Rapport per dropp | Bygget | `lib/fordeling.ts`, `/admin/dropp/<dropp>/fordeling` |
| 7 Stripe-betaling | Bygget 2026-12-23, i testmodus | [betaling-i-kassen.md](betaling-i-kassen.md). Ekte modus venter på ekte nøkler og at foretaket er bekreftet hos Stripe. Fjola må ha foretak for å koble til |

**Tillegget er en egen ordre (måte A), ikke en ordreendring (måte B).** Ordreendringen i Medusa bekreftes før mellomlegget er betalt, og er laget for at butikken endrer ordren. Vi tar betalt på forskudd, så tillegget går gjennom den vanlige kassen med alle kontrollene, og blir en egen ordre med `metadata.tillegg_til`. Kunden og bonden ser én bestilling, fordi tilleggene foldes inn når bestillingen leses.

### Medbonde og fordeling

Bygget om 2026-12-29, se «Flere bønder i samme dropp» nederst. Nøkkelen med antall plugger per medbonde per sort («Fjola 70, Marte 30») er tatt bort. Hver sort har nå én eier, eller er felles.

- **Hvem:** hovedbonden eier droppet, er selgeren og får pengene. En medbonde er en annen godkjent bonde. Hovedbonden endrer droppet, medbøndene, prosentene og hva som er felles. En medbonde legger inn og endrer sine egne sorter, og leser rapporten. Alle andre får «fant ikke».
- **Eier:** en sort en medbonde har lagt inn, er hennes, og hun får hele salget av den. Sortene hovedbonden har lagt inn, er hovedbondens, med mindre hun merker dem som felles.
- **Felles:** en felles sort deles etter medbøndenes prosent, og hovedbonden har resten. Prosenten er et helt tall per medbonde, høyst 100 til sammen. Den endrer seg ikke når lageret gjør det.
- **Rapporten:** det kundene betalte for hver sort, med mva og etter rabatt, uten frakt, delt etter eier og prosent. Refunderte ordre er ikke med. En ferdig pakke deles først på sortene i den. Alt regnes i øre, og øret som ikke går opp, går til den med størst rest, så summen alltid stemmer.
- **Delvis refusjon** står som egen post under tabellen, og er ikke trukket fra noen. En refusjon er et beløp på betalingen, ikke på en linje, så den kan ikke føres på en sort. Bøndene gjør opp for den seg imellom.
- **Plattformens andel** er hovedbondens prosent av plantesalget (4 % på Gratis i dag), regnet av hver bondes del. Betalingsgebyret er ikke med, for det er ikke kjent før Stripe er på plass.
- **Sidene:** `/admin/dropp/<dropp>/fordeling` (lenke fra listen over dropp). Rutene: `GET` og `POST /store/bonde/dropp/:handle/fordeling`, `GET /store/bonde/dropp/:handle/rapport`, `GET /store/bonde/medbonde` (droppene en bonde er medbonde i).
- **Endringsloggen** har hver lagring, med fordelingen før og etter.

### Prøvd 2026-12-22

Lokalt, mot en kopi av databasen, med testbetalingen. Backend på port 9400 og butikken på 8400.

- **I Chromium, som kunde uten konto:** kjøpt 3 Candy (111 kr + 99 kr frakt = 210 kr). Kvitteringen viste «Legg til flere plugger». Tilbake på droppsiden lagt 3 Lavender på brettet: siden viste «Du har alt bestilling nr. 13 i dette droppet», frakt 0 kr, og «Du har 6 plugger. Bare 6 til, så får du 5 % rabatt». Kassen viste «Legg til på bestillingen», adressen uten skjema, og frakt 0 kr. Betalt 120 kr. Kvitteringen viste én bestilling nr. 13 med begge sortene, frakt 99 kr, sum 330 kr og «Lagt til senere: 22. desember, 3 plugger, 120 kr».
- **På mobilbredde (390 px) og svensk:** samme løp med nei-avkryssingen for e-post i kassen. Kvitteringen viste «Du får ikke e-post om droppet», og tillegget gikk gjennom med svenske tekster.
- **Med curl:** en ny vanlig bestilling med samme e-post i samme dropp nektes («Du har alt en bestilling i dette droppet»). Fullføring av et tillegg uten fraktmåten nektes. Rabatten regnes av 3 + 9 = 12 plugger, og gis bare på de 9 nye. Feil nøkkel gir 404. Bonden ser én rad med 12 plugger. «Pakket» på tillegget alene nektes. «Pakket» og «sendt» på bestillingen tar med tilleggene, og kunden får én e-post. Tillegg etter pakking nektes.
- **E-postene:** bonden satte Candy til utsolgt og fylte på igjen. Loggen viste e-post til de to kundene med åpen bestilling. Fristen ble flyttet til om to dager, og det jobben kjører, ble kjørt to ganger: første gang én e-post, til kunden som ikke hadde sagt nei, og andre gang ingen. Innholdet er sett ved å lage e-postene uten å sende dem, på norsk og svensk.
- **Fordelingen i Chromium, som hovedbonden:** lagt 15 Candy på medbonden og lagret. Rapporten viste 45 og 15 plugger, 75 % og 25 %, og 815,85 kr og 271,95 kr av 1 087,80 kr. Med curl som medbonden: rapporten leses, og å lese eller endre fordelingen nektes.
- **Tester:** `pnpm run test:unit` i backend, 24 av 24. `tsc` uten feil i backend og butikk.
- **På nytt etter at grenen ble lagt oppå `main`,** der droppet og kassen er flyttet til `/bonde/<bonde>/dropp/<dropp>`: i Chromium kjøpt 3 Banana (213 kr), trykket «Legg til flere plugger» på kvitteringen, lagt til 3 Candy uten frakt (111 kr), og sett én bestilling nr. 22 på 324 kr med frakt 99 kr én gang. `POST /dropp/<dropp>/ny-bestilling` slettet begge kakene og sendte videre til droppet under bonden. Rettelsene etter gjennomgangen ble kjørt om igjen med samme svar. De to nye migreringene ligger etter den som kom med «Planlegg brettet», og `medusa db:generate dropp` fant ingen forskjell mellom modellene og migreringene.

### Gjennomgått av en annen agent

En annen agent leste hele diffen uten å ha bygget den, med vekt på pengene, tilgangen og det som skjer samtidig. Pengestien for 0 kr frakt holdt. Den fant to alvorlige feil og fire mindre, og alle er rettet og prøvd på nytt:

| Funn | Rettet slik | Prøvd |
|---|---|---|
| Bestillingen pakkes mens kunden har et tillegg på brettet. Brettet ble da ubrukelig: kassen nektet både betaling og ny adresse | Brettet er et tillegg bare så lenge bestillingen kan legges til på. Ellers er det et vanlig brett igjen: kassen sier fra, ber om adressen på nytt og legger på frakt | curl: frakt 0 kr før pakking, 99 kr etter, ny bestilling nr. 17 på 219 kr uten peker til den gamle |
| Delt PC: nestemann fikk brettet sitt gjort til et tillegg til forrige kundes bestilling, uten å se det | Droppsiden og kassen har «Ikke din bestilling? Tøm brettet og start en ny», og kassen viser navnet og adressen. Se «kjente hull» | Chromium: trykket i kassen, og nettleseren hadde glemt bestillingen og brettet |
| Et tillegg til en refundert bestilling kunne verken pakkes eller sendes | Det står alene som sin egen pakke, hos bonden og hos kunden | curl: nr. 19 kansellert i Medusa-admin, nr. 20 pakket og sendt for seg |
| Med nøkkelen fra en videresendt e-post kunne noen legge til på en bestilling som hører til en konto, ved å bygge brettet selv | Fullføringen krever at brettet hører til samme konto | curl: nektet med «Logg inn for å legge til på den». Den innloggede kunden fikk lagt til |
| Et brett som alt hadde frakt, beholdt den i summen etter at det ble et tillegg | Den gamle frakten tas bort når brettet gjøres om | curl: 219 kr før, 120 kr etter |
| En annens ordre-id skrevet rett i handlekurven viste nummeret og antall plugger | Brettet regnes bare som tillegg når e-posten og adressen er bestillingens | curl: ingen opplysninger, og frakt 99 kr |

Feilmeldingen ved to bestillinger samtidig lovet en e-post som ikke ble sendt. Den viser nå til kvitteringen.

### Ikke gjort, og kjente hull

- **Stripe-betalingen (del 7)** er bygget 2026-12-23 og virker i testmodus ([betaling-i-kassen.md](betaling-i-kassen.md)). Andelen trekkes, og pengene går til bondens konto hos Stripe. Ekte penger går ikke før Marte har lagt inn ekte nøkler og bekreftet foretaket hos Stripe.
- **Refusjon av en bestilling med tillegg** er for hånd, ordre for ordre, i Medusa-admin. Et refundert tillegg forsvinner fra bestillingen. Refunderes den første ordren mens et tillegg står igjen, er tillegget en pakke uten betalt frakt. Regelen i planen (frakten refunderes bare når alt refunderes) håndheves ikke av koden.
- **Vurderingsinvitasjonen** etter sending nevner bare sortene i det første kjøpet.
- **Delt PC:** nettleseren husker bestillingen i droppet (en kake, 60 dager). Den neste som bruker samme nettleser uten å være logget inn, får brettet sitt gjort til et tillegg til den forrige kundens bestilling. Kassen stopper det ikke, for brettet har fått e-posten og adressen fra bestillingen. Det som hindrer feilkjøp, er at droppsiden sier «Du har alt bestilling nr. …», at kassen viser navnet og adressen pakken går til, og at begge har «Ikke din bestilling? Tøm brettet og start en ny». Marte bør si om det holder, eller om bare innloggede skal huskes.
- **Den som ikke er logget inn,** og prøver å bestille på nytt med samme e-post, får beskjed om at det finnes en bestilling, og lenken på e-post. Det røper at adressen har en bestilling i droppet. Høyst én e-post hvert tiende minutt.
- **«Stenger snart»** sendes én gang per dropp. Flytter bonden fristen, sendes den ikke på nytt. Droppet merkes før e-postene går, så stopper utsendingen midt i, får resten ingen.
- **Kunden som logger inn på en annen konto etter å ha bestilt uten,** får brettet flyttet til kontoen. Da er e-posten en annen, og tillegget blir en ny bestilling med frakt.
- **E-postene har ikke `List-Unsubscribe`-hode.** Avmeldingen er en lenke til kvitteringen, der kunden trykker «Slå av».
- **Medbonden vises for kunden** fra 2026-12-23: på droppkortene, i toppen av droppsiden, i «Fra …» nederst, på medbondens egen side («Sammen med …») og i «Hvem dyrker favoritten din?» for sortene medbonden har plugger av. Selgeren er fortsatt hovedbonden, og kassen, kvitteringen og e-postene til kjøperne nevner bare hovedbonden. De som følger medbonden, får e-post når droppet åpner og før fristen, som hovedbondens følgere (se [folg-og-varsler.md](folg-og-varsler.md), «Hvem lytter»).

### Valgene, og hva Marte svarte 2026-12-23

1. **E-postene til kjøpere.** Marte: «vi må spesifikt spørre når noen kjøper om de vil ha varsel om noe mer kommer ut i det spesifikke droppet». Gjort samme dag: kassen spør, ruten står tom, og bare den som sier ja, får e-postene. Prøvd i nettleseren: uten kryss sier kvitteringen «Du får ikke e-post om droppet», med kryss «Du får e-post hvis det kommer mer i droppet, og før det stenger».
2. **Rabatten ved tillegg:** pluggene hun alt har kjøpt, teller når trinnet regnes ut, og rabatten gis bare på det nye. Marte: bra. Hun forsto det også slik at bonden kan legge inn en rabatt underveis for å bli kvitt plugger. Det går ikke i dag: rabattrinnene og prisene står fast når droppet er lagt ut (`src/workflows/dropp/endre-dropp.ts`), fordi det er penger kunden har regnet med. Å sette ned prisen på en sort i et åpent dropp er ikke bygget.
3. **Plattformens andel i rapporten** er dagens 4 % på Gratis. Marte spurte om kunden ser den. Nei: rapporten ligger i admin og krever en godkjent bonde (`krevGodkjentBonde` i ruten). Kunden ser prisen, frakten og summen. [verdi-og-pris.md](verdi-og-pris.md) foreslår andre satser, og de er ikke bestemt.
4. **Kunden som har en åpen bestilling, kan ikke lage en ny i samme dropp,** heller ikke til en annen adresse. Det er regelen hun ga. Når pakken er pakket eller sendt, er et nytt kjøp en ny bestilling med frakt.

## Flere bønder i samme dropp (2026-12-29)

Marte ville ha Scoop, som hun og Fjola importerer sammen, og egne plugger fra hver av dem i samme sending. Hun valgte ett dropp med flere bønder framfor egne dropp koblet til samme frakt ([sending.md](sending.md)), og sa ja til felles mengderabatt på tvers av bøndene.

**Slik virker det:**

- **Hver sort har én eier, eller er felles** (`droppvare.eier_id` og `droppvare.felles`). Scoop er felles og deles med én prosent. Egne plugger er eierens, 100 %.
- **Samme sort kan stå flere ganger i droppet,** én gang per bonde, med egen pris, eget lager og egen pluggstørrelse. Medbondens produkt heter «Banana Scoop · Blomster i Byen», så bestillingen, kvitteringen og pakkelisten sier hvem sin plugg det er.
- **Medbonden legger inn sortene sine selv,** på `/admin/dropp/<dropp>` («Mine sorter» i listen over dropp hun er medbonde i), etter at droppet er lagt ut og mens det kan endres. Hun endrer prisen, antallet og pluggstørrelsen på sine egne, etter de samme reglene som hovedbonden.
- **Ingen endrer en annen bondes sorter.** Medbonden ser de andres sorter, men kan ikke endre dem, heller ikke de felles. Hovedbonden kan ikke endre medbondens. Teksten, fristene, bildet, statusen, rabatten og fordelingen er hovedbondens alene.
- **En sort bonden sender som ikke er hennes egen, blir en ny vare som er hennes.** Slik kan ingen endre en annens vare ved å sende den (`workflows/dropp/endre-dropp.ts`).
- **En medbonde med sorter i droppet kan ikke tas ut av det,** og kan ikke settes til ikke godkjent i Medusa-admin. Sortene hennes ville blitt stående til salgs uten at noen kunne endre dem.
- **Alt ligger på hovedbondens lagersted,** også medbondens sorter. Alt pakkes og sendes derfra.
- **Pluggstørrelsen** er fri tekst på sorten («104-brett», «5 cm potte»), og står på kortet i butikken.
- **I butikken** står «Fra <bonde>» på kortet når droppet har flere bønder, ikke på de felles sortene. Står en sort to ganger, kommer bonden bak navnet på brettet, i kassen og i planleggeren.
- **Kunden merker ellers ingenting:** ett dropp, ett brett, én betaling til hovedbonden, én frakt, og tillegg uten ny frakt som før.

**Bygget:** `modules/dropp/models/droppvare.ts` og `medbonde.ts` (med migrering som tar bort tabellen `droppandel`), `lib/fordeling.ts`, `workflows/dropp/fordeling.ts`, `lib/droppendring.ts`, `workflows/dropp/endre-dropp.ts`, `lib/dropp.ts`, `lib/dyrkere.ts`, og i butikken `modules/bk/bonde/droppendring.tsx`, `modules/bk/fordeling/fordelingsskjema.tsx` og kortene i `modules/bk/dropp/`.

**Prøvd lokalt 2026-12-29,** mot en kopi av databasen (`blomsterkollektivet_frakt`), backend på 9500 og butikken på 8500, med testbetalingen. Testdroppet «Scoop» har «Blomster i Byen» som hovedbonde og «Blomster i byen 2» som medbonde.

- **I Chromium som medbonden:** «Mine sorter» i listen, siden viser bare sortene, lagt inn Red Velvet (som hovedbonden også har) med 39 kr, 12 plugger og «84-brett», og endret antallet på hennes egen Banana. Lagret, og lest tilbake. Sett på 1440 og 390 px. Skjermbilder: `bilder/flere-bonder-medbonde-sorter.webp` og `-mobil.webp`.
- **I Chromium som hovedbonden:** droppsiden viser medbondens sorter uten felt. På fordelingssiden satt prosenten til 40 og krysset av en sort til som felles. Rapporten viste 60 og 40 %. Skjermbilde: `bilder/flere-bonder-fordeling.webp`.
- **I Chromium som kunde:** droppsiden viser Banana og Red Velvet to ganger, med «Fra Blomster i byen 2» og pluggstørrelsen (`bilder/flere-bonder-droppside.png`). Kjøpt 3 felles Banana, 3 av medbondens Banana og 3 av medbondens Red Velvet: 477 kr, 5 % rabatt på alle ni, frakt 79 kr én gang, 532,15 kr i én betaling. Kvitteringen (nr. 7) har bonden bak navnet på medbondens linjer. Fra kvitteringen lagt 3 til på brettet: «Frakt, i pakken med nr. 7: 0 kr», og 10 % fordi hun da har 12.
- **Rapporten etterpå:** felles Banana 963,75 kr delt etter prosenten, medbondens Banana 128,25 kr og Red Velvet 111,15 kr til henne alene. Summen per bonde går opp med salget, 1 353,15 kr. Etter en delvis refusjon på 128,25 kr i Medusa-admin sto beløpet som egen post, og ingen bondes sum var endret.
- **Tilgang, med curl:** medbonden som endrer navnet, fristen eller bildet på droppet, får «Du er medbonde i dette droppet …» (400). Medbonden som sender hovedbondens sort uten pris for å sette antallet til 0, får «… er ny i droppet, og må ha en pris», og hovedbondens antall står. Hovedbonden som endrer sin Banana, endrer ikke medbondens. En godkjent bonde som ikke er med i droppet, får 404 på å lese, endre og se rapporten. En konto som ikke er bonde, får 400. Medbonden får ikke lese eller endre fordelingen, og ikke pakkelisten. Hovedbonden får ikke merke medbondens sort som felles, sette 101 prosent, ta ut en medbonde som har sorter, eller være medbonde selv. Admin får ikke avvise en bonde som har sorter i et dropp.
- **Sjekker:** `pnpm run test:unit` i backend, 299 av 299 (12 for fordelingen). `tsc` 0 i backend og butikk, eslint 0 på filene som er endret.
- **På nytt etter at grenen ble lagt oppå `main` ved `7f4742f`,** der bonden har fått «Betal tilbake» og «Ingen andel»: migreringene kjørt, og tilgangen, fordelingen, rapporten og de tre sidene i Chromium prøvd om igjen med samme svar. Medbonden får 404 på bestillingene i droppet, så hun kan ikke betale tilbake.

**Gjennomgått av to andre agenter,** som bare leste: én på korrekthet og én på tilgang. Ingen fant en vei for medbonden til å endre andres sorter eller droppet. Fem funn er rettet og prøvd på nytt:

| Funn | Rettet slik |
|---|---|
| Hovedbonden kunne ikke lagre fordelingen når en medbonde med sorter ikke var godkjent lenger | Bare nye medbønder må være godkjent. Og en bonde med sorter i et dropp kan ikke avvises |
| Medbonden kunne legge inn en sort i øyeblikket hovedbonden tok henne ut | Fordelingen lagres under samme lås som endringer i droppet (`lagerlas`) |
| Planleggeren før droppet åpner viste to like fliser for samme sort | Bonden står bak navnet der også |
| En test het «samme sort fra to bønder», men hadde to navn | Begge heter «Purity» |
| Kommentarene på ruten for fordelingen beskrev det gamle innholdet | Skrevet om |

**Ikke gjort, og kjente hull:**

- **Rabatten er felles, og det er bestemt.** Medbondens sorter teller med i mengderabatten når hun lar krysset stå, og hovedbondens rabattkode i sluttsalget gjelder dem også. Marte 2026-12-29: «tenker det må gjelde alt». Medbonden ser ikke koden i Bakrommet.
- **Delvis refusjon føres ikke på en sort,** se over. Veien videre er at refusjonen velger linje når den gjøres.
- **Medbonden kan ikke legge inn sorter i utkastet,** bare etter at droppet er lagt ut. Derfor kan salgsenheten per sort heller ikke settes i utkastet: der har alle sortene droppets.
- **Pengene går til hovedbonden,** som er selgeren av alt. Fjola er registrert for merverdiavgift, så det gjelder også Martes plugger i droppet. Spørsmål 9 til regnskapsfører i [betalingslosning.md](betalingslosning.md).
- **Ikke sett:** sidene på svensk, dansk og engelsk (tekstene er skrevet, ikke lest i nettleseren), kortbetaling med Stripe, og e-posten «mer er lagt til» når det er medbonden som legger til.

### Salgsenhet per sort (2026-12-29)

Fra Marte: «dette må bygges». Scoop selges tre og tre, og en annen bondes sorter i samme dropp skal kunne selges én og én.

- **Hver sort har sin salgsenhet** (`droppvare.enhet`). Er den tom, gjelder droppets, så dropp som er lagt ut, virker som før. Bonden setter den i feltet «Selges sammen» når hun legger inn sorten på `/admin/dropp/<dropp>`. En ny sort begynner på droppets.
- **Den kan endres til noen har sorten på brettet eller har bestilt den.** Etterpå står den fast, for antallet deres ville ikke gått opp. Et planlagt brett fra før droppet åpnet, rundes ned til hele enheter når det blir et ekte brett.
- **En ny sort må ha minst én salgsenhet å selge.**
- **Kunden ser det i knappen på kortet:** «Legg til 3» eller «Legg til 1», og pluss og minus går i samme steg. Setningen «Selges 3 og 3 av samme sort» over hyllene står bare når alle sortene i droppet har samme enhet. I «mer om sorten» står den per sort, og prisstigen begynner på sortens enhet.
- **Reglene holdes tre steder i Medusa,** alle med sortens enhet: når brettet endres (`sett-antall-pa-brett.ts`), når et brett planlegges før droppet åpner (`planlagt-brett.ts`), og i kontrollen før kjøp (`kontrollerBrett` i `lib/brett.ts`).

**Prøvd lokalt,** i droppet Scoop, der droppets enhet er 3:

- **Med curl som medbonden:** la inn Focal Scoop White med 10 plugger og enhet 1. Ny sort med enhet 5 og 2 plugger: «Focal Scoop White selges 5 og 5, og må ha minst 5 plugger å selge.» Endre enheten på Banana, som er bestilt: «Hvor mange som selges sammen av Banana Scoop, står fast …». Endre enheten på den nye sorten til 2 og tilbake til 1: lagret. Enhet 0 og 101: 400.
- **Brettet, mot Medusa:** 2 og 4 av felles Banana gir «Banana Scoop selges 3 og 3 av samme sort» (400). 3 av medbondens Focal: lagt i. 6 av Banana: lagt i.
- **I Chromium som kunde:** kortene viser «Legg til 3 · 225 kr» for Scoop og «Legg til 1 · 30 kr» for medbondens Focal. Pluss på Focal gikk fra 1 til 2, pluss på Banana fra 3 til 6. Kjøpt 6 Banana og 2 Focal i én betaling, bestilling nr. 8: 563,50 kr, med 5 % for 8 plugger og frakt 79 kr.
- **I Chromium som medbonden:** kolonnen «Selges sammen» i tabellen, låst på sortene som er bestilt. La inn Lavender Scoop med 5 og 5 og 4 plugger og fikk feilen over, lagret med 20 plugger, og endret til 2 og 2. Kortet i butikken viste «Legg til 2 · 50 kr». Sett på 1440 og 390 px.
- **Som hovedbonden:** hennes egne sorter har feltet, medbondens står med tallet til å lese, og «Vanlig salgsenhet: 3 plugger» står under «Det som står fast».
- **Sjekker:** `pnpm run test:unit` 302 av 302, med tre nye for kontrollen før kjøp. `tsc` 0 i backend og butikk, eslint 0 på filene som er endret.
- **Ikke sett:** planleggeren før droppet åpner (droppet lokalt er åpent), og sidene på svensk, dansk og engelsk.
- **Lagt ut 2026-12-29 kl. 13.02,** sammen med salgsenhet per sort. `droppandel` hadde 0 rader og det var 0 medbønder rett før, og en kopi av databasen ligger i `backup/db-2026-12-29-for-flere-bonder.dump` på `bk-1`. På domenet er droppsiden og brettet sett. Sidene for en innlogget bonde og et dropp med medbonde er ikke sett der, bare lokalt.

## Status 2026-12-23: her stoppet arbeidet

Marte lukket dialogen for å ta én ting om gangen. Dette er det som sto igjen, i den rekkefølgen det burde tas. Punkt 1 og 2 er bygget senere samme dag, se [betaling-i-kassen.md](betaling-i-kassen.md).

### 1. Betalingen (del 7)

**Bygget 2026-12-23,** se [betaling-i-kassen.md](betaling-i-kassen.md). Planen under ble erstattet: betalingen lages på bondens konto, ikke hos plattformen. Hovedagenten bygget den. Det som gjenstår, er ekte nøkler og at foretaket (Løge Consulting AS) bekreftes hos Stripe, og det kan bare Marte gjøre («Slå på ekte betaling»). Punktene under er slik det sto før det ble bygget.

- På `bk-1` er `pp_system_default` den eneste betalingsleverandøren, og `BETALING_MANUELL` er ikke satt (sjekket 2026-12-23). Backend nekter da testbetalingen (`manuellBetalingTillatt` i `src/lib/kasse.ts`). Et dropp som åpnes der nå, kan ikke ta imot en eneste bestilling.
- Planen står i [stripe-del7-plan.md](stripe-del7-plan.md): 11 steg, med bevis for hvert. Den er skrevet av en planleggeragent som bare leste. Ingen har kontrollert påstandene i den, og ingenting er bygget eller prøvd mot Stripe.
- Testnøklene ligger i nøkkelringen (`stripe-test-secret-key`, `stripe-test-publishable-key`). Sandkassen er satt opp av dropp-arbeidet.
- Planen sier at loggen 2026-12-23 tar feil ett sted: pengene «holdes» ikke hos oss. De går til bondens saldo hos Stripe og står der til bestillingen er sendt. Det er ikke rettet i loggen.
- Seks spørsmål til Marte står nederst i planen: hvem som tar kortgebyret ved gratis avbestilling, hvilken sats som gjelder, utbetaling ved sending eller i to trinn, gebyret som anslag, om testnøkler skal på tjeneren, og avbestilling uten knapp.
- Ingen eier del 7 nå. Betaling-worktreen tok den 2026-12-23 kl. 12.20 og ga den fra seg da dialogen ble lukket.

### 2. Rabatt for å bli kvitt rester

**Bygget 2026-12-23** som rabattkode i sluttsalget, se «Rabattkoden» i [betaling-i-kassen.md](betaling-i-kassen.md). Teksten under er tanken slik den sto før.

- Martes mål: bønder skal ikke sitte igjen med mange rester. Hun vil ikke ha en komplisert modell.
- I dag: prisen på en sort som er bestilt, står fast, rabattrinnene står fast, og etter fristen kan ingen bestille eller legge til.
- Vurdert: restepris på droppsiden (synlig for alle), restepakke med egen pris, egen restperiode mellom fristen og pakkingen, og rabattkode.
- Anbefalt: én rabattkode per dropp, med én prosent, som bonden lager når hun vil. Den virker for alle som har den. Bonden velger selv om den går til dem som har bestilt, til følgerne, eller deles i hennes egne kanaler. Ingen nye priser, pakker eller statuser. Mengderabatten er alt bygget som koder i Medusa (`src/workflows/dropp/opprett-dropp.ts`), men kassen har ikke noe felt for kode.
- Ikke bestemt: om koden gjelder oppå mengderabatten (anbefalt: nei, den høyeste gjelder), og om bonden skal kunne begrense den til dem som har bestilt.
- Statusene Marte skisserte, finnes nesten: `planlagt`/`kommer`, `apent`, `pakkes`, `sendt` (`src/modules/dropp/models/felles.ts`). «Stengt for bestilling» er `apent` etter fristen og har ingen egen status. Et restesalg ville ligget mellom fristen og `pakkes`.

### 3. Kjente hull fra del 1 til 6

De står under «Ikke gjort, og kjente hull» over. De to som bør tas før et ekte dropp: kunden kan ikke avbestille selv, selv om vilkårene lover gratis avbestilling fram til fristen, og refusjon av en bestilling med tillegg er for hånd.

### Lokalt

Testparet er satt opp i databasen `blomsterkollektivet_betaling`: «Blom i Vase» (`fjola-test@test.local`, hovedbonde) og «Blomster i Byen» (`marte-test@test.local`, medlem), begge Premium. Tjenestene på 9400 og 8400 er stoppet.
