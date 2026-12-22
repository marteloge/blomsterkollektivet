# Vilkår, angrerett og personvern

Skrevet og lagt ut 2026-12-22 mens Marte sov, etter kontrakten fra lederen. Ingen er spurt underveis. Tekstene er ikke lest av en jurist.

## Sidene

| Side | Adresse | Innhold |
|---|---|---|
| Kjøpsvilkår | `/vilkar` | Hvem vi er, hvem du kjøper av og hvem som gjør hva, bestilling, betaling, levering, angrerett og avbestilling (`#angrerett`), reklamasjon, kurs, omtaler, «Slik sorterer vi» (`#rangering`), klage og endringer |
| Personvernerklæring | `/personvern` | Én del per behandling (hva, hvorfor, grunnlag, hvem får det, hvor lenge), databehandlerne, informasjonskapslene og rettighetene |
| Vilkår for bønder | `/vilkar-for-bonder` | Hvem som kan være med, selge i kassen, plikter, nivåene og prisene, følgerne, omtaler, API og KI, endringer og oppsigelse |

Alle tre har «Gjelder fra 22. desember 2026», innholdsliste med ankre, metadata og kanonisk adresse, og er åpne for søkemotorene. Tekstene står i `apps/storefront/src/i18n/meldinger/<sprak>/juss.json`. Norsk er fasit. Svensk, dansk og engelsk er oversatt av KI og sier øverst at den norske teksten gjelder ved uenighet. Siden lages av `modules/bk/juss/juss-side.tsx`.

**Lenkene:** bunnen av alle sider (Kjøpsvilkår, Personvern, Slik sorterer vi, Vilkår for bønder), punktene i kassen (med «uten angrerett på levende planter» og gratis avbestilling), «Selgeren er næringsdrivende» ved selgeren i kassen og på kvitteringen, «Slik bruker vi opplysningene» ved følg-dialogen, følg-widgeten, nyhetsbrevet, forespørselen, påmeldingen, kontaktskjemaet på bondens side og skjemaet for vurderinger, og «Når du søker, godtar du vilkårene for bønder» på `/konto/bli-bonde`.

**Versjonen:** `VILKARSVERSJON` i `apps/backend/src/lib/kasse.ts` er `"2026-12-22"`, datoen vilkårene gjelder fra. Ordren lagrer den. Endres vilkårene, byttes datoen på sidene (`felles.gjelderFra`) og versjonen samtidig.

## Marte må bekrefte

Valgene lederen tok:

1. **Hvem vi er.** «Blomsterkollektivet» og hei@blomsterkollektivet.no. Sidene sier at Blomsterkollektivet er under etablering, og at foretaksnavn, organisasjonsnummer og adresse står der før første bestilling. E-handelsloven § 8 krever dem. Blomsterkollektivet finnes ikke i Enhetsregisteret.
2. **Markedsplassen.** Bonden er selgeren. For å selge i kassen må hun være næringsdrivende, med foretak i Enhetsregisteret, Bolagsverket eller CVR. Derfor gjelder forbrukerkjøpsloven og angrerettloven for alle kjøp i kassen.
3. **Rangeringen** (`/vilkar#rangering`): ingen betaler for plassering, og nivået påvirker ingenting.
4. **Ingen angrerett på pluggene** etter angrerettloven § 22 b. Ingen myndighet har sagt at levende pluggplanter er dekket, og danske myndigheter mener planter ikke generelt kan unntas ([betaling.md](betaling.md)). **Spør Forbrukertilsynet.** I stedet: gratis avbestilling fram til fristen, pengene tilbake innen 14 dager.
5. **Kurs:** påmeldingen er gratis. For betalte plasser (kommer) gjelder § 22 m.
6. **Betaling ved bestilling**, med det særskilte behovet: bonden bestiller fra gartneriet etter fristen. Om forskudd holder, må regnskapsfører eller jurist si ([betaling.md](betaling.md)).
7. **Levering:** risikoen går over når kunden har fått pakken. Skade og forsinkelse meldes innen rimelig tid.
8. **Omtaler**, personvernet med bonden som selvstendig behandlingsansvarlig, og databehandlerne.
9. **Vilkår for bønder:** nivåene og prisene fra [prismodell.md](prismodell.md), varsel 30 dager før endringer, oppsigelse når hun vil, norsk rett.

## Mine egne valg

- **Avvik fra kontrakten, der koden vant:**
  - `/dropp` sorterer ikke åpne dropp først. Rekkefølgen er fristen, og for dropp uten frist datoen det åpner (`lesDroppliste` i `apps/backend/src/lib/dropp.ts`). Teksten sier det.
  - Bare **betalte kjøp** gir lenke til en omtale. Gratis påmeldinger gir ingen ([vurderinger.md](vurderinger.md), regel 1). Teksten sier «bare kunder som har betalt for et kjøp».
  - Avmelding fra et kurs går **fram til det begynner**, ikke «når du vil» (`kan_avmelde` i `apps/backend/src/lib/pamelding.ts`).
- **«Selgeren er næringsdrivende» vises bare når bonden har organisasjonsnummer** i profilen. Ingenting i koden hindrer en bonde uten foretak i å åpne et dropp. Bør kassen eller godkjenningen av droppet kreve organisasjonsnummer? Det er en regel i vilkårene, men ikke i koden.
- **Rangeringen** tar også med forespørselen, plantebiblioteket og omtalene, fordi de også sorterer tilbud eller bønder.
- **Punktet i kassen** sier at det ikke er angrerett på levende planter, og at avbestilling er gratis fram til fristen. Unntaket fra angrerett må kunden få vite før kjøpet.
- **«Kan bonden ikke levere noe du har betalt for, får du pengene for det tilbake.»** Står ikke i kontrakten, men følger av at bonden er selgeren.
- **Ordrene** slettes ikke av seg selv. Erklæringen sier at regnskapsopplysninger tas vare på så lenge bokføringsreglene krever, uten et antall år.
- **Påmeldinger, forespørsler og API-loggen** slettes ikke av seg selv i dag. Erklæringen sier det rett ut og ber om e-post for sletting. Bør de ryddes som samtalene?
- **Kopiene:** sju dager på tjeneren (`deploy/backup.sh`), og Hetzners sju daglige kopier av hele tjeneren i tillegg. Erklæringen sier opptil to uker.
- **IP-adressen:** loggene på `bk-1` har bare Cloudflares adresser og Docker-nettet, ikke den besøkende (sjekket i journald 2026-12-22). Erklæringen sier at den ikke lagres i loggene.
- **Planlagt brett** (`_bk_plan_<dropp>` og tabellen `planlagt_brett`) står i erklæringen etter svar fra den som bygger det.
- **Nettleserlagring uten informasjonskapsel** (`bk-brett-plass` og `bk-sett`) står også, fordi ekomloven gjelder all lagring i nettleseren.
- **`_bk_neste`** (Google-innloggingen, ti minutter) står ikke, fordi Google ikke er slått på i drift. Kommer det på, må den inn.
- **«Vi svarer innen en måned»** på forespørsler om innsyn og sletting.
- **Vilkår for bønder** står i bunnen også, fordi den skal kunne finnes uten å være logget inn.

## Sjekket

- **Data Privacy Framework**, på dataprivacyframework.gov 2026-12-22: Cloudflare, Inc. er aktiv (neste sertifisering 15.9.2027). Resend (PLUS FIVE FIVE) er «Active – Re-certification under Review» (neste 3.3.2027). Sjekk Resend igjen etter mars.
- **I koden:** sorteringen (`lesDroppliste` i `apps/backend/src/lib/dropp.ts`, `bondekart.tsx`, `lib/plantebibliotek.ts`, `vurderBonder` i `lib/foresporsel.ts`, omtalene i `lib/vurdering.ts`), at nivået ikke brukes i noen av dem, informasjonskapslene (`lib/data/cookies.ts`, `lib/bk/brettkake.ts`, `app/sprak/route.ts`), slettingen (`jobs/rydd-samtaler.ts`, `RYDD_DAGER` i `lib/vurdering.ts`, `ryddUtlopte` i `modules/oauth/service.ts`, `deploy/backup.sh`), grensene i minnet (`lib/grense.ts`, høyst en time), hva bonden ser (pakkelisten uten e-post, påmeldinger og forespørsler med e-post), og at kassen og ordren ikke har avbestilling.

## Det som mangler

- Foretaket, organisasjonsnummeret og adressen til Blomsterkollektivet.
- Betalingsløsningen i personvernerklæringen, og utbetalingen i vilkårene for bønder.
- Hvem som leser `hei@`. Cloudflare sender e-posten videre til en innboks utenfor domenet, og den leverandøren står ikke i erklæringen.
- En jurist eller Forbrukertilsynet bør lese kjøpsvilkårene, særlig angreretten og forskuddet.
- Svensk, dansk og engelsk bør leses av noen med språket som morsmål.
