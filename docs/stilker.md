# Stilker

Status: retning fra Marte 2026-12-11. Skisset i mockupen, ikke bygget. Juss og avtaler er ikke avklart. Hører sammen med [blomsterbonder.md](blomsterbonder.md).

## Det Marte har sagt

- Bønder som dyrker snitt bør ha «mine blomster» og en lett måte å legge ut stilker på.
- I stedet for slipp: et årshjul som viser omtrent hva bonden har i hvilke måneder. Det ligger åpent, så butikker kan ta kontakt.
- Stilker er ferskvare og varierer fra uke til uke. Bonden må lett kunne plukke fra sine blomster og ha en kortliste over det som er i sesong.
- En forespørsel er en dialog med chat. Bonden kan si «jeg har ikke 10, bare 8», og butikken kan spørre om det finnes mer enn det som står. Begge kan endre forespørselen. Nederst oppsummeres alt, og bonden godkjenner når det er akseptert.
- Stilker selges i bunter og enkeltvis, med pris for begge. Pris per sortering, 1, 2 og 3. Noen blomster har bare første sortering. Bonden setter det opp selv.
- Marte vil ikke ha noe med levering å gjøre. Bonden legger inn pris eller lar det være inkludert, og kjører selv eller bestiller bud.
- Utvalget skal være åpent for alle. Kjøperen trenger ikke være butikk, det kan være en privatperson som handler til bryllup. Man må ha bruker for å handle.
- Bonden står for risikoen og fakturerer selv inntil videre.
- Senere: filme åkeren og få et anslag på antall stilker. Ikke undersøkt.

## Tre ting bonden har

| | Hva | Hvor ofte |
|---|---|---|
| Mine blomster | Sortene hun dyrker, hentet fra den felles katalogen. For hver: sesong, sorteringer og priser | Settes opp én gang, justeres ved behov |
| Årshjulet | Det samme, vist per måned. Åpent for alle | Følger av mine blomster |
| Ukelisten | Det som faktisk finnes denne uken, med omtrent antall | Hver uke i sesongen |

Ukelisten skal ta et minutt. Den foreslår alt som er i sesong denne måneden, og bonden setter omtrent antall. Det som har null, står som «ikke denne uken». Resten av blomstene hennes vises ikke.

Ukelisten ligner et slipp: et tilbud for en avgrenset tid fra én bonde. Men den har ingen kurv, ingen betaling og ingen felles sending.

## Pris på en stilk

| Ledd | Eksempel |
|---|---|
| Sort | Zinnia ‘Oklahoma Salmon’ |
| Sortering | 1., 2. eller 3. Bonden velger hvor mange sorten har |
| Enhet | Stilk eller bunt. Bonden setter buntstørrelsen |
| Pris | Én per sortering og enhet, for eksempel 16 kr per stilk og 140 kr per bunt |

Levering er en egen linje bonden setter: hentes, utkjøring til en pris, eller inkludert.

## Forespørselen

Skisset i [`../design/plukket/foresporsel.html`](../design/plukket/foresporsel.html).

Marte 2026-12-11, etter første skisse: man gjør endringer og trykker «send endring», så siste forespørsel ligger inne. Begge må ha godtatt siste endring. En forespørsel og en endring sender e-post, og e-posten kan ha en knapp for å godta.

```mermaid
stateDiagram-v2
  [*] --> Utkast: kjøper plukker fra ukelisten
  Utkast --> Sendt: kjøper sender
  Sendt --> Sendt: en av dem sender en endring
  Sendt --> Avtalt: den andre godtar
  Avtalt --> Levert
  Levert --> Fakturert: bonden fakturerer selv
```

Reglene:

- **Forespørselen har versjoner.** Hver sending er en ny versjon. Det er alltid siste versjon som gjelder.
- **Endringer samles opp.** Man justerer antall og bytter mellom stilk og bunt, og ingenting går ut før man trykker «Send endring». Usendte endringer er merket på linjen og kan angres.
- **Den som sender, har godtatt.** Den andre får e-post og må enten godta eller sende en ny endring tilbake.
- **Avtalt når begge har godtatt samme versjon.** Da låses linjene. Det er likt for kjøper og bonde.
- Meldinger i dialogen endrer ikke forespørselen og krever ikke ny godkjenning.

| Siste versjon kom fra | Den som sendte ser | Den andre ser |
|---|---|---|
| Kjøperen | Venter på bonden | Godta |
| Bonden | Venter på kjøperen | Godta |
| En av dem har usendte endringer | Send endring, Angre endringene | Det samme som før, til endringen er sendt |

Øverst i forespørselen står hvem som har godtatt, og hvilken versjon det gjelder.

### E-posten

Hver sending gir e-post til den andre: første forespørsel, hver endring, og en bekreftelse til begge når det er avtalt. Skissen viser e-posten som gikk ut sist, under dialogen.

- Emne som sier hva som skjedde: «Kari har endret forespørselen, uke 28».
- Hva som er endret, øverst og for seg.
- Hele forespørselen med sum.
- Knappene «Godta» og «Åpne dialogen».

Tre ting må være på plass når dette bygges:

- **Knappen godtar ikke direkte.** Den åpner en side som viser nøyaktig den versjonen, og der trykker man «Godta». E-postprogrammer og virusfiltre åpner lenker automatisk, og da ville en lenke som godtar ved åpning binde noen uten at de har sett den.
- **Lenken gjelder én versjon.** Er forespørselen endret i mellomtiden, viser siden den nye og sier at den gamle lenken ikke gjelder.
- **Lenken er personlig.** Den som har den, kan godta på vegne av mottakeren. Den bør derfor slutte å virke når forespørselen er avtalt eller falt bort.

Plattformen tar vare på dialogen, versjonene og hvem som godtok hva.

## Hvem ser hva

Marte spurte: må en butikk ha bruker for å se pris, eller kan bonden sende en lenke?

Anbefaling:

| | Uten bruker | Med lenke fra bonden | Med bruker |
|---|---|---|---|
| Bondens side, årshjul, ukeliste med omtrent antall | Ja | Ja | Ja |
| Privatpris, med mva | Ja, hvis bonden har satt den | Ja | Ja |
| Butikkpris, uten mva | Nei | Ja | Ja, hvis bonden har sluppet butikken inn |
| Sende forespørsel | Nei | Nei, men lenken leder til å lage bruker | Ja |

- **To prislister.** Butikkpris er en innkjøpspris, og butikker vil sjelden at kundene deres ser den. Privatpersoner som handler til bryllup får en egen pris med mva.
- **Lenken er en invitasjon.** Bonden sender den til en butikk hun kjenner. Butikken ser prisene med en gang, og når den lager bruker, er den allerede sluppet inn hos den bonden.
- **Bruker uten passord.** E-post og en innloggingslenke holder. Butikker oppgir organisasjonsnummer, så bonden har det til fakturaen.
- **Bonden slipper inn sine egne butikker.** Det er hun som bærer risikoen og sender fakturaen, så det bør ikke gå gjennom Marte.
  - **Endret av Marte 2026-12-22:** til å begynne med ser verifiserte bedrifter de åpne forhandlerprislistene hos alle bøndene, som en nettbutikk for dem. Bonden slipper ikke inn hver enkelt, men bekrefter hver bestilling og kan stenge ute en bedrift. Til forhandlere hun kjenner godt, kan hun lage et tilbud med egne priser. Se [ideer.md](ideer.md), «Prisliste for godkjente forhandlere».
- **Privatpersoner** kan sende forespørsel til privatpris. Bonden velger om hun tar den.

### Delingslenker

Marte 2026-12-11: alle skal kunne se hva bonden har i sesong, og bonden skal ha en unik lenke hun kan dele. Trengs det mer sikkerhet rundt lenken, når hvem som helst kan sende den videre?

Det kommer an på hva lenken åpner for. Skissen har to slag:

| Lenke | Viser | Hvis den sendes videre |
|---|---|---|
| Til siden eller ukelisten | Det alle kan se uansett | Ingenting å beskytte. Jo flere, jo bedre |
| Med butikkpris, én per butikk | Butikkprisene, uten innlogging | Noen flere ser innkjøpsprisene |

Anbefaling: det holder slik, uten passord og uten utløp.

- Lenken viser bare. Den kan ikke sende eller godta en forespørsel. Alt som binder noen, krever bruker.
- Én lenke per butikk, med butikkens navn. Bonden ser om den er åpnet, og kan trekke den tilbake uten at de andre butikkene merker noe.
- Det verste som skjer er at en konkurrent eller en privatkunde ser butikkprisene. Er det et problem for en bonde, lar hun være å lage slike lenker og slipper butikker inn én og én.
- Sider som åpnes med butikklenke, skal ikke kunne finnes i søkemotorer.

Skissen [`../design/plukket/bonde.html`](../design/plukket/bonde.html) kan vises som besøkende, butikk eller bonde. «Del siden» viser lenkene. Privatprisen er regnet ut med en regel som er funnet på.

## Hva plattformen tar betalt for stilker

Marte: prosent av salget gjør at folk går utenom. En månedspris er trolig best, kanskje med trinn etter salg. Det er få gårder i Norge, så det er ikke sikkert det er noe å hente.

- **Prosent lekker.** Betaling og levering skjer utenfor plattformen, så den som vil slippe avgiften, avtaler bare på telefon.
- **Trinn etter salg lekker like mye.** Jo mer en bonde registrerer, jo mer betaler hun. Da registrerer hun mindre.
- **Fast pris lekker ikke.** Bonden betaler for verktøyet og synligheten, ikke for hver handel.

Anbefaling:

| | Pris | Innhold |
|---|---|---|
| Åpen profil | Gratis | Mine blomster og årshjulet, åpent for alle |
| Ukeliste | Fast beløp per måned, bare de månedene bonden publiserer | Ukelisten, forespørsler med dialog, butikkpriser og lenker |

- Profilen bør være gratis. Flere gårder i årshjulet gjør siden mer verdt for butikkene, og en gratis profil koster dere ingenting.
- «Bare måneder du publiserer» er et trinn etter bruk som ikke kan omgås. En liten gård med åtte uker betaler for to måneder.
- Nivå: 149 kr per måned er et utgangspunkt. Fem måneder gir 745 kr i året per gård. Med 20 gårder er det rundt 15 000 kr i året.
- Det dekker drift, ikke mer. Stilker gjør plattformen verdt å være på. Pengene ligger i pluggslippene.
- Første sesong gratis, for å få gårdene inn.

Antall gårder i Norge er ikke undersøkt.

## Skissene

| Side | Fil | Innhold |
|---|---|---|
| Bonden | `bonde.html` | Designrunde 2, se under |
| Forespørselen | `foresporsel.html` | Dialog, linjer begge kan endre, «Send endring», hvem som har godtatt, og e-posten som gikk ut sist |

Bonden, sesongene, sorteringene, prisene, antallene og leveringen er eksempeldata. Det finnes ingen georginer i skissen, fordi vi ikke har bilde.

### Bondens side, designrunde 2

Første skisse hadde et årshjul ved siden av en lang liste. Marte: hjulet blir trangt, og siden trenger mer arbeid.

| Del | Hva | Hvorfor |
|---|---|---|
| Denne uken | Blomsterhodene lagt ut på rad, større jo flere stilker bonden har. Navn og omtrent antall under | Svarer på «hva har hun nå» uten å lese en liste. Trykk på en blomst går til linjen |
| Sesongen | Kalender med én linje per art og en strek over månedene den finnes. Trykk på en måned | Tåler så mange blomster det trengs. Hjulet hadde plass til rundt ti per måned |
| Listen | Filter på farge og «finnes denne uken». Farge står på hver linje | Butikker tenker i farger |
| Boksen ved siden av | Forespørselen for butikken, «Publiser uke» for bonden, veien til bruker for besøkende | Erstatter linjen som lå fast nederst |
| Del siden | Lenke til ukelisten, og for bonden lenker med butikkpris | Se delingslenker over |

Hjulet finnes fortsatt som valg ved siden av kalenderen. Det viser nå hver art én gang, og et tall for resten når det blir fullt.

## Medusa

- Stilker trenger verken kurv, kasse eller betaling. Det meste er en egen modul: mine blomster, ukeliste, forespørsel med linjer og meldinger.
- Medusas startpakke for bedriftssalg har tilbud med dialog, der kunde og selger kan skrive, endre, godta og avslå ([kilde](https://github.com/medusajs/b2b-starter-medusa)). *Verifiser* om den kan brukes når selgeren er en bonde og ikke butikken selv.
- Sortene deles med resten av butikken. En sortsside kan vise hvem som dyrker den som snitt.

## Åpne spørsmål

Til Marte og Fjola:

- Skal sesongen vises som kalender eller hjul? Skissen har begge, kalenderen er standard.
- Skal privatpris være åpen, eller skal alle priser kreve bruker?
- Hvor lenge kan en forespørsel stå ubesvart før den faller bort?
- Kan en bonde legge til en sort som ikke finnes i katalogen, og hvem lager portrettet?
- Skal butikker kunne se alle bønders ukelister samlet, eller én bonde om gangen?
- Skal en forespørsel kunne gjelde en senere uke, for eksempel et bryllup i september?

Til regnskapsfører og eventuelt jurist:

- Holder det at kjøperen sender og bonden godkjenner for at avtalen er bindende, og hva må vilkårene si?
- Salg til privatpersoner er forbrukerkjøp. Hva betyr det for angrerett på ferskvare og for hva bonden må opplyse om?
- Ikke alle bønder er mva-registrert. Hvordan skal prisene vises da?
