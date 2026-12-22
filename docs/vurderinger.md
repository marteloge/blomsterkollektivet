# Vurderinger: omtaler og tilbakemeldinger

Marte 2026-12-20: etter en handel, et kurs eller en hendelse skal kunden kunne vurdere det. Vurderingene skal vises på bonden, merket med hva som er vurdert. Det skal også gå an å sende en tilbakemelding som bare bonden ser. Det er viktig for at bøndene kan gi best mulig service.

Skisser: `bonde.html` («Hva kundene sier»), `bakrommet-siden.html` (delen i listen), `vurdering.html` (skjemaet og e-postene) og `bakrommet-vurderinger.html` (innboksen til bonden). Bygget i bolk 5, se «Slik er det bygget» nederst.

## Ord

- **Omtale:** står på siden til bonden. Stjerner, tekst og bilder, med fornavn og sted.
- **Tilbakemelding:** bare bonden ser den. Den kan sendes alene eller sammen med en omtale.
- **Vurdering:** fellesordet for begge.

## Regler (Martes valg 2026-12-20)

1. **Bare kunder som har betalt** (Marte 2026-12-20). En vurdering er alltid koblet til en betalt ordre eller en betalt plass, og til e-posten på den. Spørsmålet kommer på e-post med en signert lenke som bare gjelder det kjøpet. Ingen innlogging trengs, og alle andre kan ikke skrive en omtale.
   - **Hver ordre har en e-post, også uten konto.** Med Stripe fyller kunden den inn i kassen. Med Vipps direkte ber vi om den i betalingen (`profile.scope`, profildeling), og hun sier ja i Vipps ([Vipps: profildeling](https://developer.vippsmobilepay.com/docs/APIs/epayment-api/api-guide/features/profile-sharing)). Betalingsløsningen er ikke valgt, se [betaling.md](betaling.md).
   - **Gratis påmelding** til et kurs eller en hendelse gir ikke en vurdering i første omgang. E-posten er ikke sjekket på samme måte, og det er lett å lage falske påmeldinger. Det kan endres senere, for eksempel ved at bonden krysser av for hvem som kom.
2. **To spørsmål etter et dropp med plugger.** Det første kommer noen dager etter at pakken kom, om pakking og kvalitet. Det andre kommer når sorten blomstrer, etter blomstringstiden på `plantesort`: hvordan ble den, gjerne med bilder. Etter et kurs eller en hendelse spør vi dagen etter.
3. **Hver vurdering er merket med hva den gjelder:** en sort, bonden (pakking, svar, levering), et kurs eller en hendelse. Den viser kjøpet den kommer fra: «Kjøpte i droppet Våren 2026», «Var på Kranskurs, november 2026».
4. **Hun velger for hver del:** «Del på siden», «Bare til bonden» eller begge.
5. **Navnet på omtalen** er fornavn og sted: «Ida, Bergen».
6. **Bonden kan ikke skjule eller slette en omtale.** Hun kan svare offentlig én gang per omtale (svaret kan endres), og melde omtalen til oss. Vi fjerner bare det som bryter reglene: personopplysninger, sjikane, eller det som ikke handler om kjøpet. Delen «Hva kundene sier» kan flyttes, men ikke slås av.
7. **Gratis for alle bønder.** Tillit hjelper hele kollektivet.
8. **Kunden kan endre** sin egen vurdering i 14 dager (forslag).

## Lov og søkemotorer

- **Markedsføringsloven og EUs regler om omtaler (Omnibus):** den som viser omtaler, må si om og hvordan den sjekker at de kommer fra ekte kjøpere. Falske omtaler, og å velge ut bare de gode, er ulovlig. Linjen over omtalene sier derfor «Bare kunder som har betalt for noe …», og bonden kan ikke skjule dem. *Verifiser* ordlyden med Forbrukertilsynets veiledning før lansering.
- **Personvern:** en tilbakemelding kan inneholde helse- eller kontaktopplysninger. Den vises bare til bonden og oss, og slettes etter en fast tid (forslag: to år).
- **Bilder:** kunden gir oss lov til å vise bildet på siden til bonden og på sorten. Det må stå ved knappen for å laste opp.
- **Strukturerte data:** `bonde.html` har `aggregateRating` og `review` på `LocalBusiness`. Google viser vanligvis ikke stjerner for omtaler en bedrift viser om seg selv. Her samler kollektivet inn omtalene, men om Google regner det som noe annet, er ikke sjekket.

## Datamodell (forslag)

- `vurdering`: `id`, `kunde_id` eller e-post, `bonde_id`, `kilde_type` (`ordre` | `pamelding`), `kilde_id`, `gjelder_type` (`sort` | `bonde` | `kurs` | `hendelse`), `gjelder_id`, `aspekt` (`pakking` | `svar` | `levering`, valgfritt), `stjerner` (1–5), `tekst_offentlig`, `tekst_privat`, `offentlig` (bool), `bilder[]`, `visningsnavn`, `opprettet`, `endret`, `status` (`synlig` | `meldt` | `fjernet`), `fjernet_grunn`.
- `vurdering_svar`: `vurdering_id`, `tekst`, `endret`. Ett per vurdering.
- `vurdering_invitasjon`: `kilde_type`, `kilde_id`, `runde` (`pakke` | `blomstring` | `kurs` | `hendelse`), `sendes_at`, `sendt_at`, `lenke` (engangs, med utløp), `svart_at`.
- Snittet og fordelingen regnes ut av de synlige omtalene. Snitt per sort samles på tvers av bønder til plantebiblioteket.

## Utsending

Den samme rørledningen som varslene i [folg-og-varsler.md](folg-og-varsler.md): en hendelse (ordren er levert, eller kurset er over) lager en invitasjon med tidspunkt, og jobben sender når tiden er inne. Avmelding med ett trykk gjelder disse e-postene også. Ingen påminnelse mer enn én gang.

Vi vet ikke når en pakke er levert (det finnes ingen sporing). Derfor spør vi et fast antall dager etter at ordren er sendt.

## Skissene

![Skjemaet etter blomstring](bilder/skisse-vurdering-blomstring.png)

- **`vurdering.html`**, med `?type=pakke`, `blomstring` og `kurs`. Ett kort per ting med stjerner (piltaster virker), tekst, bilder (opptil seks) og «Del på siden», «Bare til bonden» eller «Begge». Under står hvordan omtalen vil se ut. Kvitteringen skiller det som er ute på siden fra det bare bonden ser, og har «Endre» i 14 dager. `?epost` viser de tre e-postene.
- **`bakrommet-vurderinger.html`**: snittet, fordelingen, «2 nye tilbakemeldinger bare til deg», og filtrene Alle, Omtaler, Bare til deg og Uten svar, og Sorter, Bonden, Kurs og Hendelser. Hun svarer under omtalen, eller på e-post til en tilbakemelding, og kan melde en omtale til oss med en grunn. Menyen har fått «Vurderinger».

![Vurderinger i admin](bilder/skisse-bakrommet-vurderinger.png)

Valg i skissene som Marte kan endre:

- Bonden får én stjernerad, med avkrysning for pakking, levering og svar. Ikke stjerner per aspekt.
- «Kom de fint fram?» i det første spørsmålet går bare til bonden.
- «Del på siden» er valgt fra start.
- Bildene følger omtalen. Er den bare til bonden, er bildene det også.
- En omtale er ute med en gang, og en omtale som er meldt til oss, står til vi har sett på den. Vi lover svar innen to virkedager.
- Kunden får en e-post når bonden svarer. Svar på en tilbakemelding går på e-post gjennom oss, så ingen ser den andres adresse.
- Det finnes ingen egen variant for hendelser ennå. Den blir som kurset.

Sjekket av hjelpeagenten i Chromium på 1440 × 900 og 390 × 844: alle variantene, stjernene med tastatur, «Begge», bilder, «Hopp over», feilmeldingene, kvitteringen, e-postene, filtrene, svar og «Meld til oss». Ikke sjekket: skjermleser, berøring og e-postene i ekte e-postprogrammer. Sjekket av meg: at sidene åpner uten rulling sidelengs og uten brutte bilder, og toppen i admin på mobil, som jeg rettet så «Min side» står på samme linje som menyen.

## Det som ikke er bestemt

- Om omtaler av en sort skal vises på sorten i plantebiblioteket, på tvers av bønder. Det er tenkt slik, men det finnes ingen skisse av siden for en sort.
- Hvor lenge en vurdering kan skrives etter kjøpet.

## Slik er det bygget (bolk 5, 2026-12-21)

- **Modulen `vurdering`** (`apps/backend/src/modules/vurdering`): `vurdering`, `vurdering_svar`, `vurdering_invitasjon`, `vurdering_melding` (meldt til oss), `vurdering_snitt` (snittet og fordelingen for bonden og hver sort, regnet ut når noe lagres, endres eller fjernes) og `vurdering_avmelding`. `gjelder_type` er `bonde`, `sort`, `kurs` eller `hendelse`, og `kilde_type` er `ordre` eller `pamelding`, så kurs og hendelser kan komme uten ny modell.
- **Bare betalte ordre.** Invitasjonen lages når kassen sender `ordre.sendt` (Medusas shipment). Ordren må være betalt (autorisert eller trukket) og ikke kansellert, også når e-posten sendes. Gratis påmeldinger får ingen.
- **Pakken: fem dager etter at ordren er sendt**, kl. 10. Pakker med plugger er fram etter én til tre virkedager, og fem dager gir også en helg.
- **Blomstringen:** tre uker inn i blomstringen (`blomstring_fra` på arten) for den første sorten som blomstrer etter at pluggene har vokst i seks uker, tidligst fire uker etter spørsmålet om pakken. Uten blomstringstid: tolv uker etter sendingen. Én e-post for hele ordren.
- **Lenken** er id-en og en HMAC av id, ordre og runde. En lenke som ikke stemmer, gir 404. Den kan brukes til en ny vurdering i 60 dager etter e-posten.
- **Sender hun igjen med samme lenke, endres vurderingen** i 14 dager. Etter det er den låst. En omtale Marte har fjernet, kan ikke endres tilbake.
- **Bildene** lastes opp med lenken (høyst seks per kort, 40 per lenke), og bare de kan stå i vurderingen.
- **Svar på en tilbakemelding** går én vei på e-post gjennom oss. Kunden kan skrive tilbake med skjemaet på siden til bonden.
- **Meldte omtaler** står i Medusa-admin under «Meldte omtaler». Fjern krever en grunn, som går til bonden og kunden.
- **«Hva kundene sier»** vises fra den første omtalen og kan ikke skjules. `aggregateRating` og `review` står i JSON-LD med de samme omtalene som på siden. Omtaler på sorten i plantebiblioteket er ikke laget, fordi det ikke er bestemt. Snittet per sort lagres likevel.
- **Personvern:** tilbakemeldingene bare til bonden og «Kom de fint fram?» tømmes etter to år. Bonden ser aldri e-posten til kunden.

