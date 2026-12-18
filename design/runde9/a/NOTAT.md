# Runde 9 A: «Brettet»

## Ideen
Du kjøper ikke en vare fra et lager, du tar en plass i bondens pluggbrett før plantene er ferdige.
Hele siden er bygd på brettet: på forsiden er Scoop-slippet tegnet som ett brett med én kolonne per sort, og en tidslinje (Nå, April 2027, Etter frosten) lar brettet gå fra tom jord til spirer til blomsterhoder.
I bestillingen fyller hver pakke rutene i ditt eget brett, som du kan se «I april» (plugger med fargetag) eller «Som blomst».

## Annerledes å selge
- Slippet er enheten, ikke produktet: én bonde, et fast antall plugger per sort, én senduke. Bonden står med navn på slippet, i Vipps-steget («Betal til Fjola · Blom i vase») og i bekreftelsen.
- Bøndene vises som celler i et brett; den tredje cellen er «Ledig plass» og inviterer nye bønder.
- «To sider av samme brett» forklarer hva som er nytt for kjøper og for bonde side om side.

## Annerledes å kjøpe
- Du ser hvor mange plugger som er ledige per sort, med en måler der din del er markert. Pakker som ikke får plass, blir sperret («bare N ledige»).
- Brettet ditt vokser for hver pakke. På mobil ligger et lite brett i bunnlinja, så du ser det fylles mens du velger.
- Velger du f.eks. 6 + 3 + 3 av samme sort, foreslår siden å bytte til én pakke på 12 og viser hva du sparer.
- Etter «betaling» trekkes pluggene fra lageret (localStorage), og forsiden viser de nye tallene. «Nullstill prototypen» nederst på bestill.html tømmer alt.

## Typografi og farger
- Bricolage Grotesque (overskrifter og brødtekst), IBM Plex Mono (etiketter, tall, plantetagger). Google Fonts.
- Torv #1d1712 (mørk bakgrunn), papir #f2ede3, etikett #fcfaf5, spire #a8d66c, rosa #ff5c9a (knapper, med mørk tekst), mørk rosa #b5195a (tekst på papir).
- Vipps-skjermen bruker en mørkere oransje (#d43f0e) så hvit tekst har nok kontrast.

## Bilder
- `scoop/<id>.webp` for de 13 sortene (i brettet, i sortslisten og i handlebrettet).
- `folk/fjola.jpg`, `folk/marte.jpg` (bøndene).
- `blomst/plugger-2.webp` (zinniaplugger, S.G.S., CC BY-SA 4.0) for å vise hva en plugg er. Merket som zinnia, ikke Scoop.
- Spiren (`spire.svg`), brettet og logoen er tegnet i SVG/CSS. Ingen AI-bilder.

## Uferdig eller usikkert
- Scoop-bildene er ikke klarert. Fjolas portrett: fotograf ikke bekreftet.
- Hvordan nye bønder melder seg, er ikke bestemt. Siden ber dem sende melding til Fjola eller Marte på Instagram. Det må avklares.
- Brettet på forsiden (13 × 8 = 104 ruter) er en tegning, ikke et ekte brett. Rutene i handlebrettet er én per plugg.
- Senduka er ikke satt; siden sier det der det er relevant.
- Ingen ekte Vipps, ingen e-post, ingen lagring på server. Bestillingsnummeret er tilfeldig.
- Seksjonen «Hva du får i posten» trenger et ekte bilde av en Scoop-plugg.
