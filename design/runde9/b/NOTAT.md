# Runde 9 b: «Bedet først»

## Ideen
Kunden begynner der hun vil ende: i bedet hun skal stå og klippe i om sommeren. Bestillingen er ikke en handlekurv, men et bed sett ovenfra, der hver plugg er én plass i jorda og bedet kan spoles fra «I dag» via «April 2027» og «Etter frosten» til «Sommer». Det du legger i bedet, tar du ut av bondens slipp, som er en fast mengde plugger der hver rute er én plugg.

## Annerledes å selge
- Slippet vises som det det er: 1 664 ruter (én per plugg), farget etter sort. Bestilte plugger blir tomme ringer, også på forsiden.
- Hver sort i bestillingen har en måler for slippet («104 i slippet · 12 i bedet ditt · 92 igjen»). Det står hele tiden hvem som selger, og at betalingen går til henne.
- Bøndene står med navn, sted og Instagram. Det står at Marte ikke har noe slipp åpent akkurat nå. Nederst inviteres nye bønder til å åpne egne slipp, og andre arter vises som spørsmål («Hva skal være i ditt slipp?»), ikke som varer.

## Annerledes å kjøpe
- Forsiden: et bed med 36 plugger og en tidslinje du kan dra i. Bedet går fra reserverte hull til plugger, utplantede planter og blomster. «Regn baklengs» forklarer rekkefølgen fra sommer tilbake til i dag.
- Bestillingen: pakkeknappene (+3/+6/+12) planter rett i bedet. Du kan se bedet «i rader» eller «blandet» og i alle fire stadiene før du betaler. Tre bedforslag (lyst, rosa, mørkt) er snarveier. Pakker tas ut med brikkene under hver sort. Du kan ikke velge flere plugger enn det som er igjen.
- Levering → Vipps (telefon som stedfortreder, betaling til Fjola) → «Plassene i bedet er dine». Bedet vises da som reserverte hull («I dag»). Bestillingen trekkes fra slippet i localStorage. «Nullstill prototypen» nederst på bestill.html tømmer den.

## Skrift og farger
- Bricolage Grotesque (Google Fonts) med smal bredde (wdth 75) og vekt 800 til titler, vanlig bredde til brødtekst. IBM Plex Mono til merkelapper, som på en plantegning.
- Jord #2a1f19 (toppen, bedet, salget), papir #f3eee4, blekk #1f1a16, lime #cfe85a (bladgrønt, knapper, «i dag»), rosa #c2335e (din del av slippet, rabatt). Vipps-oransje bare i betalingssteget.

## Bilder
- `scoop/<id>.webp` for alle 13 sortene: i bedet, på sortkortene og i forslagene.
- `folk/fjola.jpg`, `folk/marte.jpg` i «Bøndene».
- `blomst/` kornblomst, nigella, zinnia-korall, ringblomst, sensation, solhatt, asters-lilla og evighet i invitasjonen til bønder, med kreditering i bunnteksten.
- Pluggene (rosetter) og jorda er tegnet med SVG og CSS. Ingen AI-bilder er brukt.

## Uferdig eller usikkert
- Scoop-bildene og Fjolas portrett er ikke klarert. Bedet viser blomsterhoder, ikke hvordan en skabiosa faktisk står i et bed. Det er en illustrasjon.
- Avstanden mellom plassene i bedet er ikke ekte mål. Vi har ingen fakta om planteavstand, så bedet viser bare antall.
- Bedforslagene er mine sammensetninger, ikke anbefalinger fra Fjola.
- «Juli» i tittelen er kundens mål, ikke et løfte om når skabiosaen blomstrer.
- Ingen kontaktadresse for nye bønder er kjent, så invitasjonen peker til Fjola og Marte på Instagram.
- Feilmeldingene i skjemaet står samlet, ikke under hvert felt.
- localStorage er felles for hele forhåndsvisningsserveren, så andre prototyper kan tømme den.
